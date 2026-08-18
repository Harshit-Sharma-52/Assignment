import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return null;

  const role = user.role.toLowerCase();
  const isStaff = user.role === "Admin" || user.role === "Manager";

  const links = isStaff
    ? [
        { to: `/${role}/dashboard`, label: "📊 Dashboard" },
        { to: `/${role}/employees`, label: "👥 Employees" },
        { to: `/${role}/leaves`, label: "🗓️ Leave Requests" },
        { to: `/${role}/profile`, label: "🙍 Profile" },
      ]
    : [
        { to: "/employee/dashboard", label: "📊 Dashboard" },
        { to: "/employee/leaves", label: "🗓️ My Leaves" },
        { to: "/employee/leaves/new", label: "➕ Apply Leave" },
        { to: "/employee/profile", label: "🙍 Profile" },
      ];

  const isActive = (to) =>
    to === "/employee/leaves/new"
      ? location.pathname === to
      : location.pathname === to || location.pathname.startsWith(to + "/");

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={isActive(l.to) ? "nav-item active" : "nav-item"}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};
