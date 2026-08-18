import { useEffect, useState, useCallback } from "react";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Table } from "../components/Table.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { LoadingSpinner } from "../components/LoadingSpinner.jsx";
import { ErrorMessage } from "../components/AlertMessage.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmationModal } from "../components/ConfirmationModal.jsx";
import { FormInput } from "../components/FormInput.jsx";
import { Select } from "../components/Select.jsx";

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  status: "Active",
  password: "",
};

export const Employees = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (department) params.append("department", department);
      if (status) params.append("status", status);
      const res = await api.get(`/employees?${params.toString()}`);
      setEmployees(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, department, status]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditId(emp._id);
    setForm({
      name: emp.name,
      email: emp.email,
      phone: emp.phone || "",
      department: emp.department,
      designation: emp.designation || "",
      status: emp.status,
      password: "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
    setFormError("");
    if (!form.name || !form.email || !form.department) {
      setFormError("Name, email and department are required.");
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/employees/${editId}`, form);
      } else {
        await api.post("/employees", form);
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const askDelete = (id) => {
    setDeleteId(id);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/employees/${deleteId}`);
      setConfirmOpen(false);
      fetchEmployees();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "employeeId", label: "Emp ID" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "designation", label: "Designation" },
    {
      key: "status",
      label: "Status",
      render: (emp) => <StatusBadge status={emp.status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (emp) => (
        <div className="row-actions">
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => openEdit(emp)}
          >
            Edit
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => askDelete(emp._id)}
          >
            Deactivate
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Employees</h1>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add Employee
        </button>
      </div>

      <div className="filters">
        <input
          className="input"
          placeholder="Search by name, email, department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          className="input"
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />
        <Select
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={STATUS_OPTIONS}
          placeholder="All statuses"
        />
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner text="Loading employees..." />
      ) : (
        <Table
          columns={columns}
          data={employees}
          emptyMessage="No employees found."
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? "Edit Employee" : "Add Employee"}
      >
        <ErrorMessage message={formError} />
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
          disabled={!!editId}
        />
        <FormInput
          label="Phone"
          name="phone"
          value={form.phone}
          onChange={onChange}
        />
        <FormInput
          label="Department"
          name="department"
          value={form.department}
          onChange={onChange}
          required
        />
        <FormInput
          label="Designation"
          name="designation"
          value={form.designation}
          onChange={onChange}
        />
        <Select
          label="Status"
          name="status"
          value={form.status}
          onChange={onChange}
          options={STATUS_OPTIONS}
        />
        {!editId && (
          <FormInput
            label="Password (to enable login)"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            placeholder="Optional"
          />
        )}
        <div className="modal-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setModalOpen(false)}
            disabled={saving}
          >
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </Modal>

      <ConfirmationModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmDelete}
        loading={deleting}
        danger
        title="Deactivate Employee"
        message="This will deactivate the employee and block their login. Leave history is preserved for audit purposes."
        confirmText="Deactivate"
      />
    </div>
  );
};
