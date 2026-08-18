export const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return <div className="alert alert-error">{message}</div>;
};

export const SuccessMessage = ({ message }) => {
  if (!message) return null;
  return <div className="alert alert-success">{message}</div>;
};
