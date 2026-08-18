export const StatusBadge = ({ status }) => {
  const map = {
    Pending: "badge badge-pending",
    Approved: "badge badge-approved",
    Rejected: "badge badge-rejected",
    Active: "badge badge-approved",
    Inactive: "badge badge-rejected",
  };
  const cls = map[status] || "badge";
  return <span className={cls}>{status}</span>;
};
