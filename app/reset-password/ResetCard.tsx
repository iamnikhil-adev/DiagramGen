"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Field, PasswordField } from "../login/fields";
import styles from "../login/login.module.css";

const EXPIRED = "That reset link has expired or was already used. Ask for a new one below.";

/** Without a token this asks for an email address. The emailed link comes back here with one, and it asks for the new password. */
export default function ResetCard({ token: initial, expired }: { token: string; expired: boolean }) {
  const [token, setToken] = useState(expired ? "" : initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(expired ? EXPIRED : "");
  const [done, setDone] = useState<"" | "sent" | "changed">("");

  const send = async (call: () => Promise<{ error?: { message?: string; code?: string } | null }>, next: "sent" | "changed") => {
    setBusy(true);
    setError("");
    try {
      const { error: problem } = await call();
      if (problem) throw problem;
      setDone(next);
    } catch (e) {
      // the account client may return a problem or throw it, depending on the call
      const { code, message } = e as { code?: string; message?: string };
      const spent = code === "INVALID_TOKEN" || /invalid.*token/i.test(message ?? "");
      if (spent) setToken("");
      setError(spent ? EXPIRED : message || "Something went wrong. Please try again.");
    }
    setBusy(false);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!token) {
      const email = String(form.get("email"));
      return send(() => authClient.requestPasswordReset({ email, redirectTo: `${location.origin}/reset-password` }), "sent");
    }
    const newPassword = String(form.get("password"));
    if (newPassword !== form.get("again")) return setError("The two passwords don’t match.");
    send(() => authClient.resetPassword({ newPassword, token }), "changed");
  };

  return (
    <div className="w-full max-w-[440px]">
      <Link href="/login" className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Back to sign in</Link>
      <section className={`hard ${styles.single}`}>
        {done === "sent" && <><h1>Check your email</h1><p role="status">If there’s an account for that address, a reset link is on its way. It works for one hour. Look in spam if you don’t see it.</p></>}
        {done === "changed" && <><h1>Password changed</h1><p role="status">You can <Link href="/login" className="font-bold text-blue underline">sign in</Link> with your new password now.</p></>}
        {!done && (
          <>
            <h1>{token ? "Choose a new password" : "Reset your password"}</h1>
            <p>{token ? "Use at least 8 characters." : "Enter your email and we’ll send you a link to choose a new password."}</p>
            <form method="post" onSubmit={submit}>
              {token ? (
                <>
                  <PasswordField key="new" name="password" autoComplete="new-password" minLength={8} label="New password" />
                  <PasswordField key="again" name="again" autoComplete="new-password" minLength={8} label="New password again" />
                </>
              ) : (
                <Field key="email" label="Email" name="email" type="email" autoComplete="email" icon={<Mail size={17} aria-hidden="true" />} />
              )}
              <button disabled={busy} className={`press hard-sm ${styles.submit}`}>{token ? "Change password" : "Send reset link"}</button>
              <p role="status" className={styles.notice}>{error}</p>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
