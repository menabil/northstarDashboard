"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

function Brand() {
  return <Link className="auth-brand" href="/" aria-label="Northstar home">
    <span className="auth-brand-mark"><i/><i/><i/><i/></span>
    <span>northstar</span>
  </Link>;
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17">
    <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.52h3.24c1.9-1.75 2.98-4.33 2.98-7.37Z"/>
    <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.4l-3.24-2.52c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.6A10 10 0 0 0 12 22Z"/>
    <path fill="#FBBC05" d="M6.41 13.92a6 6 0 0 1 0-3.84v-2.6H3.06a10 10 0 0 0 0 9.04l3.35-2.6Z"/>
    <path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.5l2.87-2.87C16.96 2.98 14.7 2 12 2a10 10 0 0 0-8.94 5.48l3.35 2.6C7.2 7.72 9.4 5.96 12 5.96Z"/>
  </svg>;
}

function Field({ label, name, type = "text", placeholder, autoComplete, passwordVisible }) {
  return <label className="auth-field">
    <span>{label}</span>
    <input name={name} type={type === "password" && passwordVisible ? "text" : type} placeholder={placeholder} autoComplete={autoComplete} required minLength={type === "password" ? 8 : undefined}/>
  </label>;
}

const authErrorMessages = {
  "auth-service-unavailable": "We could not verify your session. Make sure the backend is running, then try again.",
  "google-not-configured": "Google sign-in is not configured yet. Add the Google OAuth credentials to backend/.env.",
  "google-cancelled": "Google sign-in was cancelled.",
  "google-state-invalid": "This sign-in request expired. Please try again.",
  "google-sign-in-failed": "Google sign-in could not be completed. Please try again.",
  "google-email-unverified": "Google did not return a verified email address for this account.",
  "google-account-conflict": "This email is already connected to another Google account.",
};

export default function AuthScreen({ mode, authError }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState(authErrorMessages[authError] || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirectingToGoogle, setIsRedirectingToGoogle] = useState(false);

  function startGoogleSignIn() {
    setIsRedirectingToGoogle(true);
    const params = new URLSearchParams(window.location.search);
    const redirectTo = params.get("redirectTo");
    const url = new URL(`${API_BASE_URL}/auth/google`);
    if (redirectTo?.startsWith("/") && !redirectTo.startsWith("//") && !redirectTo.includes("\\")) url.searchParams.set("redirectTo", redirectTo);
    window.location.assign(url.toString());
  }

  async function submitForm(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    if (isRegister && values.get("password") !== values.get("confirmPassword")) {
      setMessage("Your passwords do not match. Please check and try again.");
      return;
    }
    setIsSubmitting(true);
    setMessage("");
    const payload = {
      email: values.get("email"),
      password: values.get("password"),
      ...(isRegister ? { name: values.get("name") } : { remember: values.get("remember") === "on" }),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.message || "We couldn’t sign you in. Please try again.");
        return;
      }
      try { window.localStorage.setItem("northstar-user-name", result.user.name); } catch {}
      const redirectTo = new URLSearchParams(window.location.search).get("redirectTo");
      const destination = redirectTo?.startsWith("/") && !redirectTo.startsWith("//") && !redirectTo.includes("\\") ? redirectTo : "/dashboard";
      router.replace(destination);
      router.refresh();
    } catch {
      setMessage("Can’t connect to the server. Start the backend and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return <main className="auth-page">
    <div className="auth-frame">
      <section className="auth-story">
        <Brand/>
        <div className="auth-story-copy">
          <span className="auth-eyebrow"><i/> YOUR BUSINESS, IN FOCUS</span>
          <h1>Make your next move <em>with clarity.</em></h1>
          <p>One calm place to understand your numbers, follow your growth, and keep your business moving.</p>
        </div>
        <div className="auth-preview" aria-hidden="true">
          <div className="preview-orbit orbit-one"/><div className="preview-orbit orbit-two"/>
          <div className="preview-card preview-main"><div className="preview-card-top"><span>Revenue overview</span><b>↗ 18.6%</b></div><strong>$48,294<span>.00</span></strong><div className="preview-chart"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="preview-axis"><span>WEEK 01</span><span>WEEK 02</span><span>WEEK 03</span><span>WEEK 04</span></div></div>
          <div className="preview-float"><span className="preview-float-icon">↗</span><span><small>Orders this month</small><strong>1,284</strong></span><b>+8.2%</b></div>
        </div>
        <div className="auth-story-foot"><span><i/> Secure workspace</span><span>BUILT FOR WHAT’S NEXT</span></div>
      </section>

      <section className="auth-content">
        <div className="auth-mobile-brand"><Brand/></div>
        <div className="auth-topline">
          <span>{isRegister ? "Already have an account?" : "New to Northstar?"}</span>
          <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create account"}</Link>
        </div>
        <div className="auth-form-wrap">
          <span className="auth-kicker">{isRegister ? "GET STARTED" : "WELCOME BACK"}</span>
          <h2>{isRegister ? "Create your account" : "Sign in to Northstar"}</h2>
          <p className="auth-subtitle">{isRegister ? "Set up your workspace in just a moment." : "Enter your details to access your dashboard."}</p>

          <button className="auth-google" type="button" disabled={isRedirectingToGoogle} onClick={startGoogleSignIn}><GoogleMark/><span>{isRedirectingToGoogle ? "Redirecting to Google…" : "Continue with Google"}</span></button>
          <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>

          <form className="auth-form" onSubmit={submitForm}>
            {isRegister && <Field label="Full name" name="name" placeholder="Your name" autoComplete="name"/>}
            <Field label="Email address" name="email" type="email" placeholder="you@company.com" autoComplete="email"/>
            <div className="auth-password-heading"><span>Password</span>{!isRegister && <Link href="/forgot-password">Forgot password?</Link>}</div>
            <div className="auth-password-wrap"><input name="password" type={passwordVisible ? "text" : "password"} placeholder="At least 8 characters" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={8}/><button type="button" className="password-toggle" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide password" : "Show password"} title={passwordVisible ? "Hide password" : "Show password"}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
            {isRegister && <Field label="Confirm password" name="confirmPassword" type="password" placeholder="Repeat your password" autoComplete="new-password" passwordVisible={passwordVisible}/>}
            {!isRegister && <label className="auth-check"><input type="checkbox" name="remember"/><span>Remember me</span></label>}
            {isRegister && <label className="auth-check"><input type="checkbox" name="terms" required/><span>I agree to the <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.</span></label>}
            {message && <p className="auth-message" role="status">{message}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"}<span>↗</span></button>
          </form>
          <p className="auth-switch">{isRegister ? "Already have a Northstar account?" : "Don’t have an account yet?"} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
        </div>
        <div className="auth-legal"><span>© 2026 Northstar</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/help">Help</Link></div></div>
      </section>
    </div>
  </main>;
}
