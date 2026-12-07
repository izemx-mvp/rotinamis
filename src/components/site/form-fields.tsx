import { useId, type ReactNode } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

type BaseProps = {
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError | undefined;
  hint?: string;
  required?: boolean;
  className?: string;
};

function Wrapper({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean | undefined;
  hint?: string | undefined;
  error?: FieldError | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className={`field ${className ?? ""}`}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-honey-ink">
            {" "}
            *
          </span>
        ) : (
          <span className="font-normal text-muted-foreground"> (facultatif)</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error?.message && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error.message}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: FieldError) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function TextField({
  type = "text",
  placeholder,
  autoComplete,
  ...props
}: BaseProps & { type?: string; placeholder?: string; autoComplete?: string }) {
  const id = useId();
  return (
    <Wrapper id={id} {...props}>
      <input
        id={id}
        type={type}
        className="field-input"
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required || undefined}
        aria-describedby={describedBy(id, props.hint, props.error)}
        {...props.registration}
      />
    </Wrapper>
  );
}

export function TextAreaField({
  placeholder,
  rows = 4,
  ...props
}: BaseProps & { placeholder?: string; rows?: number }) {
  const id = useId();
  return (
    <Wrapper id={id} {...props}>
      <textarea
        id={id}
        rows={rows}
        className="field-textarea"
        placeholder={placeholder}
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required || undefined}
        aria-describedby={describedBy(id, props.hint, props.error)}
        {...props.registration}
      />
    </Wrapper>
  );
}

export function SelectField({
  options,
  placeholder,
  ...props
}: BaseProps & { options: readonly string[]; placeholder?: string }) {
  const id = useId();
  return (
    <Wrapper id={id} {...props}>
      <select
        id={id}
        className="field-select"
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required || undefined}
        aria-describedby={describedBy(id, props.hint, props.error)}
        defaultValue=""
        {...props.registration}
      >
        <option value="">{placeholder ?? "Choisir…"}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Wrapper>
  );
}

export function ChoiceField({
  legend,
  options,
  registration,
  error,
}: {
  legend: string;
  options: readonly string[];
  registration: UseFormRegisterReturn;
  error?: FieldError | undefined;
}) {
  return (
    <fieldset className="field">
      <legend className="field-label mb-2">{legend}</legend>
      <div className="choice-group">
        {options.map((option) => (
          <label key={option} className="choice-pill">
            <input type="radio" value={option} {...registration} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {error?.message && (
        <p className="field-error" role="alert">
          {error.message}
        </p>
      )}
    </fieldset>
  );
}
