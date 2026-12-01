"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/api";
export function SettingsContent({
  user,
  notify,
  activeTab,
  setActiveTab,
  onUserUpdated,
  darkMode,
  toggleTheme
}) {
  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [storeName, setStoreName] = useState(user.storeName || "Northstar Store");
  const [storeWebsite, setStoreWebsite] = useState(user.storeWebsite || "northstar.store");
  const [notificationPrefs, setNotificationPrefs] = useState(user.notificationPrefs || {
    orderUpdates: true,
    weeklySummary: true,
    productAlerts: true
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save profile.");
      onUserUpdated(result.user);
      notify("Profile information saved.");
    } catch (error) {
      notify(error.message || "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function saveStore(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          storeName,
          storeWebsite
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save store details.");
      onUserUpdated(result.user);
      notify("Store details saved.");
    } catch (error) {
      notify(error.message || "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function saveNotifications(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          notificationPrefs
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save notification preferences.");
      onUserUpdated(result.user);
      notify("Notification preferences saved.");
    } catch (error) {
      notify(error.message || "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function changePassword(event) {
    event.preventDefault();
    if (newPassword !== confirmPassword) return notify("New password and confirmation do not match.");
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not update password.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("Password updated successfully.");
    } catch (error) {
      notify(error.message || "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  const tabs = [["profile", "Profile"], ["store", "Store details"], ["notifications", "Notifications"], ["security", "Security"], ["appearance", "Appearance"]];
  return <div className="settings-layout"><nav className="panel settings-nav" aria-label="Settings sections">{tabs.map(([key, label]) => <button type="button" className={`settings-link ${activeTab === key ? "active" : ""}`} aria-current={activeTab === key ? "page" : undefined} onClick={() => setActiveTab(key)} key={key}>{label}</button>)}</nav>
    <div className="settings-sections">
      {activeTab === "profile" && <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Profile information</h2><p>Update the personal details linked to your account.</p></div></div><form className="settings-form" onSubmit={saveProfile}><div className="settings-avatar-row"><span className="settings-avatar">{name.split(/\s+/).map(part => part[0]).slice(0, 2).join("").toUpperCase() || "U"}</span><div><strong>{name || "Your profile"}</strong><small>Profile details are visible to your workspace.</small></div></div><div className="settings-fields"><label>Full name<input required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} /></label><label>Email address<input required type="email" value={email} onChange={event => setEmail(event.target.value)} /></label></div><div className="settings-form-footer"><span>Changes apply to your account.</span><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button></div></form></article>}
      {activeTab === "store" && <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Store details</h2><p>Manage the public details for your workspace.</p></div></div><form className="settings-form" onSubmit={saveStore}><div className="settings-fields"><label>Store name<input required minLength={2} maxLength={100} value={storeName} onChange={event => setStoreName(event.target.value)} /></label><label>Store website<input maxLength={200} value={storeWebsite} onChange={event => setStoreWebsite(event.target.value)} /></label></div><div className="settings-form-footer"><span>Changes apply to your workspace.</span><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save store details"}</button></div></form></article>}
      {activeTab === "notifications" && <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Notifications</h2><p>Choose the updates you want to receive.</p></div></div><form onSubmit={saveNotifications}><div className="settings-option"><span><strong>Order updates</strong><small>Receive updates when a new order comes in.</small></span><input type="checkbox" checked={notificationPrefs.orderUpdates} onChange={event => setNotificationPrefs(prefs => ({
                ...prefs,
                orderUpdates: event.target.checked
              }))} /></div><div className="settings-option"><span><strong>Weekly summary</strong><small>Get a weekly email with your store performance.</small></span><input type="checkbox" checked={notificationPrefs.weeklySummary} onChange={event => setNotificationPrefs(prefs => ({
                ...prefs,
                weeklySummary: event.target.checked
              }))} /></div><div className="settings-option"><span><strong>Product alerts</strong><small>Hear when products are running low on stock.</small></span><input type="checkbox" checked={notificationPrefs.productAlerts} onChange={event => setNotificationPrefs(prefs => ({
                ...prefs,
                productAlerts: event.target.checked
              }))} /></div><div className="settings-form-footer"><span>Choose the updates that matter to you.</span><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save preferences"}</button></div></form></article>}
      {activeTab === "security" && <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Password & security</h2><p>Use a strong password you do not use elsewhere.</p></div></div><form className="settings-form settings-security-form" onSubmit={changePassword}><label>Current password<input required type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} /></label><label>New password<input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} /></label><label>Confirm new password<input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} /></label><div className="settings-form-footer"><span>At least 8 characters.</span><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Updating…" : "Update password"}</button></div></form></article>}
      {activeTab === "appearance" && <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Appearance</h2><p>Choose the look that feels most comfortable for your workspace.</p></div></div><div className="settings-option"><span><strong>Dark theme</strong><small>Use a pure black workspace with deep orange accents.</small></span><button className={`settings-switch ${darkMode ? "on" : ""}`} type="button" role="switch" aria-checked={darkMode} aria-label="Toggle dark theme" onClick={toggleTheme}><i /></button></div><div className="settings-option"><span><strong>Light theme</strong><small>Switch back to the bright gray and white workspace.</small></span><button className={`settings-choice ${!darkMode ? "selected" : ""}`} type="button" onClick={() => {
              if (darkMode) toggleTheme();
            }}>Use light theme</button></div></article>}
    </div>
  </div>;
}
