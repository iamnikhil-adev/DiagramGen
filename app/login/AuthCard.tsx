"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { ArrowLeft, Eye, EyeOff, Mail, User } from "lucide-react";
import styles from "./login.module.css";

type Mode = "signin" | "register";

// the app icon, drawn in the panel's own colours
const brand = (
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

function Field({ label, icon, ...input }: FieldProps) {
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

function PasswordField(props: Omit<FieldProps, "label" | "icon" | "type">) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <Field
      {...props}
      label="Password"
      type={shown ? "text" : "password"}
      icon={
        <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)}>
          <Icon size={17} aria-hidden="true" />
        </button>
      }
    />
  );
}

export default function AuthCard() {
  const [mode, setMode] = useState<Mode>("signin");
  const [moved, setMoved] = useState(false); // stays false until the first swap, so nothing animates on page load
  const [notice, setNotice] = useState(false);
  const signinTitle = useRef<HTMLHeadingElement>(null);
  const registerTitle = useRef<HTMLHeadingElement>(null);

  // The button that was pressed has just become inert, so move focus to the form that replaced it.
  useEffect(() => {
    if (moved) (mode === "signin" ? signinTitle : registerTitle).current?.focus({ preventScroll: true });
  }, [mode, moved]);

  const swap = (next: Mode) => {
    setMode(next);
    setMoved(true);
    setNotice(false);
  };

  // There is no account backend yet. Nothing is sent or stored; replace this with the real sign-in call.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setNotice(true);
  };

  const status = (
    <p role="status" className={styles.notice}>
      {notice && (
        <>
          Accounts aren’t available yet, so nothing was sent. <Link href="/">Use DiagramGen without one</Link>
        </>
      )}
    </p>
  );

  const signin = mode === "signin";

  return (
    <div className={styles.shell}>
      <Link href="/" className={styles.back}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to DiagramGen
      </Link>

      <div className={`hard ${styles.card}`} data-mode={mode} data-moved={moved || undefined}>
        <div className={styles.curtain} aria-hidden="true"><div /></div>
        <div className={styles.corner} aria-hidden="true"><div /></div>

        <section className={`${styles.form} ${styles.left}`} data-on={signin} inert={!signin} aria-labelledby="signin-title">
          <h1 id="signin-title" ref={signinTitle} tabIndex={-1}>Sign In</h1>
          {/* method="post" keeps the password out of the URL if the form is sent before the page's script has loaded */}
          <form method="post" onSubmit={submit}>
            <Field label="Username" name="username" autoComplete="username" icon={<User size={17} aria-hidden="true" />} />
            <PasswordField name="password" autoComplete="current-password" />
            <button className={`press hard-sm ${styles.submit}`}>Sign In</button>
            {signin && status}
          </form>
          <p className={styles.switch}>
            Don’t have an account? <button type="button" onClick={() => swap("register")}>Sign Up</button>
          </p>
        </section>

        <section className={`${styles.form} ${styles.right}`} data-on={!signin} inert={signin} aria-labelledby="register-title">
          <h1 id="register-title" ref={registerTitle} tabIndex={-1}>Register</h1>
          <form method="post" onSubmit={submit}>
            <Field label="Username" name="username" autoComplete="username" icon={<User size={17} aria-hidden="true" />} />
            <Field label="Email" name="email" type="email" autoComplete="email" icon={<Mail size={17} aria-hidden="true" />} />
            <PasswordField name="password" autoComplete="new-password" minLength={8} />
            <button className={`press hard-sm ${styles.submit}`}>Register</button>
            {!signin && status}
          </form>
          <p className={styles.switch}>
            Already have an account? <button type="button" onClick={() => swap("signin")}>Sign In</button>
          </p>
        </section>

        <div className={`${styles.welcome} ${styles.right}`} data-on={signin} aria-hidden={!signin}>
          {brand}
          <p className={styles.hello}>Welcome <em>Back!</em></p>
          <p>Good to see you again. Sign in and get straight back to your diagrams.</p>
        </div>

        <div className={`${styles.welcome} ${styles.left}`} data-on={!signin} aria-hidden={signin}>
          {brand}
          <p className={styles.hello}><em>Welcome!</em></p>
          <p>Describe an idea and watch it become a diagram.</p>
        </div>
      </div>
    </div>
  );
}
