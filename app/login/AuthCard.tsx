"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { ArrowLeft, Eye, EyeOff, Mail, User } from "lucide-react";
import { authClient } from "@/lib/auth/client";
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
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signinTitle = useRef<HTMLHeadingElement>(null);
  const registerTitle = useRef<HTMLHeadingElement>(null);

  // The button that was pressed has just become inert, so move focus to the form that replaced it.
  useEffect(() => {
    if (moved) (mode === "signin" ? signinTitle : registerTitle).current?.focus({ preventScroll: true });
  }, [mode, moved]);

  const swap = (next: Mode) => {
    setMode(next);
    setMoved(true);
    setError("");
  };

  // A failed Google sign-in comes back here with ?error=… in the address.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error")) setError("Google sign-in didn’t finish. Please try again.");
  }, []);

  // Runs one call to the account service; `leaving` is true once the browser is moving to another page.
  const run = async (call: () => Promise<{ error?: { message?: string } | null }>, leaving: () => void) => {
    setBusy(true);
    setError("");
    try {
      const result = await call();
      if (result.error) throw new Error(result.error.message);
      leaving();
    } catch (e) {
      setError((e instanceof Error && e.message) || "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const goHome = () => window.location.assign("/"); // a full load, so the header picks up the new session

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    run(
      () =>
        mode === "signin"
          ? authClient.signIn.email({ email, password })
          : authClient.signUp.email({ email, password, name: String(form.get("name")) }),
      goHome,
    );
  };

  // The service answers with Google's address and the client follows it, so there is nothing more to do here.
  const google = () =>
    run(
      () =>
        authClient.signIn.social({
          provider: "google",
          callbackURL: `${window.location.origin}/`,
          errorCallbackURL: `${window.location.origin}/login`,
        }),
      () => {},
    );

  const googleButton = (
    <button type="button" onClick={google} disabled={busy} className={`press hard-sm ${styles.google}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" />
        <path fill="#34A853" d="M12 23c3 0 5.4-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.8 14a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
      </svg>
      Continue with Google
    </button>
  );

  const status = (
    <p role="status" className={styles.notice}>
      {error}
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
            <Field label="Email" name="email" type="email" autoComplete="email" icon={<Mail size={17} aria-hidden="true" />} />
            <PasswordField name="password" autoComplete="current-password" />
            <button disabled={busy} className={`press hard-sm ${styles.submit}`}>Sign In</button>
            {googleButton}
            {signin && status}
          </form>
          <p className={styles.switch}>
            Don’t have an account? <button type="button" onClick={() => swap("register")}>Sign Up</button>
          </p>
        </section>

        <section className={`${styles.form} ${styles.right}`} data-on={!signin} inert={signin} aria-labelledby="register-title">
          <h1 id="register-title" ref={registerTitle} tabIndex={-1}>Register</h1>
          <form method="post" onSubmit={submit}>
            <Field label="Username" name="name" autoComplete="nickname" icon={<User size={17} aria-hidden="true" />} />
            <Field label="Email" name="email" type="email" autoComplete="email" icon={<Mail size={17} aria-hidden="true" />} />
            <PasswordField name="password" autoComplete="new-password" minLength={8} />
            <button disabled={busy} className={`press hard-sm ${styles.submit}`}>Register</button>
            {googleButton}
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
