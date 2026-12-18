
import { supabase } from "../supabase-config.js";

/* ==================================
   FIKA DIGITAL STUDIO — ADMIN CORE
   Shared Supabase integration
================================== */

export { supabase };

// Notifikasi sederhana
export function notify(message, type = "info") {
  const colors = {
    success: "#0d7a5f",
    error: "#ba1a1a",
    info: "#287bfa"
  };

  let el = document.getElementById("fika-notification");

  if (!el) {
    el = document.createElement("div");
    el.id = "fika-notification";
    el.style.cssText = `
      position:fixed;right:24px;top:24px;z-index:99999;
      padding:14px 20px;border-radius:10px;color:white;
      font:14px Arial;box-shadow:0 5px 20px #0002;
    `;
    document.body.appendChild(el);
  }

  el.style.background = colors[type] || colors.info;
  el.textContent = message;
  el.hidden = false;

  setTimeout(() => {
    el.hidden = true;
  }, 3500);
}

// Ambil admin yang sedang login
export async function getAdmin() {
  let data, error;

  try {
    ({ data, error } = await supabase.auth.getUser());
  } catch (authError) {    if (
      authError?.name === "AuthSessionMissingError" ||
      authError?.message === "Auth session missing!"
    ) {
      return {
        user: null,
        authorized: false,
        reason: "no_session"
      };
    }

    throw authError;
  }

  if (error) {
    if (
      error.status === 401 ||
      error.code === "session_not_found" ||
      error.code === "refresh_token_not_found" ||
      error.code === "refresh_token_already_used"
    ) {
      return {
        user: null,
        authorized: false,
        reason: "session_expired"
      };
    }

    throw error;
  }

  if (!data.user) {
    return {
      user: null,
      authorized: false,
      reason: "no_session"
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError) throw adminError;

  if (!admin) {
    return {
      user: data.user,
      authorized: false,
      reason: "not_admin"
    };
  }

  return {
    user: data.user,
    authorized: true,
    reason: null
  };
}

// Proteksi halaman admin
export async function requireAdmin() {
  let result;

  try {
    result = await getAdmin();
  } catch (error) {
    if (
      error?.name === "AuthSessionMissingError" ||
      error?.message === "Auth session missing!"
    ) {
      window.location.href = "/admin.html";
      return false;
    }

    console.error("[FIKA Auth] Pemeriksaan admin gagal:", error);
    notify(
      "Tidak dapat memeriksa sesi. Periksa koneksi internet lalu muat ulang halaman.",
      "error"
    );
    return false;
  }

  if (!result.user) {
    window.location.href = "/admin.html";
    return false;
  }

  if (!result.authorized && result.reason === "not_admin") {
    await supabase.auth.signOut();
    alert("Akun tidak memiliki akses administrator.");
    window.location.href = "/admin.html";
    return false;
  }

  return result.authorized;
}
// Login administrator
export async function loginAdmin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await supabase.auth.signOut();
    throw new Error("Akun ini bukan administrator FIKA.");
  }

  await logActivity("LOGIN", "admin", data.user.id);
  return data.user;
}

// Logout
export async function logoutAdmin() {
  // Pencatatan aktivitas tidak boleh menghalangi proses logout.
  try {
    const { data, error } = await supabase.auth.getUser();

    if (!error && data?.user) {
      try {
        await logActivity("LOGOUT", "admin", data.user.id);
      } catch (logError) {
        console.warn("[FIKA Logout] Gagal mencatat aktivitas:", logError);
      }
    }
  } catch (authError) {    console.warn("[FIKA Logout] Gagal mengambil sesi untuk log:", authError);
  }

  // Hanya pindah ke halaman login jika signOut berhasil.
  const { error: signOutError } = await supabase.auth.signOut();

  if (signOutError) {
    throw signOutError;
  }

  window.location.href = "/admin.html";
}
// Catat aktivitas admin
export async function logActivity(action, entity, entityId = null, details = {}) {
  const { data } = await supabase.auth.getUser();

  if (!data.user) return;

  const { error } = await supabase
    .from("admin_activity_logs")
    .insert({
      user_id: data.user.id,
      actor_email: data.user.email,
      action,
      entity,
      entity_id: entityId ? String(entityId) : null,
      details
    });

  if (error) console.error("Activity log:", error.message);
}

// Ambil jumlah data tabel
export async function getCount(table, filters = []) {
  let query = supabase
    .from(table)
    .select("*", { count: "exact", head: true });

  for (const filter of filters) {
    query = query.eq(filter.column, filter.value);
  }

  const { count, error } = await query;

  if (error) {
    console.error(`Count ${table}:`, error.message);
    return null;
  }

  return count ?? 0;
}

// Statistik dashboard
export async function getDashboardStats() {
  const [products, portfolio, customers, messages] =
    await Promise.all([
      getCount("products"),
      getCount("portfolio"),
      getCount("customers"),
      getCount("contact_messages")
    ]);

  return { products, portfolio, customers, messages };
}

// Ambil data tabel
export async function getRecords(table, options = {}) {
  const {
    orderBy = "created_at",
    ascending = false,
    limit = 100
  } = options;

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order(orderBy, { ascending })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

// Tambah data
export async function insertRecord(table, values) {
  const { data, error } = await supabase
    .from(table)
    .insert(values)
    .select()
    .single();

  if (error) throw error;

  await logActivity("CREATE", table, data.id);
  return data;
}

// Ubah data
export async function updateRecord(table, id, values) {
  const { data, error } = await supabase
    .from(table)
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  await logActivity("UPDATE", table, id);
  return data;
}

// Hapus data
export async function deleteRecord(table, id) {
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id);

  if (error) throw error;

  await logActivity("DELETE", table, id);
  return true;
}

// Ekspor tabel ke CSV
export async function exportCSV(table) {
  const records = await getRecords(table, { limit: 10000 });

  if (!records.length) {
    notify("Tidak ada data untuk diekspor.", "info");
    return;
  }

  const columns = Object.keys(records[0]);

  const escapeCSV = value =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csv = [
    columns.map(escapeCSV).join(","),
    ...records.map(row =>
      columns.map(col => escapeCSV(row[col])).join(",")
    )
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${table}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();

  URL.revokeObjectURL(url);
  notify("Ekspor CSV berhasil.", "success");
}
