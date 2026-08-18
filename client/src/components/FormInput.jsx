export const FormInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  required = false,
  placeholder = "",
  disabled = false,
}) => (
  <div className="form-group">
    {label && (
      <label htmlFor={name}>
        {label} {required && <span className="req">*</span>}
      </label>
    )}
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={error ? "input input-error" : "input"}
    />
    {error && <span className="field-error">{error}</span>}
  </div>
);
