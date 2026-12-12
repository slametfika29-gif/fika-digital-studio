
import { supabase } from "../supabase-config.js";

const format = new Intl.NumberFormat("id-ID");

async function countRows(table) {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });

  if (error) throw error;
  return count ?? 0;
}

function updateCard(index, title, value, description) {
  const cards = document.querySelectorAll(
    'section[aria-label="Key Performance Indicators"] article'
  );

  const card = cards[index];
  if (!card) return;

  card.querySelector("h3").textContent = title;

  const number = card.querySelector("header p");
  if (number) number.textContent = format.format(value);

  const footer = card.querySelector("article > div:last-child");
  if (footer) footer.textContent = description;
}

async function loadDashboard() {
  try {
    const [products, portfolio, customers, messages] =
      await Promise.all([
        countRows("products"),
        countRows("portfolio"),
        countRows("customers"),
        countRows("contact_messages")
      ]);

    updateCard(0, "Total Portfolio", portfolio, "Data portofolio tersimpan");
    updateCard(1, "Total Customers", customers, "Data pelanggan tersimpan");
    updateCard(2, "Total Products", products, "Data produk tersimpan");
    updateCard(3, "Total Messages", messages, "Seluruh pesan masuk");

    const { data: logs, error } = await supabase
      .from("admin_activity_logs")
      .select("actor_email, action, entity, created_at")
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) throw error;

    const tbody = document.querySelector("table tbody");

    if (tbody) {
      tbody.replaceChildren();

      if (!logs.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 4;
        td.textContent = "Belum ada aktivitas administrator.";
        td.className = "px-4 py-6 text-center text-slate-500";
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        logs.forEach(log => {
          const tr = document.createElement("tr");

          [
            log.actor_email || "Admin",
            log.action,
            log.entity,
            new Date(log.created_at).toLocaleString("id-ID")
          ].forEach(value => {
            const td = document.createElement("td");
            td.className = "px-4 py-3 text-sm";
            td.textContent = value || "-";
            tr.appendChild(td);
          });

          tbody.appendChild(tr);
        });
      }
    }

    // Hapus grafik pendapatan contoh dari Stitch.
    const chartSection = document.querySelector(
      'main > section.grid.grid-cols-1.lg\\:grid-cols-3'
    );
    if (chartSection) chartSection.hidden = true;

    console.log("Dashboard FIKA berhasil dimuat.");

  } catch (error) {
    console.error("FIKA Dashboard:", error);
    alert("Gagal mengambil data Supabase: " + error.message);
  }
}

loadDashboard();
