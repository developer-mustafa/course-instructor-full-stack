try {
  var theme = localStorage.getItem("theme");
  if (!theme) {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;

  var language = localStorage.getItem("language");
  document.documentElement.lang = language === "bn" ? "bn" : "en";
} catch (error) {}
