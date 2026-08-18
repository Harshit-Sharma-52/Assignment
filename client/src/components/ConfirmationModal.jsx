import { Modal } from "./Modal.jsx";

export const ConfirmationModal = ({
  open,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  loading = false,
  danger = false,
}) => (
  <Modal open={open} onClose={onClose} title={title}>
    <p className="confirm-message">{message}</p>
    <div className="modal-actions">
      <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
        Cancel
      </button>
      <button
        className={danger ? "btn btn-danger" : "btn btn-primary"}
        onClick={onConfirm}
        disabled={loading}
      >
        {loading ? "Processing..." : confirmText}
      </button>
    </div>
  </Modal>
);
