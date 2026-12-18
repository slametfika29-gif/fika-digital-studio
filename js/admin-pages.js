import { supabase, requireAdmin, notify, logActivity, logoutAdmin } from './admin-core.js';

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date = v => v ? new Date(v).toLocaleString('id-ID') : '-';
const money = (v,c='USD') => v == null ? '-' : new Intl.NumberFormat('id-ID',{style:'currency',currency:c,maximumFractionDigits:2}).format(Number(v));
const path = location.pathname.split('/').filter(Boolean).slice(-2, -1)[0] || 'dashboard_overview';

function addStyle(){
  if ($('#fika-live-style')) return;
  const s=document.createElement('style'); s.id='fika-live-style'; s.textContent=`
  .fika-live{position:relative;z-index:50;pointer-events:auto;background:#fff;border:1px solid #d8deea;border-radius:12px;padding:20px;margin:0 0 22px;box-shadow:0 2px 8px #101b350b;color:#18233b}
  .fika-live h3{font-size:18px;font-weight:700;margin:0 0 5px}.fika-live p{color:#64748b;font-size:13px;margin:0 0 14px}
  .fika-live .fika-tools{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:12px 0}
  .fika-live input,.fika-live select,.fika-live textarea{border:1px solid #cbd5e1;border-radius:7px;padding:9px 11px;background:#fff;color:#18233b;max-width:100%}
  .fika-live button{position:relative;z-index:51;pointer-events:auto;cursor:pointer;border:0;border-radius:7px;padding:9px 13px;background:#287bfa;color:#fff;font-weight:600;cursor:pointer}.fika-live button.secondary{background:#eef3fb;color:#18233b;border:1px solid #d8deea}.fika-live button.danger{background:#ba1a1a}
  .fika-live table{width:100%;border-collapse:collapse;font-size:13px}.fika-live th,.fika-live td{text-align:left;padding:10px;border-bottom:1px solid #e5eaf2;vertical-align:top}.fika-live th{background:#f5f7fb;color:#526078;font-weight:700}.fika-live .fika-scroll{overflow-x:auto}
  .fika-live .fika-actions{display:flex;gap:6px;flex-wrap:wrap}.fika-live .fika-actions button{padding:6px 9px;font-size:12px}.fika-modal{position:fixed;inset:0;z-index:100000;background:#101b3588;display:grid;place-items:center;padding:18px}.fika-modal[hidden]{display:none}.fika-modal form{width:min(560px,100%);max-height:90vh;overflow:auto;background:#fff;border-radius:12px;padding:22px;display:grid;gap:12px}.fika-modal label{display:grid;gap:5px;font-size:13px;font-weight:600}.fika-modal input,.fika-modal textarea,.fika-modal select{width:100%;border:1px solid #cbd5e1;border-radius:7px;padding:10px}.fika-modal footer{display:flex;justify-content:flex-end;gap:8px}
  `; document.head.append(s);
}
function panel(title, desc){ const el=document.createElement('section'); el.className='fika-live'; el.innerHTML=`<h3>${esc(title)}</h3><p>${esc(desc)}</p>`; const main=$('main'); if(main) main.prepend(el); return el; }
function showError(e){ console.error('[FIKA Admin]',e); notify(e?.message || 'Terjadi kesalahan.', 'error'); }
function modalForm(title, fields, initial={}, onSave){
  const overlay=document.createElement('div'); overlay.className='fika-modal';
  const fieldHtml=fields.map(f=>`<label>${esc(f.label)}${f.type==='textarea'?`<textarea name="${esc(f.name)}" rows="4">${esc(initial[f.name]??'')}</textarea>`:`<input name="${esc(f.name)}" type="${f.type||'text'}" value="${esc(initial[f.name]??'')}" ${f.required?'required':''} ${f.step?`step="${f.step}"`:''}>`}</label>`).join('');
  overlay.innerHTML=`<form><h3>${esc(title)}</h3>${fieldHtml}<label>Gambar (opsional)<input name="media" type="file" accept="image/png,image/jpeg,image/webp"></label><footer><button type="button" class="secondary" data-cancel>Batal</button><button type="submit">Simpan</button></footer></form>`;
  document.body.append(overlay); overlay.querySelector('[data-cancel]').onclick=()=>overlay.remove();
  
overlay.querySelector('form').onsubmit=async e=>{
  e.preventDefault();

  const fd=new FormData(e.currentTarget);
  const values={};

  fields.forEach(f=>{
  const raw=fd.get(f.name);
  values[f.name]=raw === null ? '' : String(raw).trim();
});

console.log('[FIKA DEBUG] Data formulir:', values);
console.log('[FIKA DEBUG] SKU:', values.sku);
console.log('[FIKA DEBUG] Harga:', values.price);

  // Pastikan nilai numerik Harga terbaca dengan benar.
  if (fields.some(f=>f.name==='price') && values.price !== '') {
    values.price=Number(values.price);
    if (!Number.isFinite(values.price) || values.price < 0) {
      showError(new Error('Harga harus berupa angka yang valid.'));
      return;
    }
  }

  try{
    await onSave(values,fd.get('media'));
    overlay.remove();
  }catch(err){
    showError(err);
  }
};
}
async function uploadMedia(file, folder){
  if(!file || !file.size) return null;
  if(file.size>5*1024*1024) throw new Error('Ukuran gambar maksimal 5 MB.');
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error('Format gambar harus PNG, JPG, atau WEBP.');
  const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
  const key=`${folder}/${crypto.randomUUID()}.${ext}`;
  const {error}=await supabase.storage.from('fika-media').upload(key,file,{upsert:false,contentType:file.type}); if(error) throw error;
  const {data}=supabase.storage.from('fika-media').getPublicUrl(key); return data.publicUrl;
}
async function records(table, order='created_at'){ const {data,error}=await supabase.from(table).select('*').order(order,{ascending:false}).limit(500); if(error) throw error; return data||[]; }
async function saveRow(table,id,values){ if(table==='products'){ if(values.sku==='') values.sku=null; if(values.price==='') values.price=null; else if(values.price!=null) values.price=Number(values.price); if(!values.currency) values.currency='USD'; if(!values.status) values.status='Draft'; } let q=id?supabase.from(table).update(values).eq('id',id):supabase.from(table).insert(values); const {error}=await q; if(error) throw error; await logActivity(id?'UPDATE':'CREATE',table,id||null,{fields:Object.keys(values)}); }
async function deleteRow(table,id){ if(!confirm('Yakin ingin menghapus data ini?')) return; const {error}=await supabase.from(table).delete().eq('id',id); if(error) throw error; await logActivity('DELETE',table,id); }
function tableView(host, columns, rows, actions=true){
  const t=document.createElement('div'); t.className='fika-scroll'; t.innerHTML=`<table><thead><tr>${columns.map(c=>`<th>${esc(c.label)}</th>`).join('')}${actions?'<th>Aksi</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr>${columns.map(c=>`<td>${c.render?c.render(r):esc(r[c.key])}</td>`).join('')}${actions?`<td><div class="fika-actions"><button class="secondary" data-edit="${esc(r.id)}">Edit</button><button class="danger" data-delete="${esc(r.id)}">Hapus</button></div></td>`:''}</tr>`).join('')||`<tr><td colspan="${columns.length+(actions?1:0)}">Belum ada data.</td></tr>`}</tbody></table>`; host.append(t); return t;
}
async function crudPage({title,desc,table,fields,columns,mediaFolder,order,externalAdd}){
 const p=panel(title,desc); const tools=document.createElement('div'); tools.className='fika-tools'; const add=document.createElement('button'); add.textContent='Tambah data'; tools.append(add); p.append(tools);
 const area=document.createElement('div'); p.append(area);
 async function load(){area.replaceChildren(); const rows=await records(table,order); const t=tableView(area,columns,rows);

 if(table==="products"){
   const search=document.querySelector("#product-search");
   const category=document.querySelector('[aria-label="Category filter"]');
   const status=document.querySelector('[aria-label="Status filter"]');
   const filterBar=search?.parentElement?.parentElement; if(filterBar) area.prepend(filterBar);

   if(search) search.removeAttribute("oninput");

   const values=[...new Set(rows.map(r=>String(r.division||"").trim()).filter(Boolean))];

   if(category){
     const current=[...category.options].map(o=>o.value);
     const desired=["All Categories",...values];
     if(current.join("|")!==desired.join("|")){
       const selected=category.value;
       category.replaceChildren(new Option("All Categories","All Categories"));
       values.forEach(v=>category.add(new Option(v,v)));
       if(values.includes(selected)) category.value=selected;
     }
   }

   const apply=()=>{
     const body=t.querySelector("tbody");
     if(!body) return;
     const q=(search?.value||"").trim().toLowerCase();
     const cat=category?.value||"All Categories";
     const stat=status?.value||"All Statuses";

     body.querySelectorAll("tr").forEach(row=>{
       const cells=row.querySelectorAll("td");
       const rowCategory=(cells[2]?.textContent||"").trim();
       const rowStatus=(cells[4]?.textContent||"").trim();
       const matchText=row.textContent.toLowerCase().includes(q);
       const matchCategory=cat==="All Categories"||rowCategory===cat;
       const matchStatus=stat==="All Statuses"||rowStatus.toLowerCase()===stat.toLowerCase();
       row.style.display=(matchText&&matchCategory&&matchStatus)?"":"none";
     });
   };

   if(search) search.oninput=apply;
   if(category) category.onchange=apply;
   if(status) status.onchange=apply;
   apply();
 }
 t.addEventListener('click',async e=>{const edit=e.target.closest('[data-edit]')?.dataset.edit; const del=e.target.closest('[data-delete]')?.dataset.delete; try{if(edit){const row=rows.find(x=>String(x.id)===edit); modalForm('Edit data',fields,row,async(v,file)=>{if(file?.size){v.image_url=await uploadMedia(file,mediaFolder);} await saveRow(table,edit,v);notify('Data berhasil diperbarui.','success');await load();});} if(del){await deleteRow(table,del);notify('Data dihapus.','success');await load();}}catch(err){showError(err);}}); }
 const openAdd=()=>modalForm('Tambah data',fields,{},async(v,file)=>{if(file?.size)v.image_url=await uploadMedia(file,mediaFolder); await saveRow(table,null,v);notify('Data berhasil ditambahkan.','success');await load();}); add.onclick=openAdd; (externalAdd||[]).forEach(btn=>{btn.disabled=false;btn.addEventListener('click',openAdd);}); await load();
}
async function dashboard(){
 const p=panel('Ringkasan Data Langsung','Angka berikut diambil langsung dari Supabase, bukan data contoh.');
 const tables=['products','portfolio','customers','contact_messages']; const labels=['Produk','Portofolio','Pelanggan','Pesan masuk']; const counts=await Promise.all(tables.map(async t=>{const {count,error}=await supabase.from(t).select('*',{count:'exact',head:true});if(error)throw error;return count||0;}));
 // Hilangkan blok KPI/grafik contoh agar tidak menampilkan angka pendapatan yang tidak tersedia di database.
 $$('main > section').filter(el=>/Monthly Revenue|Revenue &|Revenue by Category/i.test(el.textContent)).forEach(el=>el.hidden=true);
 const cards=document.createElement('div'); cards.className='grid grid-cols-2 md:grid-cols-4 gap-3'; cards.innerHTML=counts.map((n,i)=>`<div style="padding:14px;border:1px solid #dbe3ef;border-radius:9px"><div style="font-size:12px;color:#64748b">${labels[i]}</div><strong style="font-size:26px">${n.toLocaleString('id-ID')}</strong></div>`).join('');p.append(cards);
 const logs=await records('admin_activity_logs'); const recent=logs.slice(0,8); const sub=document.createElement('div');sub.style.marginTop='18px';sub.innerHTML='<h3>Aktivitas terbaru</h3>';tableView(sub,[{label:'Admin',render:r=>r.actor_email||'-'},{label:'Aksi',key:'action'},{label:'Entitas',key:'entity'},{label:'Waktu',render:r=>date(r.created_at)}],recent,false);p.append(sub);
}
async function products(){ const externalAdd=[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='Add Product'); await crudPage({externalAdd,title:'Produk — Data Supabase',desc:'Kelola produk. Gambar disimpan di Supabase Storage bucket fika-media.',table:'products',mediaFolder:'products',fields:[{name:'name',label:'Nama produk',required:true},{name:'slug',label:'Slug',required:true},{name:'sku',label:'SKU'},{name:'price',label:'Harga',type:'number',step:'0.01'},{name:'currency',label:'Mata uang (mis. USD, IDR)'},{name:'division',label:'Divisi / kategori'},{name:'description',label:'Deskripsi',type:'textarea'},{name:'status',label:'Status (Published / Draft)'}],columns:[{label:'Produk',key:'name'},{label:'SKU',key:'sku'},{label:'Divisi',key:'division'},{label:'Harga',render:r=>money(r.price,r.currency||'USD')},{label:'Status',key:'status'},{label:'Gambar',render:r=>r.image_url?`<a href="${esc(r.image_url)}" target="_blank" rel="noopener">Lihat</a>`:'-'}]}); }
async function portfolio(){ await crudPage({title:'Portofolio — Data Supabase',desc:'Kelola studi kasus dan tautan proyek. Gambar diunggah ke Supabase Storage.',table:'portfolio',mediaFolder:'portfolio',fields:[{name:'title',label:'Judul proyek',required:true},{name:'category',label:'Kategori'},{name:'description',label:'Deskripsi',type:'textarea'},{name:'project_url',label:'URL proyek'}],columns:[{label:'Judul',key:'title'},{label:'Kategori',key:'category'},{label:'Deskripsi',key:'description'},{label:'URL',render:r=>r.project_url?`<a href="${esc(r.project_url)}" target="_blank" rel="noopener">Buka</a>`:'-'},{label:'Gambar',render:r=>r.image_url?`<a href="${esc(r.image_url)}" target="_blank" rel="noopener">Lihat</a>`:'-'}]}); }
async function customers(){ await crudPage({title:'Pelanggan — Data Supabase',desc:'Tambah, ubah, cari, dan hapus data pelanggan.',table:'customers',fields:[{name:'name',label:'Nama pelanggan',required:true},{name:'email',label:'Email',type:'email'},{name:'phone',label:'Telepon'},{name:'company',label:'Perusahaan'},{name:'notes',label:'Catatan',type:'textarea'},{name:'status',label:'Status'}],columns:[{label:'Nama',key:'name'},{label:'Email',key:'email'},{label:'Telepon',key:'phone'},{label:'Perusahaan',key:'company'},{label:'Status',key:'status'}]}); }
async function messages(){
 const p=panel('Kotak Pesan — Supabase','Pesan diambil dari contact_messages. Status dapat diperbarui dari halaman ini.'); const area=document.createElement('div');p.append(area);
 async function load(){const rows=await records('contact_messages'); area.replaceChildren(); const t=tableView(area,[{label:'Nama',key:'name'},{label:'Email',key:'email'},{label:'Subjek',key:'subject'},{label:'Pesan',render:r=>esc(r.message).slice(0,220)},{label:'Status',key:'status'},{label:'Tanggal',render:r=>date(r.created_at)}],rows,false); const tb=$('tbody',t); rows.forEach((r,i)=>{const td=document.createElement('td');td.innerHTML=`<div class="fika-actions"><button class="secondary" data-status="${esc(r.id)}" data-value="read">Dibaca</button><button class="secondary" data-status="${esc(r.id)}" data-value="resolved">Selesai</button></div>`;tb.children[i]?.append(td);}); t.addEventListener('click',async e=>{const b=e.target.closest('[data-status]');if(!b)return;try{const {error}=await supabase.from('contact_messages').update({status:b.dataset.value}).eq('id',b.dataset.status);if(error)throw error;await logActivity('UPDATE','contact_messages',b.dataset.status,{status:b.dataset.value});notify('Status pesan diperbarui.','success');await load();}catch(err){showError(err);}}); }
 await load();
}
async function cms(){
 const p=panel('Konten Website — site_content','Simpan pasangan kunci dan nilai konten ke tabel site_content.'); const tools=document.createElement('div');tools.className='fika-tools';const add=document.createElement('button');add.textContent='Tambah konten';tools.append(add);p.append(tools);const area=document.createElement('div');p.append(area);
 async function load(){const rows=await records('site_content','updated_at');area.replaceChildren();const t=tableView(area,[{label:'Kunci',key:'content_key'},{label:'Nilai',render:r=>esc(r.content_value).slice(0,260)},{label:'Diperbarui',render:r=>date(r.updated_at)}],rows);t.addEventListener('click',async e=>{const id=e.target.closest('[data-edit]')?.dataset.edit,del=e.target.closest('[data-delete]')?.dataset.delete;try{if(id){const r=rows.find(x=>String(x.id)===id);modalForm('Edit konten',[{name:'content_key',label:'Kunci',required:true},{name:'content_value',label:'Nilai',type:'textarea'}],r,async v=>{const {error}=await supabase.from('site_content').update({...v,updated_at:new Date().toISOString()}).eq('id',id);if(error)throw error;await logActivity('UPDATE','site_content',id);await load();});}if(del){await deleteRow('site_content',del);await load();}}catch(err){showError(err);}});}
 add.onclick=()=>modalForm('Tambah konten',[{name:'content_key',label:'Kunci',required:true},{name:'content_value',label:'Nilai',type:'textarea'}],{},async v=>{const {error}=await supabase.from('site_content').insert(v);if(error)throw error;await logActivity('CREATE','site_content',v.content_key);await load();});await load();
}
async function logs(){const p=panel('Audit Trail — Data aktual','Riwayat aktivitas yang tercatat di admin_activity_logs.');const rows=await records('admin_activity_logs');tableView(p,[{label:'ID',key:'id'},{label:'Admin',key:'actor_email'},{label:'Aksi',key:'action'},{label:'Entitas',key:'entity'},{label:'Detail',render:r=>esc(JSON.stringify(r.details||{}))},{label:'Waktu',render:r=>date(r.created_at)}],rows.slice(0,300),false);}
async function reports(){const p=panel('Ekspor Laporan','Ekspor data aktual ke CSV UTF-8. Tidak ada angka laporan contoh.');const tools=document.createElement('div');tools.className='fika-tools';const sel=document.createElement('select');['products','portfolio','customers','contact_messages','admin_activity_logs','site_content'].forEach(x=>sel.add(new Option(x,x)));const btn=document.createElement('button');btn.textContent='Unduh CSV';tools.append(sel,btn);p.append(tools);btn.onclick=async()=>{try{const rows=await records(sel.value);if(!rows.length){notify('Tidak ada data untuk diekspor.');return;}const cols=[...new Set(rows.flatMap(Object.keys))];const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const csv='\uFEFF'+[cols.map(q).join(','),...rows.map(r=>cols.map(c=>q(typeof r[c]==='object'?JSON.stringify(r[c]):r[c])).join(','))].join('\r\n');const a=document.createElement('a');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.href=url;a.download=`fika-${sel.value}-${new Date().toISOString().slice(0,10)}.csv`;a.click();URL.revokeObjectURL(url);await logActivity('EXPORT',sel.value,null,{rows:rows.length});notify(`CSV ${sel.value} berhasil diunduh.`,'success');}catch(e){showError(e);}};}
async function backup(){const p=panel('Backup Data — Ekspor JSON','Unduh snapshot data yang dapat dibaca. Pemulihan penuh tidak dijalankan dari browser karena perlu validasi server-side dan transaksi aman.');const b=document.createElement('button');b.textContent='Unduh backup JSON';p.append(b);b.onclick=async()=>{try{const names=['products','portfolio','customers','contact_messages','site_content','admin_activity_logs'];const out={app:'FIKA DIGITAL STUDIO',created_at:new Date().toISOString(),tables:{}};for(const n of names)out.tables[n]=await records(n);const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.href=u;a.download=`fika-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(u);await logActivity('BACKUP_EXPORT','database',null,{tables:names});notify('Backup JSON berhasil diunduh.','success');}catch(e){showError(e);}};}
async function settings(){const p=panel('Profil Administrator','Informasi akun dari Supabase Auth. Kata sandi diperbarui melalui Supabase Auth.');const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;p.innerHTML+=`<p>Email: <strong>${esc(user?.email||'-')}</strong></p><form id="fika-password-form" class="fika-tools"><input type="password" name="password" minlength="8" placeholder="Password baru (min. 8 karakter)" required><button type="submit">Ubah password</button></form>`;$('#fika-password-form',p).onsubmit=async e=>{e.preventDefault();try{const password=new FormData(e.currentTarget).get('password');const {error}=await supabase.auth.updateUser({password});if(error)throw error;await logActivity('UPDATE','admin_profile',user.id,{field:'password'});e.currentTarget.reset();notify('Password berhasil diperbarui.','success');}catch(err){showError(err);}};}

