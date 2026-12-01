"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";
import { Metric } from "../SectionPrimitives";
export function AnalyticsContent() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/dashboard?days=180`, {
      credentials: "include",
      cache: "no-store"
    }).then(async response => {
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) {
        router.replace(`/login?redirectTo=${encodeURIComponent("/analytics")}`);
        throw new Error("Your session has expired. Sign in again to continue.");
      }
      if (!response.ok) throw new Error(result.message || "Could not load analytics.");
      if (active) {
        setData(result);
        setError("");
      }
    }).catch(loadError => {
      if (active) setError(loadError.message || "Could not connect to the server.");
    });
    return () => {
      active = false;
    };
  }, [reload, router]);
  const stats = data?.stats;
  const inventory = data?.inventory;
  const series = data?.revenueSeries || [];
  const maxRevenue = Math.max(...series.map(item => item.value), 1);
  const formatCurrency = value => new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
  const change = value => value === null ? "New" : `${value > 0 ? "+" : ""}${Number(value || 0).toFixed(1)}%`;
  return <>
    {error && <p className="dashboard-error" role="alert">{error} <button type="button" className="report-open" onClick={() => {
        setError("");
        setReload(version => version + 1);
      }}>Try again ↗</button></p>}
    <div className="stats-grid section-metrics"><Metric label="Total revenue" value={stats ? formatCurrency(stats.revenue) : "—"} change={stats ? change(stats.revenueChange) : "Loading"} icon="$" /><Metric label="Orders" value={stats ? Number(stats.orders).toLocaleString("en-US") : "—"} change={stats ? change(stats.ordersChange) : "Loading"} icon="▤" /><Metric label="New customers" value={stats ? Number(stats.newCustomers).toLocaleString("en-US") : "—"} change={stats ? change(stats.customersChange) : "Loading"} icon="♙" /><Metric label="Avg. order value" value={stats ? formatCurrency(stats.averageOrderValue) : "—"} change={stats ? change(stats.averageOrderValueChange) : "Loading"} icon="↗" /></div>
    <div className="section-grid analytics-grid"><article className="panel section-panel"><div className="section-panel-heading"><div><h2>Revenue performance</h2><p>Paid orders across the last six months</p></div><span className="section-pill">Last 6 months</span></div><div className="analytics-total">{stats ? formatCurrency(stats.revenue) : "—"} <span>{stats ? change(stats.revenueChange) : ""}</span></div><div className="analytics-chart"><div className="analytics-gridlines"><i /><i /><i /><i /></div><div className="analytics-bars">{series.map((item, index) => <div key={`${item.label}-${index}`} title={`${item.label}: ${formatCurrency(item.value)}`}><i style={{
                height: `${item.value ? Math.max(item.value / maxRevenue * 100, 3) : 0}%`
              }} /><span>{item.label}</span></div>)}</div>{data && !series.some(item => item.value > 0) && <div className="analytics-empty">No paid orders have been recorded in this period.</div>}</div></article>
      <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Product inventory</h2><p>Saved products by current status</p></div></div><div className="channel-list section-channel-list"><div><span className="channel-name"><i className="channel-dot violet-dot" />Active</span><strong>{inventory ? inventory.active.toLocaleString("en-US") : "—"}</strong></div><div><span className="channel-name"><i className="channel-dot blue-dot" />Draft</span><strong>{inventory ? inventory.drafts.toLocaleString("en-US") : "—"}</strong></div><div><span className="channel-name"><i className="channel-dot orange-dot" />Out of stock</span><strong>{inventory ? inventory.outOfStock.toLocaleString("en-US") : "—"}</strong></div></div><div className="analytics-note"><span>✦</span><p><strong>{inventory ? `${inventory.total.toLocaleString("en-US")} products saved` : "Loading catalog…"}</strong><br />{inventory ? inventory.outOfStock ? `${inventory.outOfStock} product${inventory.outOfStock === 1 ? " is" : "s are"} out of stock.` : "No products are currently out of stock." : ""}</p></div></article></div>
    <article className="panel section-panel"><div className="section-panel-heading"><div><h2>Key metrics</h2><p>Summary based on your saved workspace data</p></div></div><div className="insight-grid"><div><span>Average order value</span><strong>{stats ? formatCurrency(stats.averageOrderValue) : "—"}</strong><small>Paid orders only</small></div><div><span>Customers added</span><strong>{stats ? Number(stats.newCustomers).toLocaleString("en-US") : "—"}</strong><small>In the last six months</small></div><div><span>Products in catalog</span><strong>{inventory ? Number(inventory.total || 0).toLocaleString("en-US") : "—"}</strong><small>Current inventory</small></div></div></article>
  </>;
}
