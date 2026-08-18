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

export const ManagerDashboard = () => {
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
        <h1>Manager Dashboard</h1>
        <p className="page-sub">Team overview, {user?.name}.</p>
      </div>
      <ErrorMessage message={error} />
      {data && (
        <>
          <div className="dash-grid">
            <DashboardCard title="Pending Approvals" value={data.pendingApprovals} icon="⏳" accent="warning" />
            <DashboardCard title="Currently Absent" value={data.employeesCurrentlyOnLeave} icon="🌴" accent="purple" />
            <DashboardCard title="Total Employees" value={data.totalEmployees} icon="👥" accent="brand" />
            <DashboardCard title="Approved Leaves" value={data.approvedRequests} icon="✅" accent="success" />
            <DashboardCard title="Rejected Leaves" value={data.rejectedRequests} icon="❌" accent="danger" />
            <DashboardCard title="Total Requests" value={data.totalLeaveRequests} icon="🗂️" accent="info" />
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
            <Link to="/manager/leaves" className="btn btn-primary">Review Leave Requests</Link>
            <Link to="/manager/employees" className="btn btn-secondary">View Team</Link>
          </div>
        </>
      )}
    </div>
  );
};
