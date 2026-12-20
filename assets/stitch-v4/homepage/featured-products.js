import { supabase } from "../../../supabase-config.js";

const container = document.getElementById("featured-products");

async function loadFeaturedProducts() {
  if (!container) return;

  container.replaceChildren();

  const loading = document.createElement("p");
  loading.className = "col-span-full text-center";
  loading.textContent = "Memuat produk unggulan...";
  container.appendChild(loading);

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("status", "Published")
    .order("created_at", { ascending: false })
    .limit(3);

  if (error) {
    console.error("Gagal memuat produk:", error);
    loading.textContent = "Produk belum dapat dimuat.";
    return;
  }

  container.replaceChildren();

  if (!data || data.length === 0) {
    loading.textContent = "Belum ada produk yang dipublikasikan.";
    container.appendChild(loading);
    return;
  }

  data.forEach((product) => {
    const card = document.createElement("article");
    card.className =
      "h-full flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-hidden";

    const content = document.createElement("div");

    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name || "Produk FIKA";
      image.loading = "lazy";
      image.className = "w-full aspect-video object-cover";
      content.appendChild(image);
    }

    const details = document.createElement("div");
    details.className = "p-gutter-lg flex flex-col gap-gutter-sm";

    const division = document.createElement("span");
    division.className =
      "font-label text-label-sm text-light-primary uppercase";
    division.textContent = product.division || "FIKA DIGITAL STUDIO";

    const title = document.createElement("h3");
    title.className =
      "font-title text-title-lg text-light-on-surface";
    title.textContent = product.name || "Produk FIKA";

    const description = document.createElement("p");
    description.className =
      "font-body text-body-md text-light-on-surface-variant";
    description.textContent =
      product.description || "Informasi produk segera hadir.";

    const status = document.createElement("span");
    status.className =
      "inline-flex w-fit px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm";
    status.textContent = product.status || "Published";

    details.append(division, title, status, description);
    content.appendChild(details);
    card.appendChild(content);

    const footer = document.createElement("footer");
    footer.className =
      "px-gutter-lg py-gutter-md border-t border-light-outline-variant flex items-center justify-end";

    const link = document.createElement("a");
    link.href = "detail-produk.html";
    link.className =
      "font-label text-label-lg text-light-primary hover:underline";
    link.textContent = "View Product";

    footer.appendChild(link);
    card.appendChild(footer);
    container.appendChild(card);
  });
}

loadFeaturedProducts();
