"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";
import { LineIcon, Metric } from "../SectionPrimitives";
export function ProductsContent({
  search,
  setSearch,
  notify,
  onProductsLoaded
}) {
  const blankProduct = {
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "Active",
    description: ""
  };
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [stockFilter, setStockFilter] = useState("All stock");
  const [statusFilter, setStatusFilter] = useState("All status");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [form, setForm] = useState(blankProduct);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const pageSize = 8;
  const loadProducts = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        credentials: "include"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not load products.");
      const loaded = result.products || [];
      setItems(loaded);
      if (typeof onProductsLoaded === "function") onProductsLoaded(loaded.length);
    } catch (loadError) {
      setError(loadError.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, [onProductsLoaded]);
  useEffect(() => {
    const request = window.setTimeout(loadProducts, 0);
    return () => window.clearTimeout(request);
  }, [loadProducts]);
  const lowStockCount = items.filter(item => item.stock > 0 && item.stock <= 15).length;
  const outOfStockCount = items.filter(item => item.stock === 0).length;
  const categories = [...new Set(items.map(item => item.category))].sort((a, b) => a.localeCompare(b));
  const filtered = items.filter(item => {
    const matchesSearch = `${item.name} ${item.sku} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = categoryFilter === "All categories" || item.category === categoryFilter;
    const matchesStock = stockFilter === "All stock" || (stockFilter === "Low stock" ? item.stock > 0 && item.stock <= 15 : stockFilter === "Out of stock" ? item.stock === 0 : item.stock > 15);
    const matchesStatus = statusFilter === "All status" || item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStock && matchesStatus;
  }).sort((a, b) => sortBy === "name" ? a.name.localeCompare(b.name) : sortBy === "price" ? a.price - b.price : sortBy === "stock" ? a.stock - b.stock : new Date(b.updatedAt) - new Date(a.updatedAt));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice(page * pageSize, (page + 1) * pageSize);
  function openCreate() {
    setEditing(null);
    setForm({
      ...blankProduct
    });
    setError("");
    setIsProductModalOpen(true);
  }
  function openEdit(product) {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      status: product.status,
      description: product.description || ""
    });
    setError("");
    setIsProductModalOpen(true);
  }
  async function saveProduct(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    };
    try {
      const response = await fetch(editing ? `${API_BASE_URL}/products/${editing.id}` : `${API_BASE_URL}/products`, {
        method: editing ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save product.");
      const nextItems = editing ? items.map(item => item.id === editing.id ? result.product : item) : [result.product, ...items];
      setItems(nextItems);
      if (typeof onProductsLoaded === "function") onProductsLoaded(nextItems.length);
      setEditing(null);
      setForm({
        ...blankProduct
      });
      setIsProductModalOpen(false);
      setPage(0);
      notify(editing ? "Product updated successfully." : "Product added to your catalog.");
    } catch (saveError) {
      setError(saveError.message || "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function deleteProduct() {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_BASE_URL}/products/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not delete product.");
      const nextItems = items.filter(item => item.id !== deleteTarget.id);
      setItems(nextItems);
      if (typeof onProductsLoaded === "function") onProductsLoaded(nextItems.length);
      setDeleteTarget(null);
      setPage(current => Math.min(current, Math.max(0, Math.ceil((filtered.length - 1) / pageSize) - 1)));
      notify("Product deleted from your catalog.");
    } catch (deleteError) {
      setError(deleteError.message || "Could not connect to the server.");
      setDeleteTarget(null);
    }
  }
  function exportProducts() {
    const rows = [["Name", "SKU", "Category", "Price", "Stock", "Status"], ...filtered.map(item => [item.name, item.sku, item.category, item.price, item.stock, item.status])];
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
    link.download = "northstar-products.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const productState = stock => stock === 0 ? ["Out of stock", "cancelled"] : stock <= 15 ? ["Low stock", "pending"] : ["In stock", "paid"];
  return <>
    <div className="stats-grid section-metrics product-metrics"><Metric label="Total products" value={items.length} caption="in catalog" icon="▱" /><Metric label="Active products" value={items.filter(item => item.status === "Active").length} caption="published" icon="✓" /><Metric label="Low stock" value={lowStockCount} caption="needs attention" icon="!" /><Metric label="Out of stock" value={outOfStockCount} caption="restock needed" icon="×" /></div>
    <article className="panel section-panel section-table-panel products-panel"><div className="section-panel-heading section-list-heading products-heading"><div className="products-title-wrap"><span className="products-title-icon" aria-hidden="true"><LineIcon kind="package" /></span><div><div className="products-title-line"><h2>All products</h2><span className="count-pill">{items.length} total</span></div><p>Manage products, prices and inventory in one place.</p></div></div><div className="products-actions"><button className="button button-light" type="button" onClick={exportProducts} disabled={!filtered.length}>Export CSV <span aria-hidden="true">↓</span></button><button className="button button-primary" type="button" onClick={openCreate}>＋ Add product</button></div></div>
      <div className="products-toolbar"><label className="section-search"><LineIcon kind="search" /><input value={search} onChange={event => {
            setSearch(event.target.value);
            setPage(0);
          }} placeholder="Search name, SKU or category" aria-label="Search products" /></label><label className="products-filter-label"><span>Category</span><select className="products-filter" value={categoryFilter} onChange={event => {
            setCategoryFilter(event.target.value);
            setPage(0);
          }}><option>All categories</option>{categories.map(category => <option key={category}>{category}</option>)}</select></label><label className="products-filter-label"><span>Inventory</span><select className="products-filter" value={stockFilter} onChange={event => {
            setStockFilter(event.target.value);
            setPage(0);
          }}><option>All stock</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select></label><label className="products-filter-label"><span>Status</span><select className="products-filter" value={statusFilter} onChange={event => {
            setStatusFilter(event.target.value);
            setPage(0);
          }}><option>All status</option><option>Active</option><option>Draft</option></select></label><label className="products-filter-label products-sort"><span>Sort by</span><select className="products-filter" value={sortBy} onChange={event => setSortBy(event.target.value)}><option value="recent">Recently updated</option><option value="name">Name</option><option value="price">Price: low to high</option><option value="stock">Stock: low to high</option></select></label></div>
      {error && <p className="products-error" role="alert">{error}</p>}
      {loading ? <div className="section-empty products-loading">Loading your product catalog…</div> : <><div className="table-wrap products-table-wrap"><table className="section-table products-table"><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>INVENTORY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{pageItems.map(product => {
                const [stockLabel, stockTone] = productState(product.stock);
                return <tr key={product.id}><td><div className="section-product"><span className="product-mark orange">{product.name.split(/\s+/).map(word => word[0]).slice(0, 2).join("").toUpperCase()}</span><span className="product-name-cell"><strong>{product.name}</strong><small>{product.description || "Product in your catalog"}</small></span></div></td><td className="product-sku">{product.sku}</td><td>{product.category}</td><td className="amount-cell">${Number(product.price).toFixed(2)}</td><td><span className="product-stock-count">{product.stock} <small>units</small></span><small className={`product-stock-state ${stockTone}`}>{stockLabel}</small></td><td><span className={`status ${product.status === "Active" ? "paid" : "pending"}`}><i />{product.status}</span></td><td><div className="product-row-actions"><button type="button" onClick={() => openEdit(product)} aria-label={`Edit ${product.name}`}>Edit</button><button type="button" onClick={() => setDeleteTarget(product)} aria-label={`Delete ${product.name}`}>Delete</button></div></td></tr>;
              })}</tbody></table></div>{!pageItems.length && <div className="section-empty">{items.length ? "No products match these filters." : "Your catalog is empty. Add your first product to get started."}</div>}</>}
      <div className="table-footer"><span>Showing <strong>{filtered.length ? page * pageSize + 1 : 0}–{Math.min((page + 1) * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> products</span><div><button type="button" disabled={page === 0} onClick={() => setPage(current => Math.max(0, current - 1))}>← Previous</button><button type="button" disabled={page >= pageCount - 1} onClick={() => setPage(current => Math.min(pageCount - 1, current + 1))}>Next →</button></div></div>
    </article>
    {isProductModalOpen && <div className="product-modal-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget) {
        setEditing(null);
        setForm({
          ...blankProduct
        });
        setError("");
        setIsProductModalOpen(false);
      }
    }}><section className="panel product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><div className="product-modal-heading"><div><span className="eyebrow">CATALOG MANAGEMENT</span><h2 id="product-modal-title">{editing ? "Edit product" : "Add a product"}</h2><p>Enter the product details and inventory count.</p></div><button type="button" className="product-modal-close" aria-label="Close dialog" onClick={() => {
            setEditing(null);
            setForm({
              ...blankProduct
            });
            setError("");
            setIsProductModalOpen(false);
          }}>×</button></div>{error && <p className="products-error" role="alert">{error}</p>}<form className="product-form" onSubmit={saveProduct}><label>Product name<input required maxLength={120} autoFocus value={form.name} onChange={event => setForm(current => ({
              ...current,
              name: event.target.value
            }))} placeholder="e.g. Wireless Headphones" /></label><div className="product-form-grid"><label>SKU<input required maxLength={40} value={form.sku} onChange={event => setForm(current => ({
                ...current,
                sku: event.target.value.toUpperCase()
              }))} placeholder="e.g. WH-2048" /></label><label>Category<input required maxLength={80} value={form.category} onChange={event => setForm(current => ({
                ...current,
                category: event.target.value
              }))} placeholder="e.g. Electronics" /></label><label>Price (USD)<input required type="number" min="0" step="0.01" value={form.price} onChange={event => setForm(current => ({
                ...current,
                price: event.target.value
              }))} placeholder="0.00" /></label><label>Stock quantity<input required type="number" min="0" step="1" value={form.stock} onChange={event => setForm(current => ({
                ...current,
                stock: event.target.value
              }))} placeholder="0" /></label><label>Status<select value={form.status} onChange={event => setForm(current => ({
                ...current,
                status: event.target.value
              }))}><option>Active</option><option>Draft</option></select></label></div><label>Description <span className="optional-label">Optional</span><textarea maxLength={1000} rows={3} value={form.description} onChange={event => setForm(current => ({
              ...current,
              description: event.target.value
            }))} placeholder="Add a short description" /></label><div className="product-form-footer"><button className="button button-light" type="button" onClick={() => {
              setEditing(null);
              setForm({
                ...blankProduct
              });
              setError("");
              setIsProductModalOpen(false);
            }}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add product"}</button></div></form></section></div>}
    {deleteTarget && <div className="product-modal-backdrop"><section className="panel product-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-product-title"><span className="delete-product-mark">!</span><h2 id="delete-product-title">Delete {deleteTarget.name}?</h2><p>This product will be removed from your catalog. This action cannot be undone.</p>{error && <p className="products-error" role="alert">{error}</p>}<div className="product-form-footer"><button className="button button-light" type="button" onClick={() => setDeleteTarget(null)}>Cancel</button><button className="button product-delete-button" type="button" onClick={deleteProduct}>Delete product</button></div></section></div>}
  </>;
}
