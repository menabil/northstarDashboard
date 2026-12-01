"use client";

import Link from "next/link";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import { LineIcon } from "./SectionPrimitives";

export function SectionTopbar({
  section,
  searchableSection,
  sidebarOpen,
  setSidebarOpen,
  searchOpen,
  setSearchOpen,
  search,
  setSearch,
  darkMode,
  toggleTheme,
  user,
}) {
  return (
    <header className="topbar">
      <button
        className="mobile-nav-toggle"
        type="button"
        aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={sidebarOpen}
        onClick={() => setSidebarOpen((open) => !open)}
      >
        <LineIcon kind="menu" />
      </button>
      <div className="breadcrumb">
        <Link href="/dashboard">Workspace</Link>
        <b>/</b>
        <strong>{section}</strong>
      </div>
      <div className="top-actions">
        {searchableSection && (
          <div className="top-action-wrap">
            <button
              className="icon-button search-button"
              type="button"
              aria-label={`Search ${section.toLowerCase()}`}
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((open) => !open);
                setSidebarOpen(false);
              }}
            >
              <LineIcon kind="search" />
            </button>
            {searchOpen && (
              <div className="top-popover search-popover">
                <label>
                  <LineIcon kind="search" />
                  <input
                    autoFocus
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={`Search ${section.toLowerCase()}…`}
                  />
                </label>
                <small>Results update as you type.</small>
              </div>
            )}
          </div>
        )}
        <button className="icon-button notification-button" aria-label="Notifications">
          <LineIcon kind="bell" />
          <i />
        </button>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
        >
          <LineIcon kind={darkMode ? "sun" : "moon"} />
          <span>{darkMode ? "Light" : "Dark"}</span>
        </button>
        <div className="top-divider" />
        <ProfileMenu user={user} />
      </div>
    </header>
  );
}
