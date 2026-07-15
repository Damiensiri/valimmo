export async function loadLayout() {
  const targets = [["#header", "components/header.html"], ["#footer", "components/footer.html"]];
  await Promise.all(targets.map(async ([selector, url]) => {
    const element = document.querySelector(selector);
    if (!element) return;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Impossible de charger ${url}`);
    element.innerHTML = await response.text();
  }));
}

export function escapeHtml(value = "") {
  const element = document.createElement("span");
  element.textContent = String(value);
  return element.innerHTML;
}

export function formatMoney(value) {
  if (value === null || value === undefined || value === "") return "";
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

export function statusLabel(status) {
  return ({ disponible: "Disponible", reserve: "Réservé", loue: "Loué", vendu: "Vendu" })[status] || status;
}

