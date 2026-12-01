/**
 * Global site configuration and metadata constants
 */
export const siteConfig = {
  name: "Northstar",
  description: "Northstar brings your products, customers and orders together in one focused business dashboard.",
  url: process.env.SITE_URL || "http://localhost:3000",
  copyrightYear: 2026,
  navLinks: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
  ],
};
