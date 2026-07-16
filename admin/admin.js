import { supabase } from "../js/supabase.js";
import { listProperties, saveProperty, deleteProperty } from "../js/properties.js";

const $ = (selector) => document.querySelector(selector);
const setupPanel = $("#setupPanel");
const loginPanel = $("#loginPanel");
const resetPanel = $("#resetPanel");
const appPanel = $("#appPanel");
const logoutButton = $("#logoutButton");
const dialog = $("#propertyDialog");
const form = $("#propertyForm");
let properties = [];
let activeCategory = "all";

function show(element) { element.classList.remove("hidden"); }
function hide(element) { element.classList.add("hidden"); }
function message(selector, text = "") { $(selector).textContent = text; }
function valueOrNull(value) { return value === "" ? null : Number(value); }
function escapeText(value = "") {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
}

async function uploadFile(file, folder) {
  if (!file) return null;
  const extension = file.name.split(".").pop().toLowerCase();
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const content = await file.arrayBuffer();
  if (!content.byteLength) throw new Error(`Le fichier ${file.name} est vide.`);
  const { error } = await supabase.storage.from("property-media").upload(path, content, {
    cacheControl: "31536000",
    contentType: file.type || "application/octet-stream",
    upsert: false
  });
  if (error) throw error;
  return supabase.storage.from("property-media").getPublicUrl(path).data.publicUrl;
}

async function boot() {
  if (!supabase) { show(setupPanel); return; }
  const { data } = await supabase.auth.getSession();
  await updateSession(data.session);
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") showResetPanel();
    else updateSession(session);
  });
}

async function updateSession(session) {
  hide(loginPanel); hide(resetPanel); hide(appPanel); hide(logoutButton);
  if (!session) { show(loginPanel); return; }
  show(appPanel); show(logoutButton);
  await loadProperties();
}

function showResetPanel() {
  hide(loginPanel); hide(appPanel); hide(logoutButton); show(resetPanel);
}

async function loadProperties() {
  message("#appMessage", "Chargement…");
  try {
    const groups = await Promise.all(["location", "vente", "commerce"].map(category => listProperties(category, { admin: true })));
    properties = groups.flat();
    message("#appMessage");
    renderList();
  } catch (error) { message("#appMessage", error.message); }
}

function renderList() {
  const list = activeCategory === "all" ? properties : properties.filter(item => item.category === activeCategory);
  const container = $("#propertyList");
  if (!list.length) { container.innerHTML = '<div class="empty">Aucun bien dans cette catégorie.</div>'; return; }
  container.innerHTML = list.map(item => `
    <article class="property-row">
      <div><h3>${escapeText(item.title)}</h3><div class="meta">${escapeText(item.city)} · ${escapeText(item.property_type)}</div></div>
      <div><span class="badge">${escapeText(item.category)}</span></div>
      <div><span class="badge ${item.visible ? "published" : ""}">${item.visible ? "Publié" : "Masqué"}</span> <span class="badge">${escapeText(item.status)}</span></div>
      <button class="button edit-button" data-id="${item.id}" type="button">Modifier</button>
    </article>`).join("");
}

function openForm(item = null) {
  form.reset();
  message("#formMessage");
  $("#dialogTitle").textContent = item ? "Modifier le bien" : "Nouveau bien";
  $("#deleteButton").classList.toggle("hidden", !item);
  if (item) {
    for (const [key, value] of Object.entries(item)) {
      const field = form.elements.namedItem(key);
      if (!field) continue;
      if (key === "visible") field.checked = value;
      else if (key === "images") field.value = (value || []).join("\n");
      else field.value = value ?? "";
    }
  } else {
    form.elements.namedItem("category").value = activeCategory === "all" ? "location" : activeCategory;
    syncTransaction();
  }
  dialog.showModal();
}

function syncTransaction() {
  const category = form.elements.namedItem("category").value;
  const transaction = form.elements.namedItem("transaction");
  if (category === "location") transaction.value = "location";
  if (category === "vente") transaction.value = "vente";
  transaction.disabled = category !== "commerce";
}

