import { getProperty } from "./properties.js";
import { loadLayout, escapeHtml, formatMoney, statusLabel } from "./site.js";

let images = [], currentIndex = 1, sliderInterval, transitioning = false, startX = 0;
const stopSlider = () => clearInterval(sliderInterval);
function startSlider() { stopSlider(); if (images.length > 1) sliderInterval = setInterval(nextSlide, 4000); }
function updateThumbs(index) { document.querySelectorAll(".thumbs img").forEach((thumb, i) => thumb.classList.toggle("active", i === index)); }
function moveSlider() {
  const track = document.querySelector("#sliderTrack");
  track.style.transition = "transform .8s cubic-bezier(.77,0,.18,1)";
  track.style.transform = `translateX(-${currentIndex * 100}%)`;
  track.addEventListener("transitionend", () => {
    if (currentIndex === images.length + 1) { currentIndex = 1; track.style.transition = "none"; track.style.transform = "translateX(-100%)"; }
    if (currentIndex === 0) { currentIndex = images.length; track.style.transition = "none"; track.style.transform = `translateX(-${images.length * 100}%)`; }
    updateThumbs(currentIndex - 1); transitioning = false;
  }, { once: true });
}
function nextSlide() { if (!transitioning && images.length > 1) { transitioning = true; currentIndex += 1; moveSlider(); } }
function previousSlide() { if (!transitioning && images.length > 1) { transitioning = true; currentIndex -= 1; moveSlider(); } }
function selectSlide(index) { stopSlider(); currentIndex = index + 1; moveSlider(); }
function openModal(source = images[currentIndex - 1]) { if (source) { stopSlider(); document.querySelector("#modalImg").src = source; document.querySelector("#imageModal").style.display = "flex"; } }
function closeModal() { document.querySelector("#imageModal").style.display = "none"; startSlider(); }

function initSlider(sources) {
  images = sources || [];
  const track = document.querySelector("#sliderTrack"), thumbs = document.querySelector(".thumbs");
  track.replaceChildren(); thumbs.replaceChildren();
  if (!images.length) { document.querySelector(".gallery").style.display = "none"; return; }
  [images.at(-1), ...images, images[0]].forEach(source => {
    const image = document.createElement("img"); image.src = source; image.alt = ""; image.addEventListener("click", () => openModal(source)); track.append(image);
  });
  images.forEach((source, index) => {
    const image = document.createElement("img"); image.src = source; image.alt = "Miniature"; image.addEventListener("click", () => selectSlide(index));
    if (!index) image.classList.add("active"); thumbs.append(image);
  });
  track.style.transform = "translateX(-100%)";
  const slider = document.querySelector(".main-image");
  slider.addEventListener("touchstart", event => { startX = event.touches[0].clientX; }, { passive: true });
  slider.addEventListener("touchend", event => { const delta = startX - event.changedTouches[0].clientX; if (Math.abs(delta) > 50) { stopSlider(); delta > 0 ? nextSlide() : previousSlide(); } }, { passive: true });
  startSlider();
}

function render(property) {
  document.title = `${property.title} — Valimmo`;
  document.querySelector("h1").textContent = property.title;
  document.querySelector(".city").innerHTML = `<img src="assets/loca.svg" alt="">${escapeHtml(property.city)}`;
  document.querySelector(".back-link").href = `${property.category === "location" ? "locations" : property.category === "vente" ? "vente" : "commerce"}.html`;
  const badge = document.querySelector(".badge"); badge.textContent = statusLabel(property.status); badge.style.background = property.status === "disponible" ? "#2ecc71" : "#e67e22";
  const amount = property.transaction === "location" ? `${formatMoney(property.rent)} / mois${property.charges ? " charges comprises" : ""}` : formatMoney(property.price);
  document.querySelector(".infos").innerHTML = `<div class="info-box"><strong>Surface</strong><br>${escapeHtml(property.surface ?? "—")} m²</div><div class="info-box"><strong>Type</strong><br>${escapeHtml(property.property_type)}</div><div class="info-box"><strong>${escapeHtml(amount)}</strong></div>`;
  document.querySelector("#description").textContent = property.description || "";
  document.querySelector(".extra-infos").innerHTML = `<div class="info-box"><strong>Dépôt</strong><br>${escapeHtml(formatMoney(property.deposit) || "—")}</div><div class="info-box"><strong>Honoraires</strong><br>${escapeHtml(formatMoney(property.fees) || "—")}</div><div class="info-box"><strong>Charges</strong><br>${escapeHtml(formatMoney(property.charges) || "—")}</div>`;
  const diagnostics = [["DPE", property.dpe_url], ["GES", property.ges_url]].filter(([, url]) => url);
  document.querySelector(".energy").innerHTML = diagnostics.map(([label, url]) => `<button class="diagnostic" data-image="${escapeHtml(url)}" type="button"><strong>${label}</strong><br><img src="${escapeHtml(url)}" alt="Diagnostic ${label}"></button>`).join("");
  initSlider(property.images);
}

document.querySelector("#infoToggle").addEventListener("click", () => {
  const details = document.querySelector("#moreInfos"), open = details.style.display === "block";
  details.style.display = open ? "none" : "block"; document.querySelector("#toggleIcon").textContent = open ? "+" : "−";
});
document.querySelector("#closeModalButton").addEventListener("click", closeModal);
document.addEventListener("click", event => { const button = event.target.closest("[data-image]"); if (button) openModal(button.dataset.image); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); if (event.key === "ArrowRight") nextSlide(); if (event.key === "ArrowLeft") previousSlide(); });

async function boot() {
  await loadLayout();
  const id = new URLSearchParams(location.search).get("id");
  if (!id) { document.querySelector(".container").innerHTML = "<h2>Bien introuvable</h2>"; return; }
  try { render(await getProperty(id)); }
  catch (error) { document.querySelector(".container").innerHTML = `<h2>Bien introuvable</h2><p>${escapeHtml(error.message)}</p>`; }
}
boot();

