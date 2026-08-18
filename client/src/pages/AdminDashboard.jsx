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

export const AdminDashboard = () => {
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
        <h1>Admin Dashboard</h1>
        <p className="page-sub">Organization overview, {user?.name}.</p>
      </div>
      <ErrorMessage message={error} />
      {data && (
        <>
          <div className="dash-grid">
            <DashboardCard title="Total Employees" value={data.totalEmployees} icon="👥" accent="brand" />
            <DashboardCard title="Total Leave Requests" value={data.totalLeaveRequests} icon="🗂️" accent="info" />
            <DashboardCard title="Pending Requests" value={data.pendingRequests} icon="⏳" accent="warning" />
            <DashboardCard title="Approved Requests" value={data.approvedRequests} icon="✅" accent="success" />
            <DashboardCard title="Rejected Requests" value={data.rejectedRequests} icon="❌" accent="danger" />
            <DashboardCard title="Currently On Leave" value={data.employeesCurrentlyOnLeave} icon="🌴" accent="purple" />
          </div>

          <h3 className="section-title">Recent Leave Requests</h3>
          <Table
            columns={[
              {
                key: "employee",
                label: "Employee",
                render: (l) => l.employee?.name,
              },
              { key: "type", label: "Type", render: (l) => l.leaveType },
              { key: "from", label: "From", render: (l) => fmt(l.fromDate) },
              { key: "to", label: "To", render: (l) => fmt(l.toDate) },
              {
                key: "status",
                label: "Status",
                render: (l) => <StatusBadge status={l.status} />,
              },
            ]}
            data={data.recentLeaves || []}
            emptyMessage="No recent leave requests."
          />
          <div className="row-actions" style={{ marginTop: 20 }}>
            <Link to="/admin/employees" className="btn btn-primary">Manage Employees</Link>
            <Link to="/admin/leaves" className="btn btn-secondary">Review Leaves</Link>
          </div>
        </>
      )}
    </div>
  );
};
