import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { DashboardCard } from "../components/DashboardCard.jsx";
import { LoadingSpinner } from "../components/LoadingSpinner.jsx";
import { ErrorMessage } from "../components/AlertMessage.jsx";
import { Table } from "../components/Table.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";

const fmt = (d) => new Date(d).toLocaleDateString();

export const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard")
      .then((r) => setData(r.data.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Dashboard</h1>
        <p className="page-sub">Welcome, {user?.name}.</p>
      </div>
      <ErrorMessage message={error} />
      {data && (
        <>
          <div className="dash-grid">
            <DashboardCard title="My Total Requests" value={data.totalLeaves} icon="🗂️" accent="info" />
            <DashboardCard title="Pending" value={data.pending} icon="⏳" accent="warning" />
            <DashboardCard title="Approved" value={data.approved} icon="✅" accent="success" />
            <DashboardCard title="Rejected" value={data.rejected} icon="❌" accent="danger" />
            <DashboardCard title="On Leave Today" value={data.currentlyOnLeave ? "Yes" : "No"} icon="🌴" accent="purple" />
          </div>

          <h3 className="section-title">My Leave Balance</h3>
          <div className="balance-grid">
            {Object.entries(data.leaveBalance || {}).map(([type, val]) => (
              <div className="balance-chip" key={type}>
                <div className="b-type">{type}</div>
                <div className="b-val">{val} days</div>
              </div>
            ))}
          </div>

          <h3 className="section-title">My Recent Requests</h3>
          <Table
            columns={[
              { key: "type", label: "Type" },
              { key: "from", label: "From" },
              { key: "to", label: "To" },
              { key: "days", label: "Days" },
              { key: "status", label: "Status" },
            ]}
            data={data.recentLeaves || []}
            emptyMessage="You have not applied for any leave yet."
            renderRow={(l) => (
              <tr key={l._id}>
                <td>{l.leaveType}</td>
                <td>{fmt(l.fromDate)}</td>
                <td>{fmt(l.toDate)}</td>
                <td>{l.totalDays}</td>
                <td><StatusBadge status={l.status} /></td>
              </tr>
            )}
          />
          <div className="row-actions" style={{ marginTop: 20 }}>
            <Link to="/employee/leaves/new" className="btn btn-primary">Apply for Leave</Link>
            <Link to="/employee/leaves" className="btn btn-secondary">View My Leaves</Link>
          </div>
        </>
      )}
    </div>
  );
};
