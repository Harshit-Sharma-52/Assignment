import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import { FormInput } from "../components/FormInput.jsx";
import { Select } from "../components/Select.jsx";
import { ErrorMessage } from "../components/AlertMessage.jsx";
import { SuccessMessage } from "../components/AlertMessage.jsx";
import { LoadingSpinner } from "../components/LoadingSpinner.jsx";

const LEAVE_TYPES = [
  { value: "Casual", label: "Casual" },
  { value: "Sick", label: "Sick" },
  { value: "Earned", label: "Earned" },
  { value: "Maternity", label: "Maternity" },
  { value: "Unpaid", label: "Unpaid" },
  { value: "Other", label: "Other" },
];

const UNLIMITED = ["Unpaid"];

const today = () => new Date().toISOString().split("T")[0];

const totalDays = (from, to) => {
  if (!from || !to) return 0;
  const f = new Date(from);
  f.setUTCHours(0, 0, 0, 0);
  const t = new Date(to);
  t.setUTCHours(0, 0, 0, 0);
  if (t < f) return 0;
  return Math.round((t - f) / 86400000) + 1;
};

export const ApplyLeave = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    leaveType: "Casual",
    fromDate: today(),
    toDate: today(),
    reason: "",
  });
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [balanceLoading, setBalanceLoading] = useState(true);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((r) => setBalance(r.data.data.employee?.leaveBalance || {}))
      .catch(() => setBalance({}))
      .finally(() => setBalanceLoading(false));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const days = totalDays(form.fromDate, form.toDate);
  const available = balance ? balance[form.leaveType] : undefined;
  const isUnlimited = UNLIMITED.includes(form.leaveType);
  const insufficient = !isUnlimited && typeof available === "number" && days > available;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.leaveType || !form.fromDate || !form.toDate || !form.reason) {
      setError("All fields are required.");
      return;
    }
    if (new Date(form.toDate) < new Date(form.fromDate)) {
      setError("To date cannot be before From date.");
      return;
    }
    if (new Date(form.fromDate) < new Date(today())) {
      setError("From date cannot be in the past.");
      return;
    }
    if (insufficient) {
      setError(`Insufficient ${form.leaveType} balance (${available} day(s) available).`);
      return;
    }
    setLoading(true);
    try {
      await api.post("/leaves", form);
      setSuccess("Leave request submitted successfully.");
      setTimeout(() => navigate("/employee/leaves"), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Apply for Leave</h1>
      </div>
      <div className="form-card">
        {balanceLoading ? (
          <LoadingSpinner text="Loading balance..." />
        ) : (
          <>
            <ErrorMessage message={error} />
            <SuccessMessage message={success} />
            {!isUnlimited && typeof available === "number" && (
              <div className="alert alert-success" style={{ marginBottom: 18 }}>
                Available {form.leaveType} balance: <strong>{available} day(s)</strong>
              </div>
            )}
            {isUnlimited && (
              <div className="alert alert-success" style={{ marginBottom: 18 }}>
                {form.leaveType} leave has no balance limit.
              </div>
            )}
            <form onSubmit={onSubmit}>
              <Select label="Leave Type" name="leaveType" value={form.leaveType} onChange={onChange} options={LEAVE_TYPES} required />
              <FormInput label="From Date" name="fromDate" type="date" value={form.fromDate} onChange={onChange} required />
              <FormInput label="To Date" name="toDate" type="date" value={form.toDate} onChange={onChange} required />
              <div className="form-group">
                <label>Total Days</label>
                <div className="input" style={{ background: "#f7f8fa" }}>{days || "-"}</div>
              </div>
              <FormInput label="Reason" name="reason" value={form.reason} onChange={onChange} required placeholder="Reason for leave" />
              {insufficient && <div className="field-error">Insufficient balance for these dates.</div>}
              <button className="btn btn-primary" disabled={loading || insufficient}>
                {loading ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
