// Runs in the visitor's browser: switches between light and dark.
type Theme = "light" | "dark";

const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>("#theme-toggle");

function currentTheme(): Theme {
  if (root.dataset.theme === "light" || root.dataset.theme === "dark") {
    return root.dataset.theme;
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function updateLabel(): void {
  if (!button) return;
  button.textContent = currentTheme() === "dark" ? "Light mode" : "Dark mode";
}

button?.addEventListener("click", () => {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked. The switch still works for this page.
  }
  updateLabel();
});

updateLabel();
