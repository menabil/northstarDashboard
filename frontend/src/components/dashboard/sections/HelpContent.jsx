"use client";

import { useState } from "react";
import Link from "next/link";
import { LineIcon } from "../SectionPrimitives";
export function HelpContent({
  search,
  setSearch
}) {
  const [activeTopic, setActiveTopic] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const topics = [{
    id: "workspace",
    title: "Workspace & account",
    description: "Profile, preferences and getting started.",
    icon: "settings"
  }, {
    id: "products",
    title: "Products & inventory",
    description: "Manage your catalog and stock levels.",
    icon: "package"
  }, {
    id: "customers",
    title: "Customers",
    description: "Keep customer details organized.",
    icon: "users"
  }, {
    id: "reports",
    title: "Reports & exports",
    description: "Download data and understand report status.",
    icon: "file"
  }];
  const articles = [{
    title: "Set up your workspace",
    topic: "workspace",
    summary: "Add your account and store details before managing your catalog.",
    steps: ["Open Settings from the left navigation.", "Use Profile to update your name and email, or Store details to set your store name and website.", "Open Products to add the items you sell."],
    href: "/settings",
    action: "Open settings",
    popular: true
  }, {
    title: "Change the dashboard theme",
    topic: "workspace",
    summary: "Switch between the black and orange dark theme and the light theme.",
    steps: ["Use the theme switch in the top bar for a quick change.", "For the same options in Settings, open Appearance and choose the theme you want."],
    href: "/settings",
    action: "Open settings",
    popular: true
  }, {
    title: "Update your password",
    topic: "workspace",
    summary: "Change the password used to sign in to your Northstar account.",
    steps: ["Go to Settings and choose Security.", "Enter your current password, then enter and confirm a new password of at least 8 characters.", "Select Update password. If you cannot sign in, use the password recovery option on the login page."],
    href: "/settings",
    action: "Open settings"
  }, {
    title: "Add or edit a product",
    topic: "products",
    summary: "Maintain product details and pricing in your catalog.",
    steps: ["Open Products and select Add product.", "Enter the product name, SKU, category, price and stock, then save.", "To make a change later, use Edit on that product row. Each SKU must be unique."],
    href: "/products",
    action: "Open products",
    popular: true
  }, {
    title: "Read inventory status",
    topic: "products",
    summary: "Use the inventory report to find low-stock and unavailable items.",
    steps: ["Open Reports and choose Inventory snapshot.", "The export labels zero stock as Out of stock, 1–15 as Low stock, and more than 15 as In stock.", "Use the product catalog to update an item's quantity."],
    href: "/reports",
    action: "Open reports"
  }, {
    title: "Manage customer records",
    topic: "customers",
    summary: "Add, review and update the contact details saved for a customer.",
    steps: ["Open Customers and select Add customer.", "Enter the customer's name and email; phone, city and notes are optional.", "Use View or Edit on a row to review or update a saved record."],
    href: "/customers",
    action: "Open customers",
    popular: true
  }, {
    title: "Export a customer list",
    topic: "customers",
    summary: "Download the customer records currently shown in your directory.",
    steps: ["Open Customers and apply any search or segment filter you need.", "Select Export CSV to download the matching customer records."],
    href: "/customers",
    action: "Open customers"
  }, {
    title: "Download a store report",
    topic: "reports",
    summary: "Export the latest product, inventory or customer records as a CSV file.",
    steps: ["Open Reports and wait for the data sources to finish loading.", "Choose Download CSV on the report you need.", "The exported file reflects the records saved when you downloaded it."],
    href: "/reports",
    action: "Open reports",
    popular: true
  }, {
    title: "Why sales reports are unavailable",
    topic: "reports",
    summary: "Sales totals need saved order records to calculate accurate results.",
    steps: ["Product and customer exports are available from their connected records.", "Sales, refunds and date-based revenue reports stay unavailable until an order data source is connected.", "The overview contains sample figures; use connected report data for exports."],
    href: "/reports",
    action: "View report status"
  }];
  const query = search.trim().toLowerCase();
  const matching = articles.filter(article => {
    const topic = topics.find(item => item.id === article.topic);
    const matchesTopic = activeTopic === "all" || article.topic === activeTopic;
    const searchableText = `${article.title} ${article.summary} ${topic?.title || ""} ${article.steps.join(" ")}`.toLowerCase();
    return matchesTopic && (!query || searchableText.includes(query));
  });
  const visibleArticles = query || activeTopic !== "all" || showAll ? matching : matching.filter(article => article.popular);
  const selectedTopic = topics.find(topic => topic.id === activeTopic);
  const sectionTitle = query ? "Search results" : selectedTopic ? selectedTopic.title : showAll ? "All guides" : "Popular guides";
  function clearFilters() {
    setSearch("");
    setActiveTopic("all");
    setShowAll(false);
  }
  return <div className="help-center">
    <section className="panel help-hero" aria-labelledby="help-title">
      <div className="help-hero-copy"><span className="help-kicker"><i /> NORTHSTAR HELP CENTER</span><h2 id="help-title">What can we help you with?</h2><p>Search clear, step-by-step guides for your workspace.</p></div>
      <label className="help-search"><LineIcon kind="search" /><input type="search" value={search} onChange={event => {
          setSearch(event.target.value);
          setShowAll(true);
        }} placeholder="Search products, customers, settings…" aria-label="Search help guides" />{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear help search">×</button>}</label>
      <span className="help-hero-count">{query ? `${matching.length} matching ${matching.length === 1 ? "guide" : "guides"}` : activeTopic !== "all" ? `${matching.length} guides in this topic` : `${articles.length} practical guides`}</span>
    </section>
    <section className="help-topics-section" aria-labelledby="help-topics-title"><div className="help-section-heading"><div><span className="help-kicker">BROWSE THE BASICS</span><h2 id="help-topics-title">Find help by topic</h2><p>Choose a section to see its related guides.</p></div><button type="button" className={`help-all-topics ${activeTopic === "all" && !showAll ? "active" : ""}`} onClick={() => {
          setActiveTopic("all");
          setShowAll(true);
        }}>All guides <span>{articles.length}</span></button></div>
      <div className="help-topic-grid">{topics.map(topic => {
          const count = articles.filter(article => article.topic === topic.id).length;
          return <button type="button" className={`panel help-topic ${activeTopic === topic.id ? "selected" : ""}`} key={topic.id} aria-pressed={activeTopic === topic.id} onClick={() => {
            setActiveTopic(topic.id);
            setShowAll(true);
          }}><span className="help-topic-icon"><LineIcon kind={topic.icon} /></span><span className="help-topic-copy"><strong>{topic.title}</strong><small>{topic.description}</small></span><span className="help-topic-count">{count} {count === 1 ? "guide" : "guides"}</span><span className="help-topic-arrow" aria-hidden="true">↗</span></button>;
        })}</div>
    </section>
    <section className="panel help-guides" aria-labelledby="help-guides-title"><div className="help-guides-heading"><div><span className="help-kicker">{query ? "YOUR SEARCH" : selectedTopic ? "TOPIC GUIDES" : "QUICK ANSWERS"}</span><h2 id="help-guides-title">{sectionTitle}</h2><p>{query ? `${matching.length} ${matching.length === 1 ? "guide" : "guides"} match your search.` : selectedTopic ? selectedTopic.description : showAll ? `${articles.length} guides for common workspace tasks.` : "Start with these common tasks, or open all guides."}</p></div>{(query || activeTopic !== "all" || showAll) && <button type="button" className="help-clear-filters" onClick={clearFilters}>Clear filters <span aria-hidden="true">×</span></button>}{!query && activeTopic === "all" && !showAll && <button type="button" className="help-show-all" onClick={() => setShowAll(true)}>View all guides <span aria-hidden="true">→</span></button>}</div>
      {visibleArticles.length ? <div className="help-article-list">{visibleArticles.map(article => {
          const topic = topics.find(item => item.id === article.topic);
          return <details className="help-article" key={article.title}><summary><span className="help-article-icon"><LineIcon kind={topic?.icon || "book"} /></span><span className="help-article-heading"><strong>{article.title}</strong><small>{topic?.title}</small></span><span className="help-article-chevron" aria-hidden="true">+</span></summary><div className="help-article-content"><p>{article.summary}</p><ol>{article.steps.map(step => <li key={step}>{step}</li>)}</ol><Link href={article.href} className="help-article-link">{article.action}<span aria-hidden="true">↗</span></Link></div></details>;
        })}</div> : <div className="help-empty"><span><LineIcon kind="search" /></span><h3>No guides found</h3><p>Try a shorter search or clear the selected topic to see all guides.</p><button type="button" className="button button-light" onClick={clearFilters}>Clear search and filters</button></div>}
    </section>
    <section className="panel help-contact"><span className="help-contact-icon"><LineIcon kind="settings" /></span><div><h3>Need to change a workspace setting?</h3><p>Manage your profile, store details, security and appearance from one place.</p></div><Link href="/settings" className="button button-light">Open settings <span aria-hidden="true">↗</span></Link></section>
  </div>;
}
