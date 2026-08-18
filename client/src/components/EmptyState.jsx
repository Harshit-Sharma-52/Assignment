export const EmptyState = ({ message = "No data available." }) => (
  <div className="empty-state">
    <div className="empty-icon">📭</div>
    <p>{message}</p>
  </div>
);
