"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import { setThemeMode, useThemeMode } from "@/lib/theme";
import { SectionHeading } from "./SectionPrimitives";
import { SectionSidebar } from "./SectionSidebar";
import { SectionTopbar } from "./SectionTopbar";
import { AnalyticsContent } from "./sections/AnalyticsContent";
import { ProductsContent } from "./sections/ProductsContent";
import { CustomersContent } from "./sections/CustomersContent";
import { ReportsContent } from "./sections/ReportsContent";
import { SettingsContent } from "./sections/SettingsContent";
import { HelpContent } from "./sections/HelpContent";
const pageDetails = {
  Analytics: {
    eyebrow: "PERFORMANCE",
    description: "Understand your growth and see what is driving your store forward."
  },
  Products: {
    eyebrow: "CATALOG",
    description: "Keep your products, pricing and inventory in one place."
  },
  Customers: {
    eyebrow: "RELATIONSHIPS",
    description: "A closer look at the people behind every order."
  },
  Reports: {
    eyebrow: "INSIGHTS",
    description: "Clear reports to help you make your next move with confidence."
  },
  Settings: {
    eyebrow: "WORKSPACE",
    description: "Manage your account and store preferences."
  },
  "Help center": {
    eyebrow: "SUPPORT",
    description: "Helpful answers and guides for your Northstar workspace."
  }
};
export default function SectionPage({
  section,
  initialUser
}) {
  const darkMode = useThemeMode();
  const [user, setUser] = useState(initialUser || {
    name: "Northstar user",
    email: ""
  });
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState("");
  const [settingsTab, setSettingsTab] = useState("profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [productCount, setProductCount] = useState(0);
  const current = pageDetails[section];
  useEffect(() => {
    fetch(`${API_BASE_URL}/products`, {
      credentials: "include"
    }).then(response => response.ok ? response.json() : null).then(result => {
      if (Array.isArray(result?.products)) setProductCount(result.products.length);
    }).catch(() => {});
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);
  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const closeOnEscape = event => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [sidebarOpen]);
  const toggleTheme = useCallback(() => {
    setThemeMode(!darkMode);
  }, [darkMode]);
  const content = useMemo(() => {
    if (section === "Analytics") return <AnalyticsContent />;
    if (section === "Products") return <ProductsContent search={search} setSearch={setSearch} notify={setFeedback} />;
    if (section === "Customers") return <CustomersContent search={search} setSearch={setSearch} notify={setFeedback} />;
    if (section === "Reports") return <ReportsContent notify={setFeedback} />;
    if (section === "Settings") return <SettingsContent user={user} notify={setFeedback} activeTab={settingsTab} setActiveTab={setSettingsTab} onUserUpdated={setUser} darkMode={darkMode} toggleTheme={toggleTheme} />;
    return <HelpContent search={search} setSearch={setSearch} />;
  }, [section, search, settingsTab, darkMode, toggleTheme, user]);
  const searchableSection = ["Products", "Customers", "Help center"].includes(section);
  const pageType = {
    Products: "products-page-type",
    Customers: "customers-page-type",
    Reports: "reports-page-type",
    "Help center": "help-page-type",
  }[section] || "";

  return (
    <div className={`dashboard-shell ${sidebarOpen ? "sidebar-open" : ""} ${pageType}`}>
      <SectionSidebar section={section} user={user} productCount={productCount} onNavigate={() => setSidebarOpen(false)} />
      <button
        className="sidebar-backdrop"
        type="button"
        aria-label="Close navigation menu"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
      />
      <main className="main-panel">
        <SectionTopbar
          section={section}
          searchableSection={searchableSection}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
          search={search}
          setSearch={setSearch}
          darkMode={darkMode}
          toggleTheme={toggleTheme}
          user={user}
        />
        <div className="page-content">
          <SectionHeading eyebrow={current.eyebrow} title={section} description={current.description} />
          {feedback && <p className="section-feedback" role="status">{feedback}</p>}
          {content}
          <footer className="page-footer">
            <span>© 2026 Northstar Inc.</span>
            <span>
              <Link href="/help">Help</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </span>
            <span className="footer-status"><i /> All systems operational</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
