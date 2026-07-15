import { requireConfiguration } from "./supabase.js";

const columns = "id,category,transaction,title,city,property_type,surface,price,rent,deposit,fees,charges,description,images,dpe_url,ges_url,status,visible,created_at,updated_at";

export async function listProperties(category, { admin = false } = {}) {
  let query = requireConfiguration()
    .from("properties")
    .select(columns)
    .eq("category", category)
    .order("status", { ascending: true })
    .order("created_at", { ascending: false });

  if (!admin) query = query.eq("visible", true);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getProperty(id) {
  const { data, error } = await requireConfiguration()
    .from("properties")
    .select(columns)
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function saveProperty(property) {
  const client = requireConfiguration();
  const payload = { ...property };
  const id = payload.id;
  delete payload.id;
  delete payload.created_at;
  delete payload.updated_at;

  const query = id
    ? client.from("properties").update(payload).eq("id", id)
    : client.from("properties").insert(payload);
  const { data, error } = await query.select(columns).single();
  if (error) throw error;
  return data;
}

export async function deleteProperty(id) {
  const { error } = await requireConfiguration().from("properties").delete().eq("id", id);
  if (error) throw error;
}