function addModuleLogout(){
  const header = document.querySelector('header');
  const actions = header?.lastElementChild;

  if (!header || !actions || document.getElementById('fika-module-logout')) return;

  const button = document.createElement('button');
  button.id = 'fika-module-logout';
  button.type = 'button';
  button.className = 'inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors font-semibold text-sm shrink-0 whitespace-nowrap';
  button.innerHTML = '<span class="material-symbols-outlined text-[19px]" aria-hidden="true">logout</span><span>Logout</span>';

  actions.append(button);

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.innerHTML = '<span>Logging out...</span>';

    try {
      await logoutAdmin();
    } catch (error) {
      console.error('Logout gagal:', error);
      button.disabled = false;
      button.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">logout</span><span>Logout</span>';
      notify('Logout gagal. Silakan coba lagi.', 'error');
    }
  });
}
async function init(){
 addStyle();
 if(!(await requireAdmin())) return;
 addModuleLogout();
 try{
  const routes={dashboard_overview:dashboard,products_management:products,portfolio_management:portfolio,customer_management:customers,messages_inbox:messages,company_profile_cms:cms,admin_activity_logs:logs,reports_and_csv_export:reports,database_backup_and_restore:backup,admin_settings_and_profile:settings};
  const run=routes[path]; if(run && path !== "portfolio_management") await run(); else if(!run) notify('Halaman admin tidak dikenali.','error');
 }catch(e){showError(e);}
}
// FIKA-ADD-PRODUCT-DELEGATE
document.addEventListener("click", function(e) {
 const trigger = e.target.closest("#fika-add-product, #fika-add-product-secondary");
 if (!trigger) return;
 const activeAdd = [...document.querySelectorAll(".fika-tools button")].find(b => b.textContent.trim() === "Tambah data");
 if (activeAdd) { e.preventDefault(); activeAdd.click(); }
});
init();

