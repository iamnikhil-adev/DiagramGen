"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "./login.module.css";

// the app icon, drawn in the panel's own colours
export const brand = (
  <span className={styles.brand}>
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 21 16 10 23 21" />
      <rect x="5" y="18" width="8" height="8" rx="2" className={styles.node} />
      <rect x="19" y="18" width="8" height="8" rx="2" className={styles.node} />
      <rect x="12" y="5" width="8" height="8" rx="2" className={styles.root} />
    </svg>
    DiagramGen
  </span>
);

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: ReactNode };

export function Field({ label, icon, ...input }: FieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      {/* the blank placeholder lets CSS tell an empty field from a filled one, so the label knows when to float */}
      <input id={id} placeholder=" " required {...input} />
      <label htmlFor={id}>{label}</label>
      {icon && <span className={styles.icon}>{icon}</span>}
    </div>
  );
}

export function PasswordField({ label = "Password", ...props }: Omit<FieldProps, "label" | "icon" | "type"> & { label?: string }) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <Field
      {...props}
      label={label}
      type={shown ? "text" : "password"}
      icon={
        <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)}>
          <Icon size={17} aria-hidden="true" />
        </button>
      }
    />
  );
}
