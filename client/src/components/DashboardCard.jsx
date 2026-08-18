export const DashboardCard = ({ title, value, icon, accent = "primary" }) => (
  <div className={`dash-card dash-card-${accent}`}>
    <div className="dash-card-icon">{icon}</div>
    <div className="dash-card-body">
      <h3 className="dash-card-value">{value}</h3>
      <p className="dash-card-title">{title}</p>
    </div>
  </div>
);