// FIKA-EMPTY-STATE-PREVIEW
document.querySelectorAll('button').forEach(btn => {
  if (btn.textContent.trim() !== 'Preview Empty State') return;

  btn.disabled = false;
  const originalText = btn.textContent;

  btn.addEventListener('click', () => {
    const table = document.querySelector('.fika-scroll');
    if (!table) {
      notify('Tabel produk belum tersedia.', 'error');
      return;
    }

    let preview = document.querySelector('.fika-empty-preview');

    if (preview) {
      preview.remove();
      table.hidden = false;
      btn.textContent = originalText;
      return;
    }

    preview = document.createElement('div');
    preview.className = 'fika-empty-preview';
    preview.style.cssText = 'padding:55px 20px;text-align:center;border:1px dashed #94a3b8;border-radius:18px;background:linear-gradient(135deg,#eff6ff,#f5f3ff);margin:16px 0;';
    preview.innerHTML = `
      <div style="font-size:48px;margin-bottom:12px">📦</div>
      <h3 style="font-size:20px;font-weight:700;color:#1e293b">Belum Ada Produk</h3>
      <p style="color:#64748b;margin-top:8px">Produk yang ditambahkan akan ditampilkan di sini.</p>
      <span style="display:inline-block;margin-top:16px;padding:7px 14px;border-radius:20px;background:#dbeafe;color:#1d4ed8;font-size:12px;font-weight:600">EMPTY STATE PREVIEW</span>
    `;

    table.hidden = true;
    table.insertAdjacentElement('afterend', preview);
    btn.textContent = 'Tutup Preview';
  });
});