$("#loginForm").addEventListener("submit", async event => {
  event.preventDefault(); message("#loginMessage", "Connexion…");
  const values = new FormData(event.currentTarget);
  const { error } = await supabase.auth.signInWithPassword({ email: values.get("email"), password: values.get("password") });
  message("#loginMessage", error ? error.message : "");
});

$("#forgotPasswordButton").addEventListener("click", async () => {
  const email = $("#loginForm").elements.namedItem("email").value.trim();
  if (!email) { message("#loginMessage", "Saisissez d’abord votre adresse e-mail."); return; }
  message("#loginMessage", "Envoi du lien…");
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "https://damiensiri.github.io/valimmo/admin/"
  });
  message("#loginMessage", error ? error.message : "Un lien vient de vous être envoyé par e-mail.");
});

$("#resetForm").addEventListener("submit", async event => {
  event.preventDefault();
  const password = event.currentTarget.elements.namedItem("password").value;
  const confirmation = event.currentTarget.elements.namedItem("confirmation").value;
  if (password !== confirmation) { message("#resetMessage", "Les deux mots de passe sont différents."); return; }
  message("#resetMessage", "Enregistrement…");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) { message("#resetMessage", error.message); return; }
  message("#resetMessage", "Mot de passe modifié.");
  history.replaceState({}, "", location.pathname);
  await updateSession((await supabase.auth.getSession()).data.session);
});

logoutButton.addEventListener("click", () => supabase.auth.signOut());
$("#newButton").addEventListener("click", () => openForm());
$("#closeDialog").addEventListener("click", () => dialog.close());
$("#cancelButton").addEventListener("click", () => dialog.close());
form.elements.namedItem("category").addEventListener("change", syncTransaction);

document.addEventListener("click", event => {
  const filter = event.target.closest(".filter");
  if (filter) {
    activeCategory = filter.dataset.category;
    document.querySelectorAll(".filter").forEach(button => button.classList.toggle("active", button === filter));
    renderList();
  }
  const edit = event.target.closest(".edit-button");
  if (edit) openForm(properties.find(item => item.id === edit.dataset.id));
});

form.addEventListener("submit", async event => {
  event.preventDefault(); message("#formMessage", "Enregistrement…");
  $("#saveButton").disabled = true;
  const values = Object.fromEntries(new FormData(form));
  try {
    const imageFiles = [...form.elements.namedItem("image_files").files];
    const uploadedImages = await Promise.all(imageFiles.map(file => uploadFile(file, "properties")));
    const dpeUpload = await uploadFile(form.elements.namedItem("dpe_file").files[0], "diagnostics");
    const gesUpload = await uploadFile(form.elements.namedItem("ges_file").files[0], "diagnostics");
    const payload = {
    id: values.id || undefined,
    category: values.category,
    transaction: values.category === "commerce" ? values.transaction : values.category,
    title: values.title.trim(), city: values.city.trim(), property_type: values.property_type.trim(),
    surface: valueOrNull(values.surface), price: valueOrNull(values.price), rent: valueOrNull(values.rent),
    deposit: valueOrNull(values.deposit), fees: valueOrNull(values.fees), charges: valueOrNull(values.charges),
    status: values.status, visible: form.elements.namedItem("visible").checked,
    description: values.description.trim(),
      images: [...values.images.split("\n").map(url => url.trim()).filter(Boolean), ...uploadedImages],
      dpe_url: dpeUpload || values.dpe_url.trim() || null,
      ges_url: gesUpload || values.ges_url.trim() || null
    };
    await saveProperty(payload); dialog.close(); await loadProperties();
  } catch (error) { message("#formMessage", error.message); }
  finally { $("#saveButton").disabled = false; }
});

$("#deleteButton").addEventListener("click", async () => {
  const id = form.elements.namedItem("id").value;
  if (!id || !window.confirm("Supprimer définitivement ce bien ?")) return;
  try { await deleteProperty(id); dialog.close(); await loadProperties(); }
  catch (error) { message("#formMessage", error.message); }
});

boot();
