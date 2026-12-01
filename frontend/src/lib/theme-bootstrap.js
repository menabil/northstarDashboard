export const themeBootstrapScript = `(() => {
  let theme = "light";
  try {
    theme = localStorage.getItem("northstar-theme") === "dark" ? "dark" : "light";
  } catch {}
  document.documentElement.dataset.theme = theme;
})();`;
