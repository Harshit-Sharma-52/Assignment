import { useAuth } from "../context/AuthContext.jsx";
import { LoadingSpinner } from "../components/LoadingSpinner.jsx";

export const Profile = () => {
  const { user, employee, loading } = useAuth();

  if (loading) return <LoadingSpinner text="Loading profile..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Profile</h1>
      </div>
      <div className="form-card">
        <div className="profile-row">
          <span className="muted">Name</span>
          <strong>{user?.name}</strong>
        </div>
        <div className="profile-row">
          <span className="muted">Email</span>
          <strong>{user?.email}</strong>
        </div>
        <div className="profile-row">
          <span className="muted">Role</span>
          <strong>{user?.role}</strong>
        </div>
        {employee && (
          <>
            <div className="profile-row">
              <span className="muted">Employee ID</span>
              <strong>{employee.employeeId}</strong>
            </div>
            <div className="profile-row">
              <span className="muted">Department</span>
              <strong>{employee.department}</strong>
            </div>
            <div className="profile-row">
              <span className="muted">Designation</span>
              <strong>{employee.designation}</strong>
            </div>
            <div className="profile-row">
              <span className="muted">Status</span>
              <strong>{employee.status}</strong>
            </div>
            {employee.leaveBalance && (
              <div className="profile-row" style={{ flexDirection: "column", gap: 10 }}>
                <span className="muted">Leave Balance</span>
                <div className="balance-grid">
                  {Object.entries(employee.leaveBalance).map(([type, val]) => (
                    <div className="balance-chip" key={type}>
                      <div className="b-type">{type}</div>
                      <div className="b-val">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
