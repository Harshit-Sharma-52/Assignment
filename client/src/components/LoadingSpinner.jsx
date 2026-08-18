export const LoadingSpinner = ({ text = "Loading..." }) => (
  <div className="spinner-wrap">
    <div className="spinner" />
    <span>{text}</span>
  </div>
);
