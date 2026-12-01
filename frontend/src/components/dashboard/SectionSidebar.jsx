"use client";

import Link from "next/link";

const navigation = [
  ["Overview", "◫", "/dashboard"],
  ["Analytics", "⌁", "/analytics"],
  ["Products", "▱", "/products"],
  ["Customers", "♙", "/customers"],
  ["Reports", "▤", "/reports"],
];

const preferences = [
  ["Settings", "⚙", "/settings"],
  ["Help center", "?", "/help"],
];

function initials(name) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export function SectionSidebar({ section, user, productCount = 0, onNavigate }) {
  return (
    <aside className="sidebar">
      <Link className="brand" href="/dashboard">
        <span className="brand-mark"><span /><span /><span /><span /></span>
        <span>northstar</span>
      </Link>
      <div className="workspace">
        <span className="workspace-logo">N</span>
        <span className="workspace-text">
          <strong>{user.storeName || "Northstar Store"}</strong>
          <small>Workspace</small>
        </span>
        <span className="chevron">⌄</span>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">
        {navigation.map(([label, icon, href]) => (
          <Link
            className={`nav-link ${section === label ? "active" : ""}`}
            href={href}
            key={label}
            aria-current={section === label ? "page" : undefined}
            onClick={onNavigate}
          >
            <span className="section-nav-icon">{icon}</span>
            <span>{label}</span>
            {label === "Products" && <small>{productCount}</small>}
          </Link>
        ))}
      </nav>
      <div className="nav-label tools-label">PREFERENCES</div>
      <nav className="side-nav">
        {preferences.map(([label, icon, href]) => (
          <Link
            className={`nav-link ${section === label ? "active" : ""}`}
            href={href}
            key={label}
            aria-current={section === label ? "page" : undefined}
            onClick={onNavigate}
          >
            <span className="section-nav-icon">{icon}</span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <Link
          className="profile sidebar-account"
          href="/settings"
          aria-label={`Account settings for ${user.name}`}
          onClick={onNavigate}
        >
          <div className="profile-avatar">{initials(user.name)}</div>
          <div className="profile-info">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <span className="sidebar-account-arrow" aria-hidden="true">↗</span>
        </Link>
      </div>
    </aside>
  );
}
