"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

export default function ProfileMenu({ user, onOpen }) {
  const router = useRouter();
  const menuRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const name = user?.name || "Northstar user";
  const email = user?.email || "";
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  useEffect(() => {
    if (!isOpen) return undefined;
    function closeOnOutsideClick(event) {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  async function signOut() {
    setIsSigningOut(true);
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, { method: "POST", credentials: "include" });
    } catch {
      // Sign out locally if the API cannot be reached.
    }
    window.localStorage.removeItem("northstar-user-name");
    router.replace("/login");
    router.refresh();
  }

  return <div className="top-action-wrap profile-menu-wrap" ref={menuRef}>
    <button className="top-avatar" type="button" aria-label="Open profile menu" aria-haspopup="menu" aria-expanded={isOpen} title={name} onClick={() => { if (!isOpen) onOpen?.(); setIsOpen((open) => !open); }}>{initials}</button>
    {isOpen && <div className="top-popover profile-popover" role="menu">
      <div className="profile-popover-user"><strong>{name}</strong>{email && <small>{email}</small>}</div>
      <Link href="/settings" role="menuitem" onClick={() => setIsOpen(false)}>Account settings</Link>
      <button type="button" role="menuitem" disabled={isSigningOut} onClick={signOut}>{isSigningOut ? "Signing out…" : "Sign out"}</button>
    </div>}
  </div>;
}
