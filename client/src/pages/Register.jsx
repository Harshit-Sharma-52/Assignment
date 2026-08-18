import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { FormInput } from "../components/FormInput.jsx";
import { Select } from "../components/Select.jsx";
import { ErrorMessage } from "../components/AlertMessage.jsx";

const ROLE_OPTIONS = [
  { value: "Employee", label: "Employee" },
  { value: "Manager", label: "Manager" },
  { value: "Admin", label: "Admin" },
];

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee",
    department: "",
    phone: "",
    designation: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.password) {
      setError("Name, email and password are required.");
      return;
    }
    setLoading(true);
    try {
      const user = await register(form);
      navigate(`/${user.role.toLowerCase()}/dashboard`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Create Account</h2>
        <p className="auth-subtitle">Register as a new user</p>
        <ErrorMessage message={error} />
        <form onSubmit={onSubmit}>
          <FormInput
            label="Full Name"
            name="name"
            value={form.name}
            onChange={onChange}
            required
          />
          <FormInput
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            required
          />
          <FormInput
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            required
            placeholder="Min 6 characters"
          />
          <Select
            label="Role"
            name="role"
            value={form.role}
            onChange={onChange}
            options={ROLE_OPTIONS}
          />
          <FormInput
            label="Department"
            name="department"
            value={form.department}
            onChange={onChange}
            placeholder="e.g. Engineering"
          />
          <FormInput
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={onChange}
          />
          <FormInput
            label="Designation"
            name="designation"
            value={form.designation}
            onChange={onChange}
          />
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Creating..." : "Register"}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
};
