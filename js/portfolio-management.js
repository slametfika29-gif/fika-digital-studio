import { supabase as db } from "../supabase-config.js";
import { requireAdmin } from "./admin-core.js";

(async () => {
  'use strict';

  if (!(await requireAdmin())) return;

  const TABLE = 'portfolio';
  const BUCKET = 'fika-media';

  let projects = [];
  let editingId = null;
  let activeCategory = 'All Projects';

  const $ = selector => document.querySelector(selector);

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

  function safeUrl(value) {
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function notify(message) {
    alert(message);
  }

  function getGrid() {
    return $('main section.grid');
  }

  function renderCategories() {
    const grid = getGrid();
    const tabs = grid?.previousElementSibling;
    if (!tabs) return;

    const counts = {};
    projects.forEach(project => {
      const category = project.category || 'Other';
      counts[category] = (counts[category] || 0) + 1;
    });

    const categories = ['All Projects', ...Object.keys(counts).sort()];

    if (!categories.includes(activeCategory)) {
      activeCategory = 'All Projects';
    }

    tabs.innerHTML = categories.map(category => {
      const count = category === 'All Projects'
        ? projects.length
        : counts[category];

      const active = category === activeCategory;

      return `
        <button type="button"
          data-category="${esc(category)}"
          class="px-3.5 py-1.5 rounded font-label text-label-md ${
            active
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
          }">
          ${esc(category)} (${count})
        </button>
      `;
    }).join('');
  }

  function render() {
    const grid = getGrid();
    if (!grid) {
      console.error('Portfolio grid tidak ditemukan.');
      return;
    }

    const keyword = $('input[type="search"]')?.value.toLowerCase().trim() || '';

    const visible = projects.filter(project => {
      const category = project.category || 'Other';
      const categoryMatch =
        activeCategory === 'All Projects' ||
        category === activeCategory;

      const searchable = [
        project.title,
        project.category,
        project.description,
        project.status
      ].join(' ').toLowerCase();

      return categoryMatch && searchable.includes(keyword);
    });

    grid.innerHTML = visible.length
      ? visible.map(project => {
          const image = safeUrl(project.image_url);
          const projectUrl = safeUrl(project.project_url);
          const status = project.status || 'Draft';

          const statusClass = status === 'Published'
            ? 'bg-success-container text-on-success-container'
            : status === 'Featured'
              ? 'bg-light-primary-container text-light-on-primary-container'
              : 'bg-warning-container text-on-warning-container';

          const date = project.created_at
            ? new Date(project.created_at).toLocaleDateString('id-ID')
            : '-';

          return `
            <article
              class="h-full bg-light-surface border border-light-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col justify-between"
              data-project-id="${esc(project.id)}">

              <div>
                ${
                  image
                    ? `<img src="${esc(image)}" alt="${esc(project.title)}"
                        class="w-full h-48 object-cover border-b border-light-outline-variant">`
                    : `<div class="w-full h-48 flex items-center justify-center bg-light-surface-container-low border-b border-light-outline-variant">
                        <span class="material-symbols-outlined text-5xl text-light-on-surface-variant">image</span>
                      </div>`
                }

                <div class="p-gutter-lg flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                      ${esc(project.category || 'Other')}
                    </span>
                    <span class="px-2.5 py-0.5 rounded-full ${statusClass} font-label text-label-sm">
                      ${esc(status)}
                    </span>
                  </div>

                  <h3 class="font-title text-title-lg text-light-on-surface">
                    ${esc(project.title)}
                  </h3>

                  <p class="font-body text-body-md text-light-on-surface-variant">
                    ${esc(project.description || 'Belum ada deskripsi.')}
                  </p>

                  ${
                    projectUrl
                      ? `<a href="${esc(projectUrl)}" target="_blank" rel="noopener noreferrer"
                          class="text-light-primary underline text-sm">Lihat proyek</a>`
                      : ''
                  }
                </div>
              </div>

              <footer class="px-gutter-lg py-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span class="font-mono text-mono-sm text-light-on-surface-variant">
                  ${esc(date)}
                </span>
                <div class="flex items-center gap-2">
                  <button type="button" data-edit="${esc(project.id)}"
                    class="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md">
                    Edit
                  </button>
                  <button type="button" data-delete="${esc(project.id)}"
                    class="px-3 py-1.5 rounded bg-red-600 text-white font-label text-label-md">
                    Hapus
                  </button>
                </div>
              </footer>
            </article>
          `;
        }).join('')
      : `<div class="col-span-full p-8 text-center text-light-on-surface-variant">
           ${projects.length
             ? 'Tidak ada proyek yang cocok dengan pencarian atau kategori.'
             : 'Belum ada data portfolio. Klik Add Case Study untuk menambahkan proyek.'}
         </div>`;

    renderCategories();
  }

  async function load() {
    const grid = getGrid();

    if (grid) {
      grid.innerHTML = '<div class="col-span-full p-8 text-center">Memuat data portfolio...</div>';
    }

    const { data, error } = await db
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Portfolio load error:', error);
      if (grid) {
        grid.innerHTML = `<div class="col-span-full p-8 text-center text-red-600">
          Gagal memuat data: ${esc(error.message)}
        </div>`;
      }
      return;
    }

    projects = data || [];
    render();
  }

  function openModal(id = null) {
    editingId = id;

    const project = id === null
      ? null
      : projects.find(item => String(item.id) === String(id));

    if (id !== null && !project) {
      notify('Data portfolio yang akan diedit tidak ditemukan.');
      return;
    }

    const modal = $('#portfolio-modal');
    if (!modal) {
      notify('Modal portfolio tidak ditemukan.');
      return;
    }

    modal.hidden = false;
    modal.classList.remove('hidden');
    modal.style.setProperty('display', 'flex');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const heading = modal.querySelector('h3');
    if (heading) {
      heading.textContent = project ? 'Edit Portfolio' : 'Tambah Portfolio';
    }

    const form = modal.querySelector('form');
    if (!form) return;

    form.innerHTML = `
      <div class="flex flex-col gap-2">
        <label for="portfolio-title">Judul Proyek</label>
        <input id="portfolio-title" required maxlength="180"
          class="border rounded p-3" value="${esc(project?.title || '')}">
      </div>

      <div class="flex flex-col gap-2">
        <label for="portfolio-category">Kategori</label>
        <select id="portfolio-category" class="border rounded p-3">
          ${['Website','Mobile App','Game','Fintech','E-Commerce','Enterprise SaaS','Other']
            .map(item => `<option value="${item}" ${project?.category === item ? 'selected' : ''}>${item}</option>`)
            .join('')}
        </select>
      </div>

      <div class="flex flex-col gap-2">
        <label for="portfolio-description">Deskripsi</label>
        <textarea id="portfolio-description" rows="4"
          class="border rounded p-3">${esc(project?.description || '')}</textarea>
      </div>

      <div class="flex flex-col gap-2">
        <label for="portfolio-url">URL Proyek</label>
        <input id="portfolio-url" type="url"
          class="border rounded p-3" value="${esc(project?.project_url || '')}">
      </div>

      <div class="flex flex-col gap-2">
        <label for="portfolio-status">Status</label>
        <select id="portfolio-status" class="border rounded p-3">
          ${['Draft','Published','Featured']
            .map(item => `<option value="${item}" ${project?.status === item ? 'selected' : ''}>${item}</option>`)
            .join('')}
        </select>
      </div>

      <div class="flex flex-col gap-2">
        <label for="portfolio-image">Gambar Proyek (maksimal 5 MB)</label>
        <input id="portfolio-image" type="file" accept="image/png,image/jpeg,image/webp"
          class="border rounded p-3">
        ${project?.image_url
          ? '<p class="text-sm">Gambar saat ini tersimpan. Pilih gambar baru jika ingin menggantinya.</p>'
          : ''}
      </div>

      <div class="flex justify-end gap-2 mt-4">
        <button type="button" id="portfolio-cancel"
          class="border rounded px-4 py-2">Batal</button>
        <button type="submit"
          class="bg-light-primary text-white rounded px-4 py-2">Simpan</button>
      </div>
    `;

    form.onsubmit = save;
    $('#portfolio-cancel')?.addEventListener('click', closeModal);
  }

  function closeModal() {
    const modal = $('#portfolio-modal');

    if (modal) {
      modal.hidden = true;
      modal.classList.add('hidden');
      modal.style.setProperty('display', 'none', 'important');
      modal.setAttribute('aria-hidden', 'true');
    }

    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    editingId = null;
  }

  async function save(event) {
    event.preventDefault();

    const button = event.submitter;
    if (button) button.disabled = true;

    try {
      const oldProject = projects.find(
        item => String(item.id) === String(editingId)
      );

      let imageUrl = oldProject?.image_url || null;
      const file = $('#portfolio-image')?.files?.[0];

      if (file) {
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type.toLowerCase())) {
          throw new Error("Format gambar harus PNG, JPG, atau WebP.");
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error('Ukuran gambar maksimal 5 MB.');
        }

        const filename =
          `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

        const { error: uploadError } = await db.storage
          .from(BUCKET)
          .upload(filename, file);

        if (uploadError) throw uploadError;

        imageUrl = db.storage
          .from(BUCKET)
          .getPublicUrl(filename).data.publicUrl;
      }

      const payload = {
        title: $('#portfolio-title').value.trim(),
        category: $('#portfolio-category').value,
        description: $('#portfolio-description').value.trim(),
        project_url: $('#portfolio-url').value.trim() || null,
        status: $('#portfolio-status').value,
        image_url: imageUrl
      };

      if (!payload.title) {
        throw new Error('Judul proyek wajib diisi.');
      }

      const result = editingId
        ? await db.from(TABLE).update(payload).eq('id', editingId)
        : await db.from(TABLE).insert([payload]);

      if (result.error) throw result.error;

      closeModal();
      await load();
      notify('Portfolio berhasil disimpan.');
    } catch (error) {
      console.error('Portfolio save error:', error);
      notify('Gagal menyimpan: ' + error.message);
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function remove(id) {
    const project = projects.find(
      item => String(item.id) === String(id)
    );

    if (!project) return;

    if (!confirm(`Hapus portfolio "${project.title}"?`)) return;

    const { error } = await db
      .from(TABLE)
      .delete()
      .eq('id', id);

    if (error) {
      console.error(error);
      notify('Gagal menghapus: ' + error.message);
      return;
    }

    await load();
    notify('Portfolio berhasil dihapus.');
  }

  window.openPortfolioModal = openModal;
  window.closePortfolioModal = closeModal;

  document.addEventListener('click', event => {
    const categoryButton = event.target.closest('[data-category]');

    if (categoryButton) {
      activeCategory = categoryButton.dataset.category;
      render();
      return;
    }

    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');

    if (editButton) {
      openModal(editButton.dataset.edit);
      return;
    }

    if (deleteButton) {
      remove(deleteButton.dataset.delete);
    }
  });

  $('input[type="search"]')?.addEventListener('input', render);

  load();
})();
