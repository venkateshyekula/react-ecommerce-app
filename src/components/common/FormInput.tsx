import type { InputHTMLAttributes } from "react";
import "./FormInput.css";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
}

const FormInput = ({
  label,
  name,
  error,
  className = "",
  ...rest
}: FormInputProps) => {
  const inputId = `input-${name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="myn-field">
      <label htmlFor={inputId} className="myn-field-label">
        {label}
      </label>

      <input
        id={inputId}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`myn-field-input${error ? " is-invalid" : ""}${
          className ? ` ${className}` : ""
        }`}
        {...rest}
      />

      {error ? (
        <p id={errorId} className="myn-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
};

export default FormInput;