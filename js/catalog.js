import { listProperties } from "./properties.js";
import { loadLayout, escapeHtml, formatMoney, statusLabel } from "./site.js";

const category = document.body.dataset.category;
let properties = [];

function price(property) {
  return property.transaction === "location"
    ? `${formatMoney(property.rent)} / mois`
    : formatMoney(property.price);
}

function display(list) {
  const container = document.querySelector("#listings");
  if (!list.length) {
    container.innerHTML = '<p style="grid-column:1/-1;text-align:center">Aucun bien disponible pour le moment.</p>';
    return;
  }
  container.innerHTML = list.map(property => {
    const image = Array.isArray(property.images) ? property.images[0] : "";
    return `<article class="card" data-property-id="${property.id}" tabindex="0" role="link">
      ${property.status !== "disponible" ? `<div class="status-badge">${escapeHtml(statusLabel(property.status))}</div>` : ""}
      <img src="${escapeHtml(image)}" alt="${escapeHtml(property.title)}" loading="lazy">
      <div class="card-content">
        <h3>${escapeHtml(property.title)}</h3>
        <p class="city"><img src="assets/loca.svg" alt="">${escapeHtml(property.city)}</p>
        <p class="price">${escapeHtml(price(property))}</p>
        <div class="hint">Cliquer pour voir le bien</div>
      </div>
    </article>`;
  }).join("");
}

function applyFilter(value, button) {
  document.querySelectorAll(".tab").forEach(tab => tab.classList.toggle("active", tab === button));
  if (value === "all") display(properties);
  else if (category === "commerce") display(properties.filter(item => item.transaction === value));
  else display(properties.filter(item => item.property_type === value));
}

document.addEventListener("click", event => {
  const card = event.target.closest("[data-property-id]");
  if (card) window.location.href = `bien.html?id=${encodeURIComponent(card.dataset.propertyId)}`;
  const tab = event.target.closest(".tab[data-filter]");
  if (tab) applyFilter(tab.dataset.filter, tab);
});

document.addEventListener("keydown", event => {
  const card = event.target.closest("[data-property-id]");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    window.location.href = `bien.html?id=${encodeURIComponent(card.dataset.propertyId)}`;
  }
});

async function boot() {
  await loadLayout();
  const container = document.querySelector("#listings");
  try { properties = await listProperties(category); display(properties); }
  catch (error) { container.innerHTML = `<p style="grid-column:1/-1;text-align:center">${escapeHtml(error.message)}</p>`; }
}

boot();

