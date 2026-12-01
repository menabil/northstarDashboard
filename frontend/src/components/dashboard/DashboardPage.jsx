"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";
import { setThemeMode, useThemeMode } from "@/lib/theme";
import ProfileMenu from "@/components/dashboard/ProfileMenu";

const rangeOptions = [
  [7, "Last 7 days"],
  [30, "Last 30 days"],
  [90, "Last 90 days"],
];
const emptyOrders = [];
const blankOrder = { customerName: "", customerEmail: "", productName: "", amount: "", status: "Paid" };

function Icon({ name, size = 19 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 6-7"/></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    chartbar: <><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="13" y="8" width="3" height="10" rx="1"/><rect x="19" y="5" width="2" height="13" rx="1"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    moon: <path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13Z"/>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function money(value, compact = false) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: compact ? 1 : 2, notation: compact && Number(value) >= 1000 ? "compact" : "standard" }).format(Number(value) || 0);
}

function initials(name = "") {
  return name.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "U";
}

function changeLabel(value) {
  if (value === null) return "New";
  return `${value > 0 ? "+" : ""}${Number(value || 0).toFixed(1)}%`;
}

function relativeTime(value) {
  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (!Number.isFinite(elapsedMinutes)) return "Recently";
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes} min ago`;
  const hours = Math.floor(elapsedMinutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

function Sidebar({ user, productCount, onNavigate }) {
  const main = [["Overview", "grid", "/dashboard"], ["Analytics", "chart", "/analytics"], ["Products", "box", "/products"], ["Customers", "users", "/customers"], ["Reports", "chartbar", "/reports"]];
  return <aside className="sidebar">
    <Link className="brand" href="/dashboard"><span className="brand-mark"><span/><span/><span/><span/></span><span>northstar</span></Link>
    <div className="workspace"><span className="workspace-logo">N</span><span className="workspace-text"><strong>{user.storeName || "Northstar Store"}</strong><small>Workspace</small></span><span className="chevron">⌄</span></div>
    <div className="nav-label">WORKSPACE</div>
    <nav className="side-nav">{main.map(([label, icon, href], index) => <Link className={`nav-link ${index === 0 ? "active" : ""}`} href={href} key={label} aria-current={index === 0 ? "page" : undefined} onClick={onNavigate}><Icon name={icon}/><span>{label}</span>{label === "Products" && <small>{productCount}</small>}</Link>)}</nav>
    <div className="nav-label tools-label">PREFERENCES</div>
    <nav className="side-nav"><Link className="nav-link" href="/settings" onClick={onNavigate}><Icon name="settings"/><span>Settings</span></Link><Link className="nav-link" href="/help" onClick={onNavigate}><span className="help-icon">?</span><span>Help center</span></Link></nav>
    <div className="sidebar-bottom"><Link className="profile sidebar-account" href="/settings" aria-label={`Account settings for ${user.name}`} onClick={onNavigate}><div className="profile-avatar">{initials(user.name)}</div><div className="profile-info"><strong>{user.name}</strong><small>{user.email}</small></div><span className="sidebar-account-arrow" aria-hidden="true">↗</span></Link></div>
  </aside>;
}

export default function DashboardPage({ initialUser }) {
  const darkMode = useThemeMode();
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [days, setDays] = useState(30);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [pageIndex, setPageIndex] = useState(0);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [orderMenu, setOrderMenu] = useState("");
  const [feedback, setFeedback] = useState("");
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orderForm, setOrderForm] = useState(blankOrder);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadDashboard = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard?days=${days}`, { credentials: "include", cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) {
        router.replace(`/login?redirectTo=${encodeURIComponent("/dashboard")}`);
        return;
      }
      if (!response.ok) throw new Error(result.message || "Could not load your store dashboard.");
      setDashboard(result);
      if (result.user) setUser(result.user);
    } catch (loadError) {
      setError(loadError.message || "Could not connect to the server.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [days, router]);

  useEffect(() => {
    const request = window.setTimeout(() => loadDashboard(), 0);
    return () => window.clearTimeout(request);
  }, [loadDashboard]);
  useEffect(() => { document.documentElement.dataset.theme = darkMode ? "dark" : "light"; }, [darkMode]);
  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setSidebarOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [sidebarOpen]);

  const orders = dashboard?.orders || emptyOrders;
  const inventory = dashboard?.inventory || { total: 0, active: 0, drafts: 0, outOfStock: 0 };
  const notifications = dashboard?.notifications || [];
  const statsData = dashboard?.stats;
  const dateRange = rangeOptions.find(([value]) => value === days)?.[1] || "Last 30 days";
  const displayedStats = [
    { label: "Total revenue", value: money(statsData?.revenue), change: statsData?.revenueChange, icon: "$", color: "violet" },
    { label: "Total orders", value: Number(statsData?.orders || 0).toLocaleString("en-US"), change: statsData?.ordersChange, icon: "▤", color: "blue" },
    { label: "New customers", value: Number(statsData?.newCustomers || 0).toLocaleString("en-US"), change: statsData?.customersChange, icon: "♙", color: "orange" },
    { label: "Avg. order value", value: money(statsData?.averageOrderValue), change: statsData?.averageOrderValueChange, icon: "↗", color: "green" },
  ];
  const filteredOrders = useMemo(() => orders.filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    const matchesSearch = `${order.id} ${order.customerName} ${order.customerEmail} ${order.productName}`.toLowerCase().includes(query);
    return matchesSearch && (statusFilter === "All statuses" || order.status === statusFilter);
  }), [orders, orderSearch, statusFilter]);
  const pageSize = showAllOrders ? Math.max(filteredOrders.length, 1) : 5;
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const pageOrders = filteredOrders.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
  const selectedVisible = pageOrders.length > 0 && pageOrders.every((order) => selectedOrders.includes(order.id));
  const revenueSeries = dashboard?.revenueSeries || [];
  const chartMax = Math.max(...revenueSeries.map((entry) => entry.value), 1);
  const chartLabels = revenueSeries.map((entry) => entry.label);
  const productTotal = Math.max(Number(inventory.total) || 0, 0);
  const activePercent = productTotal ? (inventory.active / productTotal) * 100 : 0;
  const draftPercent = productTotal ? (inventory.drafts / productTotal) * 100 : 0;
  const outPercent = productTotal ? (inventory.outOfStock / productTotal) * 100 : 0;
  const inventoryDonut = productTotal
    ? `conic-gradient(var(--accent) 0 ${activePercent}%, #858b90 ${activePercent}% ${activePercent + draftPercent}%, #c5c9cc ${activePercent + draftPercent}% ${activePercent + draftPercent + outPercent}%)`
    : "conic-gradient(var(--line) 0 100%)";
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date()).toUpperCase();

  function toggleTheme() { setThemeMode(!darkMode); }

  function downloadReport() {
    const rows = [["Order", "Customer", "Email", "Product", "Date", "Amount", "Status"], ...filteredOrders.map((order) => [order.id, order.customerName, order.customerEmail, order.productName, new Date(order.createdAt).toISOString(), order.amount, order.status])];
    const csv = rows.map((row) => row.map((value) => {
      const text = String(value ?? "");
      const safeText = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
      return `"${safeText.replaceAll('"', '""')}"`;
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `northstar-orders-${days}-days.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyOrderId(orderId) {
    try {
      await navigator.clipboard.writeText(orderId);
      setFeedback(`${orderId} copied to clipboard.`);
    } catch {
      setFeedback("Could not copy the order ID.");
    }
    setOrderMenu("");
  }

  function togglePageSelection() {
    const ids = pageOrders.map((order) => order.id);
    setSelectedOrders((selected) => selectedVisible ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])]);
  }

  async function createOrder(event) {
    event.preventDefault();
    setOrderSaving(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...orderForm, amount: Number(orderForm.amount) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not record this order.");
      setOrderForm(blankOrder);
      setOrderModalOpen(false);
      setFeedback("Order saved to your workspace.");
      await loadDashboard(false);
    } catch (saveError) {
      setError(saveError.message || "Could not connect to the server.");
    } finally {
      setOrderSaving(false);
    }
  }

  return <div className={`dashboard-shell ${sidebarOpen ? "sidebar-open" : ""}`}><Sidebar user={user} productCount={inventory.total || 0} onNavigate={() => setSidebarOpen(false)}/><button className="sidebar-backdrop" type="button" aria-label="Close navigation menu" tabIndex={sidebarOpen ? 0 : -1} onClick={() => setSidebarOpen(false)}/><main className="main-panel">
    <header className="topbar"><button className="mobile-nav-toggle" type="button" aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={sidebarOpen} onClick={() => setSidebarOpen((open) => !open)}><Icon name="menu"/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>Overview</strong></div><div className="top-actions">
      <div className="top-action-wrap"><button className="icon-button search-button" aria-label="Search orders" aria-expanded={searchOpen} onClick={() => { setSearchOpen((open) => !open); setNotificationsOpen(false); }}><Icon name="search"/></button>{searchOpen && <div className="top-popover search-popover"><label><Icon name="search"/><input autoFocus value={orderSearch} onChange={(event) => { setOrderSearch(event.target.value); setPageIndex(0); }} placeholder="Search orders or customers"/></label><small>Search this date range by order, customer, email or product.</small></div>}</div>
      <div className="top-action-wrap"><button className="icon-button notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((open) => !open); setNotificationsRead(true); setSearchOpen(false); }}><Icon name="bell"/>{notifications.length > 0 && !notificationsRead && <i/>}</button>{notificationsOpen && <div className="top-popover notification-popover"><div className="popover-heading"><strong>Recent activity</strong><button type="button" onClick={() => setNotificationsRead(true)}>Mark all read</button></div>{notifications.length ? notifications.map((item) => <div className="notification-item" key={item.id}><span className="notification-dot"/><div><strong>{item.title}</strong><p>{item.detail}</p><small>{relativeTime(item.createdAt)}</small></div></div>) : <p className="notification-empty">No recent store activity yet.</p>}</div>}</div>
      <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`} title={`Switch to ${darkMode ? "light" : "dark"} mode`}><Icon name={darkMode ? "sun" : "moon"} size={17}/><span>{darkMode ? "Light" : "Dark"}</span></button><div className="top-divider"/>
      <ProfileMenu user={user} onOpen={() => { setSearchOpen(false); setNotificationsOpen(false); }}/>
    </div></header>

    <div className="page-content">
      <section className="page-heading"><div><div className="eyebrow">{today}</div><h1>Good morning, {user.name.split(/\s+/)[0]} <span>✦</span></h1><p>Here’s what’s happening with your store today.</p></div><div className="heading-actions"><label className="button button-light date-select"><Icon name="calendar" size={17}/><select aria-label="Filter dashboard date range" value={days} onChange={(event) => { setDays(Number(event.target.value)); setPageIndex(0); }}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label><button className="button button-light" type="button" onClick={() => setOrderModalOpen(true)}><Icon name="plus" size={16}/> Record order</button><button className="button button-primary" onClick={downloadReport} disabled={!filteredOrders.length}><Icon name="download" size={16}/> Export report</button></div></section>
      {feedback && <p className="dashboard-feedback" role="status">{feedback}</p>}
      {error && <p className="dashboard-error" role="alert">{error}</p>}
      {!dashboard ? <section className="panel dashboard-loading" role={loading ? "status" : "alert"}>{loading ? "Loading your store data…" : <><span>Your store data could not be loaded.</span><button className="button button-light" type="button" onClick={() => loadDashboard()}>Try again</button></>}</section> : <>
        <section className="stats-grid">{displayedStats.map((item) => <article className="stat-card" key={item.label}><div className="stat-top"><span>{item.label}</span><span className={`stat-icon ${item.color}`}>{item.icon}</span></div><div className="stat-value">{loading ? "…" : item.value}</div><div className="stat-foot"><span className="trend">{changeLabel(item.change)}</span><span>vs. previous {dateRange.toLowerCase()}</span></div></article>)}</section>
        <section className="middle-grid"><article className="panel revenue-panel"><div className="panel-heading"><div><h2>Revenue over time</h2><p>Paid orders · {dateRange.toLowerCase()}</p></div></div><div className="chart-summary"><strong>{money(statsData?.revenue || 0)}</strong><span className="trend">{changeLabel(statsData?.revenueChange)}</span><small>vs. previous period</small></div><div className="chart-area"><div className="y-labels">{[1, 0.75, 0.5, 0.25, 0].map((part) => <span key={part}>{money(chartMax * part, true)}</span>)}</div><div className="chart-inner"><div className="grid-lines"><i/><i/><i/><i/><i/></div><div className="bar-chart">{revenueSeries.map((item, index) => <div className={`bar ${item.value > 0 && index === revenueSeries.length - 1 ? "highlight" : ""}`} style={{ height: `${item.value ? Math.max((item.value / chartMax) * 100, 4) : 0}%` }} key={`${item.label}-${index}`} title={`${item.label}: ${money(item.value)}`}><span/></div>)}</div><div className="x-labels">{chartLabels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}</div></div></div><div className="chart-legend"><span><i className="legend-dot current"/> Paid orders</span></div></article>
          <article className="panel channel-panel"><div className="panel-heading"><div><h2>Product inventory</h2><p>Current catalog status</p></div></div><div className="donut-wrap"><div className="donut" style={{ background: inventoryDonut }}><div className="donut-center"><strong>{productTotal.toLocaleString("en-US")}</strong><span>Products</span></div></div></div><div className="channel-list"><div><span className="channel-name"><i className="channel-dot violet-dot"/>Active</span><strong>{inventory.active.toLocaleString("en-US")} <small>{productTotal ? `${activePercent.toFixed(1)}%` : "0%"}</small></strong></div><div><span className="channel-name"><i className="channel-dot blue-dot"/>Draft</span><strong>{inventory.drafts.toLocaleString("en-US")} <small>{productTotal ? `${draftPercent.toFixed(1)}%` : "0%"}</small></strong></div><div><span className="channel-name"><i className="channel-dot orange-dot"/>Out of stock</span><strong>{inventory.outOfStock.toLocaleString("en-US")} <small>{productTotal ? `${outPercent.toFixed(1)}%` : "0%"}</small></strong></div></div></article></section>

        <section className="panel orders-panel"><div className="orders-heading"><div><h2>{showAllOrders ? "Orders in this period" : "Recent orders"}</h2><p>{filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"} · {dateRange.toLowerCase()}</p></div><div className="orders-tools"><label className="section-search order-search"><Icon name="search"/><input value={orderSearch} onChange={(event) => { setOrderSearch(event.target.value); setPageIndex(0); }} placeholder="Search orders" aria-label="Search orders"/></label><select className="period-select status-filter" aria-label="Filter by order status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPageIndex(0); }}><option>All statuses</option><option>Paid</option><option>Pending</option><option>Cancelled</option></select><button className="button button-light view-all" onClick={() => { setShowAllOrders((show) => !show); setPageIndex(0); }}>{showAllOrders ? "Recent orders" : "View all"}<span>→</span></button></div></div>
          {selectedOrders.length > 0 && <div className="selection-bar"><span><strong>{selectedOrders.length}</strong> orders selected</span><button type="button" onClick={() => setSelectedOrders([])}>Clear selection</button></div>}
          <div className="table-wrap">
            <table><thead><tr><th><input type="checkbox" aria-label="Select visible orders" checked={selectedVisible} onChange={togglePageSelection}/></th><th>ORDER</th><th>CUSTOMER</th><th>PRODUCT</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
              <tbody>{pageOrders.map((order, index) => <tr key={order.id}>
                <td data-label="Select"><input type="checkbox" aria-label={`Select ${order.id}`} checked={selectedOrders.includes(order.id)} onChange={() => setSelectedOrders((selected) => selected.includes(order.id) ? selected.filter((id) => id !== order.id) : [...selected, order.id])}/></td>
                <td className="order-id" data-label="Order">{order.id}</td>
                <td data-label="Customer"><div className="customer"><span className={`customer-avatar ${["lavender", "peach", "mint", "sky", "rose"][index % 5]}`}>{initials(order.customerName)}</span><span><strong>{order.customerName}</strong><small>{order.customerEmail}</small></span></div></td>
                <td data-label="Product">{order.productName}</td>
                <td className="date-cell" data-label="Date">{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(order.createdAt))}</td>
                <td className="amount-cell" data-label="Amount">{money(order.amount)}</td>
                <td data-label="Status"><span className={`status ${order.status.toLowerCase()}`}><i/>{order.status}</span></td>
                <td data-label="Actions"><div className="row-action-wrap"><button className="row-more" aria-label={`More options for ${order.id}`} aria-expanded={orderMenu === order.id} onClick={() => setOrderMenu((current) => current === order.id ? "" : order.id)}><Icon name="more" size={17}/></button>{orderMenu === order.id && <div className="row-action-menu"><button type="button" onClick={() => copyOrderId(order.id)}>Copy order ID</button><Link href="/customers" onClick={() => setOrderMenu("")}>View customers</Link></div>}</div></td>
              </tr>)}</tbody>
            </table>
            {pageOrders.length === 0 && <div className="order-empty-state">{loading ? "Loading orders…" : "No orders are recorded for this period. Select Record order to add your first one."}</div>}
          </div>
          <div className="table-footer"><span>Showing <strong>{filteredOrders.length ? pageIndex * pageSize + 1 : 0}–{Math.min((pageIndex + 1) * pageSize, filteredOrders.length)}</strong> of <strong>{filteredOrders.length}</strong> matching orders</span><div><button type="button" disabled={pageIndex === 0} onClick={() => setPageIndex((page) => Math.max(0, page - 1))}>← Previous</button><button type="button" disabled={pageIndex >= pageCount - 1} onClick={() => setPageIndex((page) => Math.min(pageCount - 1, page + 1))}>Next →</button></div></div>
        </section>
      </>}
      <footer className="page-footer"><span>© 2026 Northstar Inc.</span><span><Link href="/help">Help</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></span><span className="footer-status"><i/> All systems operational</span></footer>
    </div>
  </main>

  {orderModalOpen && <div className="order-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !orderSaving) setOrderModalOpen(false); }}><section className="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title"><button className="order-modal-close" type="button" aria-label="Close form" disabled={orderSaving} onClick={() => setOrderModalOpen(false)}>×</button><span className="eyebrow">STORE ACTIVITY</span><h2 id="order-modal-title">Record an order</h2><p>Save a real order in this workspace to update revenue, charts and customer activity.</p>{error && <p className="dashboard-error" role="alert">{error}</p>}<form className="order-form" onSubmit={createOrder}><label>Customer name<input required minLength={2} maxLength={120} value={orderForm.customerName} onChange={(event) => setOrderForm((current) => ({ ...current, customerName: event.target.value }))}/></label><label>Customer email<input required type="email" maxLength={254} value={orderForm.customerEmail} onChange={(event) => setOrderForm((current) => ({ ...current, customerEmail: event.target.value }))}/></label><label>Product<input required maxLength={120} value={orderForm.productName} onChange={(event) => setOrderForm((current) => ({ ...current, productName: event.target.value }))}/></label><label>Amount (USD)<input required type="number" min="0" step="0.01" value={orderForm.amount} onChange={(event) => setOrderForm((current) => ({ ...current, amount: event.target.value }))}/></label><label>Status<select value={orderForm.status} onChange={(event) => setOrderForm((current) => ({ ...current, status: event.target.value }))}><option>Paid</option><option>Pending</option><option>Cancelled</option></select></label><div className="order-form-actions"><button className="button button-light" type="button" disabled={orderSaving} onClick={() => setOrderModalOpen(false)}>Cancel</button><button className="button button-primary" type="submit" disabled={orderSaving}>{orderSaving ? "Saving…" : "Save order"}</button></div></form></section></div>}
  </div>;
}
