import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Table } from "../components/Table.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { LoadingSpinner } from "../components/LoadingSpinner.jsx";
import { ErrorMessage } from "../components/AlertMessage.jsx";
import { Select } from "../components/Select.jsx";
import { EmptyState } from "../components/EmptyState.jsx";

const STATUS_OPTIONS = [
  { value: "Pending", label: "Pending" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];
const TYPE_OPTIONS = [
  { value: "Casual", label: "Casual" },
  { value: "Sick", label: "Sick" },
  { value: "Earned", label: "Earned" },
  { value: "Maternity", label: "Maternity" },
  { value: "Unpaid", label: "Unpaid" },
  { value: "Other", label: "Other" },
];

const fmt = (d) => new Date(d).toLocaleDateString();
const today = () => new Date().toISOString().split("T")[0];

export const LeaveRequests = ({ mode = "all" }) => {
  const isManager = mode === "all";

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append("status", statusFilter);
      if (typeFilter) params.append("leaveType", typeFilter);
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      const res = await api.get(`/leaves?${params.toString()}`);
      setLeaves(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, fromDate, toDate]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const review = async (id, status) => {
    setUpdatingId(id);
    setError("");
    try {
      await api.patch(`/leaves/${id}/status`, { status });
      fetchLeaves();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = isManager
    ? [
        {
          key: "employee",
          label: "Employee",
          render: (l) => (
            <>
              {l.employee?.name}
              <div className="muted">{l.employee?.department}</div>
            </>
          ),
        },
        { key: "type", label: "Type", render: (l) => l.leaveType },
        { key: "from", label: "From", render: (l) => fmt(l.fromDate) },
        { key: "to", label: "To", render: (l) => fmt(l.toDate) },
        { key: "days", label: "Days", render: (l) => l.totalDays },
        {
          key: "status",
          label: "Status",
          render: (l) => <StatusBadge status={l.status} />,
        },
        {
          key: "actions",
          label: "Actions",
          render: (l) =>
            l.status === "Pending" ? (
              <div className="row-actions">
                <button
                  className="btn btn-sm btn-success"
                  disabled={updatingId === l._id}
                  onClick={() => review(l._id, "Approved")}
                >
                  Approve
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  disabled={updatingId === l._id}
                  onClick={() => review(l._id, "Rejected")}
                >
                  Reject
                </button>
              </div>
            ) : (
              <span className="muted">Reviewed</span>
            ),
        },
      ]
    : [
        { key: "type", label: "Type", render: (l) => l.leaveType },
        { key: "from", label: "From", render: (l) => fmt(l.fromDate) },
        { key: "to", label: "To", render: (l) => fmt(l.toDate) },
        { key: "days", label: "Days", render: (l) => l.totalDays },
        {
          key: "status",
          label: "Status",
          render: (l) => <StatusBadge status={l.status} />,
        },
      ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>{isManager ? "Leave Requests" : "My Leaves"}</h1>
        {!isManager && (
          <Link to="/employee/leaves/new" className="btn btn-primary">
            + Apply Leave
          </Link>
        )}
      </div>

      <div className="filters">
        <Select name="statusFilter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={STATUS_OPTIONS} placeholder="All statuses" />
        <Select name="typeFilter" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} options={TYPE_OPTIONS} placeholder="All types" />
        {isManager && (
          <>
            <input className="input" type="date" value={fromDate} max={toDate || undefined} onChange={(e) => setFromDate(e.target.value)} placeholder="From date" />
            <input className="input" type="date" value={toDate} min={fromDate || undefined} onChange={(e) => setToDate(e.target.value)} placeholder="To date" />
          </>
        )}
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner text="Loading leave requests..." />
      ) : leaves.length === 0 ? (
        <EmptyState message={isManager ? "No leave requests found." : "You have not applied for any leave yet."} />
      ) : (
        <Table columns={columns} data={leaves} emptyMessage="No leave requests found." />
      )}
    </div>
  );
};