// FIKA CASE STUDY BUTTON FIX
document.addEventListener('click', async e => {
  const btn=e.target.closest('button');
  if(!btn) return;

  if(/Add Case Study/i.test(btn.textContent.trim())){
    e.preventDefault();
    document.querySelector('.fika-live .fika-tools button')?.click();
    return;
  }

  if(btn.textContent.trim()!=='Edit') return;

  const fields=[
    {name:'title',label:'Judul proyek',required:true},
    {name:'category',label:'Kategori'},
    {name:'description',label:'Deskripsi',type:'textarea'},
    {name:'project_url',label:'URL proyek'}
  ];

  let card=btn.parentElement;
  while(card && !card.querySelector('h2,h3')) card=card.parentElement;
  if(!card) return;

  const title=card.querySelector('h2,h3')?.textContent.trim();
  if(!title) return;

  try{
    const rows=await records('portfolio');
    const row=rows.find(r=>r.title===title);
    if(!row) throw new Error('Proyek tidak ditemukan di Supabase.');

    modalForm('Edit Case Study',fields,row,async(v,file)=>{
      if(file?.size) v.image_url=await uploadMedia(file,'portfolio');
      await saveRow('portfolio',row.id,v);
      notify('Case Study berhasil diperbarui.','success');
      location.reload();
    });
  }catch(err){showError(err);}
});
