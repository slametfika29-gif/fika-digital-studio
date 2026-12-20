(function () {
  const products = {
    "garuda-adventure": {
      name: "GARUDA ADVENTURE",
      division: "FIKA GAMES",
      description: "Game petualangan edukatif yang mengangkat nilai-nilai kepramukaan, karakter, kepemimpinan, kemandirian, dan kerja sama.",
      heading: "Petualangan dan pembentukan karakter.",
      features: [
        ["Petualangan Edukatif", "Pengalaman permainan yang mengangkat nilai-nilai kepramukaan."],
        ["Pendidikan Karakter", "Mendorong nilai kepemimpinan, kemandirian, dan tanggung jawab."],
        ["Kerja Sama", "Mengangkat semangat kebersamaan dan kolaborasi."],
        ["Nilai Kepramukaan", "Menghadirkan unsur pendidikan kepramukaan dalam permainan."]
      ]
    },
    "fika-assessment": {
      name: "FIKA ASSESSMENT",
      division: "FIKA EDU",
      description: "Platform ujian dan evaluasi pendidikan berbasis digital untuk membantu sekolah mengelola asesmen secara lebih efektif, praktis, dan terstruktur.",
      heading: "Asesmen pendidikan berbasis digital.",
      features: [
        ["Pengelolaan Asesmen", "Mendukung pengelolaan kegiatan ujian dan evaluasi pendidikan."],
        ["Evaluasi Digital", "Membantu proses evaluasi pembelajaran secara digital."],
        ["Pengelolaan Terstruktur", "Mendukung pengelolaan asesmen agar lebih terorganisasi."],
        ["Kebutuhan Sekolah", "Dirancang untuk mendukung kebutuhan asesmen di lingkungan pendidikan."]
      ]
    },
    "fika-business": {
      name: "FIKA BUSINESS",
      division: "FIKA BUSINESS",
      description: "Solusi aplikasi digital untuk membantu kebutuhan administrasi, pengelolaan usaha, pencatatan, dan produktivitas organisasi.",
      heading: "Solusi digital untuk produktivitas usaha.",
      features: [
        ["Administrasi Digital", "Mendukung kebutuhan administrasi usaha dan organisasi."],
        ["Pengelolaan Usaha", "Membantu kebutuhan pengelolaan kegiatan usaha."],
        ["Pencatatan", "Mendukung pencatatan agar informasi lebih terorganisasi."],
        ["Produktivitas Organisasi", "Dirancang untuk mendukung aktivitas dan produktivitas organisasi."]
      ]
    },
    "fika-pdf-tools": {
      name: "FIKA PDF TOOLS",
      division: "FIKA TOOLS",
      description: "Perangkat bantu pengelolaan dokumen digital untuk mendukung kebutuhan pekerjaan dan produktivitas sehari-hari.",
      heading: "Pengelolaan dokumen digital lebih praktis.",
      features: [
        ["Pengelolaan Dokumen", "Mendukung kebutuhan pengelolaan dokumen digital."],
        ["Produktivitas Kerja", "Dirancang untuk membantu aktivitas pekerjaan sehari-hari."],
        ["Dokumen Digital", "Mendukung kebutuhan penggunaan dokumen dalam format digital."],
        ["Solusi Praktis", "Menjadi bagian dari solusi perangkat bantu FIKA TOOLS."]
      ]
    }
  };

  const related = [
    ["garuda-adventure", "GARUDA ADVENTURE", "FIKA GAMES"],
    ["fika-assessment", "FIKA ASSESSMENT", "FIKA EDU"],
    ["fika-business", "FIKA BUSINESS", "FIKA BUSINESS"],
    ["fika-pdf-tools", "FIKA PDF TOOLS", "FIKA TOOLS"]
  ];

  const params = new URLSearchParams(window.location.search);
  const key = params.get("produk") || "fika-assessment";
  const product = products[key] || products["fika-assessment"];

  document.title = product.name + " | FIKA Digital Studio";

  function setText(selector, value) {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  }

  setText("#detail-title", product.name);
  setText("#detail-breadcrumb", product.name);
  setText("#detail-division", product.division);
  setText("#detail-category", product.division);
  setText("#detail-description", product.description);
  setText("#detail-heading", product.heading);

  const image = document.querySelector(".lg\\:col-span-7 img");
  if (image) image.alt = "Ilustrasi produk " + product.name;

  const cards = document.querySelector("#detail-heading").parentElement.parentElement.querySelectorAll("article");
  product.features.forEach(function (feature, index) {
    const card = cards[index];
    if (!card) return;
    const title = card.querySelector("h3");
    const description = card.querySelector("p");
    if (title) title.textContent = feature[0];
    if (description) description.textContent = feature[1];
  });

  setText("#detail-spec-heading", "Informasi Produk");

  const specRows = document.querySelectorAll("aside dl > div");
  const specValues = [
    product.division,
    "Informasi produk",
    "Hubungi FIKA Digital Studio",
    "Lihat informasi terbaru",
    "Melalui kontak resmi FIKA"
  ];
  const specLabels = [
    "Divisi",
    "Kategori",
    "Informasi",
    "Ketersediaan",
    "Kontak"
  ];

  specRows.forEach(function (row, index) {
    const label = row.querySelector("dt");
    const value = row.querySelector("dd");
    if (label && specLabels[index]) label.textContent = specLabels[index];
    if (value && specValues[index]) value.textContent = specValues[index];
  });


  const relatedCards = document.querySelectorAll(
    "#related-products a[data-component-variant='interactive']"
  );

  const recommendations = related
    .filter(function (item) {
      return item[0] !== key;
    })
    .slice(0, 3);

  recommendations.forEach(function (item, index) {
    const card = relatedCards[index];
    if (!card) return;
    card.href = "detail-produk.html?produk=" + item[0];

    const category = card.querySelector("span");
    const title = card.querySelector("h3");
    const description = card.querySelector("p");

    if (category) category.textContent = item[2];
    if (title) title.textContent = item[1];
    if (description) {
      description.textContent =
        "Lihat informasi produk " + item[1] + " dari FIKA Digital Studio.";
    }
  });

  const demoLink = document.querySelector(
    'a[href="company-profile.html#contact"]'
  );
  if (demoLink) {
    const label = demoLink.querySelector("span:last-child");
    if (label) label.textContent = "Hubungi FIKA";
  }

  const guideButton = document.getElementById("pilot-btn");
  if (guideButton) {
    const label = guideButton.querySelector("span");
    if (label) label.textContent = "Informasi Produk";
  }

  const pilotMessage = document.getElementById("pilot-msg");
  if (pilotMessage) {
    pilotMessage.textContent =
      "Untuk informasi lebih lanjut mengenai " +
      product.name +
      ", silakan hubungi FIKA Digital Studio.";
  }
})();
