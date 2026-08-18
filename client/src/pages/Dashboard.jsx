import { useEffect, useState } from "react";
import api from "../services/api.js";
import { DashboardCard } from "../components/DashboardCard.jsx";
import { LoadingSpinner } from "../components/LoadingSpinner.jsx";
import { ErrorMessage } from "../components/AlertMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/dashboard");
        setStats(res.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="page-sub">Welcome back, {user?.name}. Here's an overview.</p>
      </div>
      <ErrorMessage message={error} />
      {stats && (
        <div className="dash-grid">
          <DashboardCard title="Total Employees" value={stats.totalEmployees} icon="👥" accent="primary" />
          <DashboardCard title="Total Leave Requests" value={stats.totalLeaveRequests} icon="🗂️" accent="info" />
          <DashboardCard title="Pending Requests" value={stats.pendingRequests} icon="⏳" accent="warning" />
          <DashboardCard title="Approved Requests" value={stats.approvedRequests} icon="✅" accent="success" />
          <DashboardCard title="Rejected Requests" value={stats.rejectedRequests} icon="❌" accent="danger" />
          <DashboardCard title="Currently On Leave" value={stats.employeesCurrentlyOnLeave} icon="🌴" accent="purple" />
        </div>
      )}
    </div>
  );
};
