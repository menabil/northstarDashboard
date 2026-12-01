"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "@/lib/api";
import { LineIcon } from "../SectionPrimitives";
export function CustomersContent({
  search,
  setSearch,
  notify
}) {
  const blankCustomer = {
    name: "",
    email: "",
    phone: "",
    city: "",
    notes: ""
  };
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [segment, setSegment] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(blankCustomer);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const modalRef = useRef(null);
  const modalCloseRef = useRef(null);
  const viewButtonRef = useRef(null);
  const pageSize = 10;
  const amountOf = customer => Number(customer.totalSpent) || 0;
  const formatMoney = amount => `$${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
  const initialsOf = name => name.split(/\s+/).map(part => part[0]).slice(0, 2).join("").toUpperCase();
  const toneOf = name => ["lavender", "peach", "mint", "sky", "rose"][Array.from(name).reduce((sum, character) => sum + character.charCodeAt(0), 0) % 5];
  const loadCustomers = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/customers`, {
        credentials: "include"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not load customers.");
      setCustomers(result.customers || []);
    } catch (loadError) {
      setError(loadError.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const request = window.setTimeout(loadCustomers, 0);
    return () => window.clearTimeout(request);
  }, [loadCustomers]);
  const repeatCount = customers.filter(customer => customer.orders >= 10).length;
  const highValueCount = customers.filter(customer => amountOf(customer) >= 1000).length;
  const averageSpent = customers.length ? customers.reduce((total, customer) => total + amountOf(customer), 0) / customers.length : 0;
  const matched = customers.filter(customer => {
    const matchesSearch = `${customer.name} ${customer.email} ${customer.phone || ""} ${customer.city || ""}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesSegment = segment === "all" || (segment === "repeat" ? customer.orders >= 10 : amountOf(customer) >= 1000);
    return matchesSearch && matchesSegment;
  }).sort((a, b) => sortBy === "name" ? a.name.localeCompare(b.name) : sortBy === "spent" ? amountOf(b) - amountOf(a) : sortBy === "orders" ? b.orders - a.orders : new Date(b.createdAt) - new Date(a.createdAt));
  const pageCount = Math.max(1, Math.ceil(matched.length / pageSize));
  const visible = matched.slice(page * pageSize, (page + 1) * pageSize);
  const customerType = customer => customer.orders >= 10 ? "Repeat buyer" : "Regular";
  useEffect(() => {
    if (!selectedCustomer && !formOpen && !deleteTarget) return undefined;
    modalCloseRef.current?.focus();
    function handleDialogKeys(event) {
      if (event.key === "Escape") {
        setSelectedCustomer(null);
        setFormOpen(false);
        setDeleteTarget(null);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = modalRef.current?.querySelectorAll('button:not([disabled]), a[href], input, textarea');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleDialogKeys);
    return () => {
      document.removeEventListener("keydown", handleDialogKeys);
      viewButtonRef.current?.focus();
    };
  }, [selectedCustomer, formOpen, deleteTarget]);
  function openCreate() {
    setSelectedCustomer(null);
    setEditingCustomer(null);
    setForm({
      ...blankCustomer
    });
    setError("");
    setFormOpen(true);
  }
  function openEdit(customer) {
    setEditingCustomer(customer);
    setForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || "",
      city: customer.city || "",
      notes: customer.notes || ""
    });
    setSelectedCustomer(null);
    setError("");
    setFormOpen(true);
  }
  async function saveCustomer(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(editingCustomer ? `${API_BASE_URL}/customers/${editingCustomer.id}` : `${API_BASE_URL}/customers`, {
        method: editingCustomer ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save customer.");
      setCustomers(current => editingCustomer ? current.map(customer => customer.id === editingCustomer.id ? result.customer : customer) : [result.customer, ...current]);
      setFormOpen(false);
      setEditingCustomer(null);
      setForm({
        ...blankCustomer
      });
      setPage(0);
      notify(editingCustomer ? "Customer details updated." : "Customer added successfully.");
    } catch (saveError) {
      setError(saveError.message || "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function deleteCustomer() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/customers/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not delete customer.");
      setCustomers(current => current.filter(customer => customer.id !== deleteTarget.id));
      setDeleteTarget(null);
      setPage(current => Math.min(current, Math.max(0, Math.ceil((matched.length - 1) / pageSize) - 1)));
      notify("Customer deleted successfully.");
    } catch (deleteError) {
      setError(deleteError.message || "Could not connect to the server.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }
  function exportCustomers() {
    const rows = [["Name", "Email", "Phone", "City", "Orders", "Total spent", "Notes"], ...matched.map(customer => [customer.name, customer.email, customer.phone, customer.city, customer.orders, amountOf(customer), customer.notes])];
    const csv = rows.map(row => row.map(value => {
      const text = String(value ?? "");
      const safeText = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
      return `"${safeText.replaceAll('"', '""')}"`;
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], {
      type: "text/csv;charset=utf-8"
    }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "northstar-customers.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function chooseSegment(nextSegment) {
    setSegment(nextSegment);
    setPage(0);
  }
  const displayDate = date => date ? new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(date)) : "—";
  return <>
    <div className="stats-grid section-metrics customer-metrics">
      <article className="stat-card"><div className="stat-top"><span>All customers</span><span className="stat-icon orange">♙</span></div><div className="stat-value">{customers.length}</div><div className="stat-foot"><span>{loading ? "Loading records…" : "In your customer list"}</span></div></article>
      <article className="stat-card"><div className="stat-top"><span>Repeat buyers</span><span className="stat-icon orange">↻</span></div><div className="stat-value">{repeatCount}</div><div className="stat-foot"><span>10+ recorded orders</span></div></article>
      <article className="stat-card"><div className="stat-top"><span>High value</span><span className="stat-icon orange">✦</span></div><div className="stat-value">{highValueCount}</div><div className="stat-foot"><span>$1,000+ recorded spend</span></div></article>
      <article className="stat-card"><div className="stat-top"><span>Average spend</span><span className="stat-icon orange">$</span></div><div className="stat-value">{formatMoney(averageSpent)}</div><div className="stat-foot"><span>Per customer</span></div></article>
    </div>
    <article className="panel section-panel section-table-panel customers-panel">
      <div className="section-panel-heading section-list-heading customers-heading"><div className="customers-title-wrap"><span className="customers-title-icon"><LineIcon kind="users" /></span><div><div className="customers-title-line"><h2>Customer directory</h2><span className="count-pill">{matched.length} shown</span></div><p>Manage customer contact details and purchase history.</p></div></div><div className="customers-heading-actions"><button className="button button-light customers-export" type="button" onClick={exportCustomers} disabled={!matched.length}>Export CSV <span aria-hidden="true">↓</span></button><button className="button button-primary customers-add" type="button" onClick={openCreate}>＋ Add customer</button></div></div>
      <div className="customers-toolbar"><label className="section-search"><LineIcon kind="search" /><input value={search} onChange={event => {
            setSearch(event.target.value);
            setPage(0);
          }} placeholder="Search name, email, phone or city" aria-label="Search customers" /></label><label className="customer-sort-label"><span>Sort by</span><select className="customer-sort" value={sortBy} onChange={event => setSortBy(event.target.value)}><option value="recent">Recently added</option><option value="name">Name A–Z</option><option value="spent">Highest spend</option><option value="orders">Most orders</option></select></label>{(search || segment !== "all") && <button className="customer-clear-filters" type="button" onClick={() => {
          setSearch("");
          chooseSegment("all");
        }}>Clear filters <span aria-hidden="true">×</span></button>}</div>
      <div className="customer-segments" role="group" aria-label="Filter customer segment"><button className={`segment-chip ${segment === "all" ? "selected" : ""}`} type="button" aria-pressed={segment === "all"} onClick={() => chooseSegment("all")}>All customers <span>{customers.length}</span></button><button className={`segment-chip ${segment === "repeat" ? "selected" : ""}`} type="button" aria-pressed={segment === "repeat"} onClick={() => chooseSegment("repeat")}>Repeat buyers <span>{repeatCount}</span></button><button className={`segment-chip ${segment === "high" ? "selected" : ""}`} type="button" aria-pressed={segment === "high"} onClick={() => chooseSegment("high")}>High value <span>{highValueCount}</span></button></div>
      {error && <p className="customers-error" role="alert">{error}</p>}
      {loading ? <div className="section-empty">Loading customer records…</div> : <div className="table-wrap customer-table-wrap"><table className="section-table customer-table"><thead><tr><th>CUSTOMER</th><th>ORDERS</th><th>TOTAL SPENT</th><th>SEGMENT</th><th>ADDED</th><th>ACTIONS</th></tr></thead><tbody>{visible.map(customer => <tr key={customer.id}><td><div className="customer"><span className={`customer-avatar ${toneOf(customer.name)}`}>{initialsOf(customer.name)}</span><span><strong>{customer.name}</strong><small>{customer.email}</small></span></div></td><td><span className="customer-order-count">{customer.orders}</span></td><td className="amount-cell">{formatMoney(amountOf(customer))}</td><td><span className={`customer-segment-badge ${customer.orders >= 10 ? "repeat" : "regular"}`}>{customerType(customer)}</span></td><td>{displayDate(customer.createdAt)}</td><td><div className="customer-row-actions"><button className="customer-view-button" type="button" onClick={event => {
                    viewButtonRef.current = event.currentTarget;
                    setSelectedCustomer(customer);
                  }}>View</button><button type="button" onClick={() => openEdit(customer)} aria-label={`Edit ${customer.name}`}>Edit</button><button type="button" onClick={() => setDeleteTarget(customer)} aria-label={`Delete ${customer.name}`}>Delete</button></div></td></tr>)}</tbody></table></div>}
      {!loading && !visible.length && <div className="customers-empty"><span className="customers-empty-icon"><LineIcon kind="users" /></span><h3>{customers.length ? "No customers found" : "Your customer list is empty"}</h3><p>{customers.length ? "Try another search or choose a different segment." : "Add your first customer to keep their contact details in one place."}</p>{!customers.length && <button type="button" className="button button-primary" onClick={openCreate}>＋ Add first customer</button>}</div>}
      {!loading && <div className="table-footer"><span>Showing <strong>{matched.length ? page * pageSize + 1 : 0}–{Math.min((page + 1) * pageSize, matched.length)}</strong> of <strong>{matched.length}</strong> customers</span><div><button type="button" disabled={page === 0} onClick={() => setPage(current => Math.max(0, current - 1))}>← Previous</button><button type="button" disabled={page >= pageCount - 1} onClick={() => setPage(current => Math.min(pageCount - 1, current + 1))}>Next →</button></div></div>}
    </article>
    {selectedCustomer && <div className="customer-modal-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget) setSelectedCustomer(null);
    }}><section className="panel customer-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="customer-modal-title"><button className="customer-modal-close" ref={modalCloseRef} type="button" aria-label="Close customer details" onClick={() => setSelectedCustomer(null)}>×</button><span className={`customer-modal-avatar customer-avatar ${toneOf(selectedCustomer.name)}`}>{initialsOf(selectedCustomer.name)}</span><h2 id="customer-modal-title">{selectedCustomer.name}</h2><a className="customer-modal-email" href={`mailto:${selectedCustomer.email}`}>{selectedCustomer.email}</a><div className="customer-detail-grid"><div><span>Total orders</span><strong>{selectedCustomer.orders}</strong></div><div><span>Total spent</span><strong>{formatMoney(amountOf(selectedCustomer))}</strong></div><div><span>Phone</span><strong>{selectedCustomer.phone || "Not added"}</strong></div><div><span>City</span><strong>{selectedCustomer.city || "Not added"}</strong></div><div><span>Customer type</span><strong>{customerType(selectedCustomer)}</strong></div><div><span>Added</span><strong>{displayDate(selectedCustomer.createdAt)}</strong></div></div>{selectedCustomer.notes && <p className="customer-notes">{selectedCustomer.notes}</p>}<div className="customer-modal-actions"><button className="button button-light" type="button" onClick={() => openEdit(selectedCustomer)}>Edit details</button><a className="button button-primary customer-email-button" href={`mailto:${selectedCustomer.email}`}>Email customer</a></div></section></div>}
    {formOpen && <div className="customer-modal-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget && !saving) setFormOpen(false);
    }}><section className="panel customer-modal customer-form-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="customer-form-title"><button className="customer-modal-close" ref={modalCloseRef} type="button" aria-label="Close customer form" onClick={() => setFormOpen(false)}>×</button><span className="eyebrow">CUSTOMER MANAGEMENT</span><h2 id="customer-form-title">{editingCustomer ? "Edit customer" : "Add customer"}</h2><p className="customer-form-intro">Keep customer contact details up to date.</p>{error && <p className="customers-error" role="alert">{error}</p>}<form className="customer-form" onSubmit={saveCustomer}><label>Full name<input required minLength={2} maxLength={120} value={form.name} onChange={event => setForm(current => ({
              ...current,
              name: event.target.value
            }))} /></label><label>Email address<input required type="email" maxLength={254} value={form.email} onChange={event => setForm(current => ({
              ...current,
              email: event.target.value
            }))} /></label><div className="customer-form-grid"><label>Phone <span>Optional</span><input maxLength={40} value={form.phone} onChange={event => setForm(current => ({
                ...current,
                phone: event.target.value
              }))} /></label><label>City <span>Optional</span><input maxLength={100} value={form.city} onChange={event => setForm(current => ({
                ...current,
                city: event.target.value
              }))} /></label></div><label>Notes <span>Optional</span><textarea rows={3} maxLength={1000} value={form.notes} onChange={event => setForm(current => ({
              ...current,
              notes: event.target.value
            }))} /></label><div className="customer-form-actions"><button className="button button-light" type="button" disabled={saving} onClick={() => setFormOpen(false)}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editingCustomer ? "Save changes" : "Add customer"}</button></div></form></section></div>}
    {deleteTarget && <div className="customer-modal-backdrop"><section className="panel customer-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="customer-delete-title"><span className="delete-product-mark">!</span><h2 id="customer-delete-title">Delete {deleteTarget.name}?</h2><p>This removes the customer from your list. This action cannot be undone.</p>{error && <p className="customers-error" role="alert">{error}</p>}<div className="customer-form-actions"><button className="button button-light" type="button" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</button><button className="button product-delete-button" type="button" disabled={deleting} onClick={deleteCustomer}>{deleting ? "Deleting…" : "Delete customer"}</button></div></section></div>}
  </>;
}
