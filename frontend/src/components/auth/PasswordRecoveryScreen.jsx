"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

export default function PasswordRecoveryScreen({ mode, initialToken = "" }) {
  const isReset = mode === "reset";
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (isReset && password !== confirmPassword) {
      setMessage("Your passwords do not match. Please check and try again.");
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/auth/${isReset ? "reset-password" : "forgot-password"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isReset ? { token, password } : { email }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Password recovery could not be completed.");
      setMessage(result.message || "Done.");
      setComplete(true);
      if (isReset) {
        setPassword("");
        setConfirmPassword("");
      }
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="auth-page"><section className="auth-recovery">
    <Link className="auth-brand" href="/" aria-label="Northstar home"><span className="auth-brand-mark"><i/><i/><i/><i/></span><span>northstar</span></Link>
    <span className="auth-kicker">ACCOUNT SECURITY</span>
    <h1>{isReset ? "Choose a new password" : "Reset your password"}</h1>
    <p className="auth-subtitle">{isReset ? "Create a new password to secure your Northstar account." : "Enter the email linked to your account and we’ll send you a secure reset link."}</p>
    {!complete && (isReset && !token ? <div className="auth-message" role="alert">This reset link is missing or invalid. Request a new link to continue.</div> : <form className="auth-form" onSubmit={submit}>
      {!isReset ? <label className="auth-field"><span>Email address</span><input type="email" name="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com"/></label> : <>
        <label className="auth-field"><span>New password</span><input type="password" name="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters"/></label>
        <label className="auth-field"><span>Confirm new password</span><input type="password" name="confirmPassword" autoComplete="new-password" required minLength={8} maxLength={128} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Repeat your password"/></label>
      </>}
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? "Please wait…" : isReset ? "Reset password" : "Send reset link"}<span>↗</span></button>
    </form>)}
    {complete && <p className="auth-message" role="status">{message}</p>}
    <p className="auth-switch">{isReset && complete ? "Password updated." : "Remembered your password?"} <Link href="/login" onClick={(event) => { if (isReset && complete) { event.preventDefault(); router.replace("/login"); } }}>Back to sign in</Link></p>
  </section></main>;
}
