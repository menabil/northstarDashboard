"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import { LineIcon } from "../SectionPrimitives";
export function ReportsContent() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState({
    products: false,
    customers: false
  });
  const [sourceErrors, setSourceErrors] = useState({
    products: null,
    customers: null
  });
  const [refreshVersion, setRefreshVersion] = useState(0);
  useEffect(() => {
    let active = true;
    const readCollection = async (path, key) => {
      const response = await fetch(`${API_BASE_URL}/${path}`, {
        credentials: "include"
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(response.status === 401 ? `Sign in to access ${path}.` : body.message || `${path} could not be loaded.`);
        error.status = response.status;
        throw error;
      }
      return Array.isArray(body[key]) ? body[key] : [];
    };
    Promise.allSettled([readCollection("products", "products"), readCollection("customers", "customers")]).then(([productResult, customerResult]) => {
      if (!active) return;
      const productsReady = productResult.status === "fulfilled";
      const customersReady = customerResult.status === "fulfilled";
      setAvailability({
        products: productsReady,
        customers: customersReady
      });
      setProducts(productsReady ? productResult.value : []);
      setCustomers(customersReady ? customerResult.value : []);
      setSourceErrors({
        products: productsReady ? null : {
          message: productResult.reason?.message || "Could not load product records.",
          requiresSignIn: productResult.reason?.status === 401
        },
        customers: customersReady ? null : {
          message: customerResult.reason?.message || "Could not load customer records.",
          requiresSignIn: customerResult.reason?.status === 401
        }
      });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refreshVersion]);
  const lowStock = products.filter(product => Number(product.stock) > 0 && Number(product.stock) <= 15);
  const outOfStock = products.filter(product => Number(product.stock) === 0);
  const money = value => Number(value || 0).toFixed(2);
  function downloadCsv(filename, rows) {
    const csv = rows.map(row => row.map(value => {
      const text = String(value ?? "");
      const safeText = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
      return `"${safeText.replaceAll('"', '""')}"`;
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8"
    }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const productRows = [["Name", "SKU", "Category", "Price", "Stock", "Status"], ...products.map(item => [item.name, item.sku, item.category, money(item.price), item.stock, item.status])];
  const inventoryRows = [["Name", "SKU", "Category", "Stock", "Inventory status"], ...products.map(item => [item.name, item.sku, item.category, item.stock, Number(item.stock) === 0 ? "Out of stock" : Number(item.stock) <= 15 ? "Low stock" : "In stock"])];
  const customerRows = [["Name", "Email", "Phone", "City", "Orders", "Total spent"], ...customers.map(item => [item.name, item.email, item.phone, item.city, item.orders, money(item.totalSpent)])];
  const reports = [{
    title: "Product catalog",
    detail: "A complete list of product names, SKUs, categories, prices and status.",
    count: products.length,
    icon: "package",
    type: "PRODUCTS",
    ready: availability.products,
    error: sourceErrors.products,
    rows: productRows,
    file: "northstar-product-catalog.csv"
  }, {
    title: "Inventory snapshot",
    detail: "Current stock levels with a clear low-stock and out-of-stock breakdown.",
    count: products.length,
    icon: "inventory",
    type: "INVENTORY",
    ready: availability.products,
    error: sourceErrors.products,
    rows: inventoryRows,
    file: "northstar-inventory.csv"
  }, {
    title: "Customer directory",
    detail: "Customer contact details, order counts and recorded purchase totals.",
    count: customers.length,
    icon: "users",
    type: "CUSTOMERS",
    ready: availability.customers,
    error: sourceErrors.customers,
    rows: customerRows,
    file: "northstar-customer-directory.csv"
  }];
  const connectedSources = Number(availability.products) + Number(availability.customers);
  const needsSignIn = Boolean(sourceErrors.products?.requiresSignIn || sourceErrors.customers?.requiresSignIn);
  const hasSourceError = Boolean(sourceErrors.products || sourceErrors.customers);
  function refreshReports() {
    setLoading(true);
    setSourceErrors({
      products: null,
      customers: null
    });
    setRefreshVersion(version => version + 1);
  }
  return <>
    <section className="report-intro panel section-panel" aria-labelledby="reports-intro-title"><span className="report-intro-mark"><LineIcon kind="chart" /></span><div className="report-intro-copy"><span className="report-kicker">REPORT CENTER</span><h2 id="reports-intro-title">Your store data, in clear reports.</h2><p>Export accurate snapshots of your saved products, inventory and customers.</p></div><div className={`report-connection ${loading ? "loading" : connectedSources ? "online" : "offline"}`} aria-live="polite"><i />{loading ? refreshVersion ? "Refreshing sources…" : "Loading sources…" : needsSignIn ? "Sign-in required" : `${connectedSources} of 2 sources connected`}</div><button className="report-refresh" type="button" onClick={refreshReports} disabled={loading}><LineIcon kind="refresh" /><span>{loading ? refreshVersion ? "Refreshing" : "Loading" : "Refresh data"}</span></button></section>
    {hasSourceError && <div className={`reports-error ${needsSignIn ? "needs-sign-in" : ""}`} role="alert"><div><strong>{needsSignIn ? "Sign in to view your store reports." : "Some report data could not be loaded."}</strong><span>{needsSignIn ? "Sign in to access your private store records, then refresh this page." : "Check the affected data source and try refreshing the reports."}</span></div>{needsSignIn && <Link className="report-signin-link" href="/login">Sign in <span aria-hidden="true">↗</span></Link>}</div>}
    <div className="report-summary" aria-label="Report data summary"><div><span className="report-summary-icon"><LineIcon kind="package" /></span><span><small>PRODUCTS</small><strong>{loading ? "—" : availability.products ? products.length : "—"}</strong></span></div><div><span className="report-summary-icon"><LineIcon kind="inventory" /></span><span><small>LOW STOCK</small><strong>{loading ? "—" : availability.products ? lowStock.length : "—"}</strong></span></div><div><span className="report-summary-icon"><LineIcon kind="users" /></span><span><small>CUSTOMERS</small><strong>{loading ? "—" : availability.customers ? customers.length : "—"}</strong></span></div><div><span className="report-summary-icon"><LineIcon kind="inventory" /></span><span><small>OUT OF STOCK</small><strong>{loading ? "—" : availability.products ? outOfStock.length : "—"}</strong></span></div></div>
    <div className="section-panel-heading reports-heading"><div><span className="report-kicker">READY TO EXPORT</span><h2>Available reports</h2><p>Each file contains the latest records currently saved in your store.</p></div><span className="report-source-note"><LineIcon kind="download" /> CSV files</span></div>
    <div className="report-grid">{reports.map(report => <article className="panel report-card" key={report.title}><div className="report-card-top"><span className="report-card-icon"><LineIcon kind={report.icon} /></span><span className={`report-source-status ${report.ready ? "ready" : "waiting"} ${report.error?.requiresSignIn ? "requires-sign-in" : ""}`}>{loading ? "Checking source" : report.ready ? "Source connected" : report.error?.requiresSignIn ? "Sign-in required" : "Source unavailable"}</span></div><div className="report-card-copy"><span className="report-card-type">{report.type}</span><h3>{report.title}</h3><p>{report.detail}</p></div><div className="report-meta"><span>{loading ? "Loading records…" : report.ready ? `${report.count} ${report.count === 1 ? "record" : "records"} available` : "Data could not be loaded"}</span></div>{report.ready ? <button className="report-download" type="button" disabled={loading || !report.count} onClick={() => downloadCsv(report.file, report.rows)}><span>{report.count ? "Download CSV" : "No records to export"}</span><LineIcon kind="download" /></button> : <span className="report-unavailable-copy">{loading ? "Checking your saved data…" : report.error?.requiresSignIn ? "Sign in to access this report." : "Refresh data to try this report again."}</span>}</article>)}</div>
    <article className="panel section-panel report-availability-panel"><div className="section-panel-heading"><div><span className="report-kicker">MORE REPORTS</span><h2>Sales and revenue</h2><p>Order data is needed before we can calculate sales performance.</p></div><span className="report-source-status waiting">Orders not connected</span></div><div className="report-availability-note"><span>i</span><p>There are no saved order records available in this workspace yet. Sales totals, refunds and date-based summaries will become available once order data is connected.</p></div></article>
  </>;
}
