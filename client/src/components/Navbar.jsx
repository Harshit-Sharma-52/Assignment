import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">LeaveMS</div>
      <div className="navbar-right">
        {user && (
          <div className="navbar-user">
            <span className="navbar-name">{user.name}</span>
            <span className={`role-pill role-${user.role.toLowerCase()}`}>
              {user.role}
            </span>
          </div>
        )}
        <button className="btn btn-outline" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};
