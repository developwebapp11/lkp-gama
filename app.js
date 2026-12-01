// =========================================================================
// KONFIGURASI DEPLOYMENT — SIM-LKP GAMA
// Lisensi Resmi: Arraihan Academy
// =========================================================================
const GAS_URL = 'https://script.google.com/macros/s/AKfycbzIanE9vO2mQ3G_5E-zvg9HWsbvEYDZpHpu7tINs_Vwvqk-fxv8yMniYw6Q2jRoh5iS/exec';
const IS_DEMO_MODE = !GAS_URL || GAS_URL.includes('PASTE_URL_WEB_APP_GAS');
const APP_LICENSE = 'Arraihan Academy';

const STORAGE_KEYS = {
  TOKEN: 'lkpgama_token',
  USER: 'lkpgama_user',
  THEME: 'lkpgama_theme',
  PUBLIC_CACHE: 'lkpgama_cache_public',
  BOOT_CACHE: 'lkpgama_cache_boot'
};

// =========================================================================
// STATE GLOBAL & SWR LOCAL CACHE
// =========================================================================
const state = {
  view: 'login', // login | catalog | verify | dashboard | registrations | attendance | lms | certificates | settings
  shellMounted: '', // 'public' | 'app' | 'login'
  token: localStorage.getItem(STORAGE_KEYS.TOKEN) || '',
  user: safeJsonParse(localStorage.getItem(STORAGE_KEYS.USER), null),
  darkMode: localStorage.getItem(STORAGE_KEYS.THEME) === 'dark',
  searchQuery: '',
  filterStatus: 'Semua',
  attClassId: '',
  attSessionNo: 1,
  attDate: new Date().toISOString().slice(0, 10),
  attDraft: {},
  attUnsaved: false,
  attQrOpen: false,
  attQrToken: '',
  attQrTimer: null,
  lmsClassId: '',
  certTab: 'eligible',
  certPreview: null,
  settingsTab: 'identity',
  verifyCode: '',
  verifyResult: null,
  loginRoleTab: 'Admin',
  data: null,
  charts: []
};

let _searchTimer = null;

function safeJsonParse(str, fallback) {
  try { return str ? JSON.parse(str) : fallback; } catch { return fallback; }
}

function saveLocalCache(key, payload) {
  try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data: payload })); } catch {}
}

function readLocalCache(key, maxAgeMs = 1000 * 60 * 60 * 12) {
  const raw = safeJsonParse(localStorage.getItem(key), null);
  if (!raw || !raw.data || (Date.now() - raw.ts) > maxAgeMs) return null;
  return raw.data;
}

function createDemoDataset() {
  return {
    settings: {
      nama_lkp: 'LKP Gama',
      npsn: 'K5661208',
      vin: '2102.3204.0019',
      akreditasi: 'Terakreditasi A (BAN-PAUD & PNF)',
      alamat: 'Jl. Pendidikan Vokasi No. 45, Indonesia',
      no_wa: '6281234567890',
      email: 'admin@lkp-gama.com',
      nama_pimpinan: 'Pimpinan LKP Gama',
      nip_pimpinan: '19820419.200801.2.004',
      format_no_sertifikat: 'GAMA-{KODE}-{TAHUN}-{URUT}',
      logo_url: '',
      ttd_url: ''
    },
    users: [
      { id_user: 'USR-0001', nama_lengkap: 'Admin Pimpinan LKP Gama', username_email: 'admin@lkp-gama.com', no_wa: '6281234567890', role: 'Admin', status_akun: 'Aktif' },
      { id_user: 'USR-0002', nama_lengkap: 'Bima Arya, S.Ds.', username_email: 'instruktur@lkp-gama.com', no_wa: '6281234567891', role: 'Instruktur', status_akun: 'Aktif' },
      { id_user: 'USR-0003', nama_lengkap: 'Fajar Ramadhan', username_email: 'siswa@lkp-gama.com', no_wa: '6281234567892', role: 'Siswa', status_akun: 'Aktif' },
      { id_user: 'USR-0004', nama_lengkap: 'Siti Nurhaliza', username_email: 'siti@lkp-gama.com', no_wa: '6281234567893', role: 'Siswa', status_akun: 'Aktif' },
      { id_user: 'USR-0005', nama_lengkap: 'Ahmad Baihaqi', username_email: 'ahmad@lkp-gama.com', no_wa: '6281234567894', role: 'Siswa', status_akun: 'Aktif' },
      { id_user: 'USR-0006', nama_lengkap: 'Dewi Ratnasari', username_email: 'dewi@lkp-gama.com', no_wa: '6281234567895', role: 'Siswa', status_akun: 'Aktif' }
    ],
    programs: [
      { id_kelas: 'KLS-DGM', nama_program: 'Desain Grafis Multimedia & Branding', deskripsi: 'Kurikulum berbasis SKKNI: vektor, tipografi modern, dan branding komersial UMKM.', total_jp: 54, biaya: 1500000, id_instruktur: 'USR-0002', nama_instruktur: 'Bima Arya, S.Ds.', jadwal: 'Senin & Kamis, 08:30-11:30 WIB', kuota: 25, status: 'Aktif' },
      { id_kelas: 'KLS-APB', nama_program: 'Aplikasi Perkantoran & Administrasi Bisnis', deskripsi: 'Word, Excel Dashboard, PowerPoint, dan korespondensi kantor profesional.', total_jp: 54, biaya: 1250000, id_instruktur: 'USR-0002', nama_instruktur: 'Bima Arya, S.Ds.', jadwal: 'Selasa & Jumat, 13:00-16:00 WIB', kuota: 30, status: 'Aktif' },
      { id_kelas: 'KLS-TKJ', nama_program: 'Teknisi Komputer & Jaringan Fiber Optic', deskripsi: 'Perakitan PC, manajemen MikroTik, troubleshooting, serta jaringan fiber optic.', total_jp: 72, biaya: 1850000, id_instruktur: 'USR-0002', nama_instruktur: 'Bima Arya, S.Ds.', jadwal: 'Rabu & Sabtu, 08:30-11:30 WIB', kuota: 20, status: 'Aktif' },
      { id_kelas: 'KLS-DGMK', nama_program: 'Digital Marketing Specialist & Content', deskripsi: 'Strategi Meta Ads, SEO lokal, copywriting, dan analitik media sosial.', total_jp: 54, biaya: 1650000, id_instruktur: 'USR-0002', nama_instruktur: 'Bima Arya, S.Ds.', jadwal: 'Sabtu & Minggu, 09:00-12:00 WIB', kuota: 25, status: 'Aktif' }
    ],
    registrations: [
      { id_daftar: 'GAMA-2026-0891', tanggal_daftar: '2026-11-20T08:14:00Z', id_siswa: 'USR-0003', id_kelas: 'KLS-DGM', bukti_bayar_url: '', nominal: 1500000, status_verifikasi: 'Lunas', catatan_admin: 'Transfer BRI terverifikasi' },
      { id_daftar: 'GAMA-2026-0892', tanggal_daftar: '2026-11-22T09:30:00Z', id_siswa: 'USR-0004', id_kelas: 'KLS-DGM', bukti_bayar_url: '', nominal: 1500000, status_verifikasi: 'Lunas', catatan_admin: 'Lunas tunai' },
      { id_daftar: 'GAMA-2026-0893', tanggal_daftar: '2026-11-25T14:10:00Z', id_siswa: 'USR-0005', id_kelas: 'KLS-TKJ', bukti_bayar_url: '', nominal: 1850000, status_verifikasi: 'Menunggu', catatan_admin: 'Menunggu cek mutasi bank' },
      { id_daftar: 'GAMA-2026-0894', tanggal_daftar: '2026-11-28T17:45:00Z', id_siswa: 'USR-0006', id_kelas: 'KLS-APB', bukti_bayar_url: '', nominal: 1250000, status_verifikasi: 'Lunas', catatan_admin: 'Terverifikasi' }
    ],
    attendance: [
      { id_absen: 'ABS-1', tanggal_waktu: '2026-11-24', id_kelas: 'KLS-DGM', pertemuan_ke: 1, id_siswa: 'USR-0003', status_hadir: 'Hadir', catatan_instruktur: 'Tepat waktu, tugas lengkap' },
      { id_absen: 'ABS-2', tanggal_waktu: '2026-11-24', id_kelas: 'KLS-DGM', pertemuan_ke: 1, id_siswa: 'USR-0004', status_hadir: 'Hadir', catatan_instruktur: 'Aktif diskusi' }
    ],
    materials: [
      { id_materi: 'MAT-0001', id_kelas: 'KLS-DGM', urutan_bab: 1, judul_materi: 'Handbook Prinsip Desain & Tipografi Modern', deskripsi: 'Dokumen pegangan siswa mengenai skala hierarki huruf & grid.', tipe_materi: 'PDF', url_materi: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
      { id_materi: 'MAT-0002', id_kelas: 'KLS-DGM', urutan_bab: 2, judul_materi: 'Mastering Pen Tool & Konstruksi Grid Logo Vektor', deskripsi: 'Video tutorial interaktif 45 menit praktik logo UMKM.', tipe_materi: 'Video YouTube', url_materi: 'https://www.youtube.com/watch?v=YqQx75OPRa0' },
      { id_materi: 'MAT-0003', id_kelas: 'KLS-APB', urutan_bab: 1, judul_materi: 'Rumus Excel Perkantoran & Pivot Table', deskripsi: 'Latihan studi kasus laporan keuangan dan rekap data.', tipe_materi: 'Link', url_materi: 'https://support.microsoft.com/excel' }
    ],
    tasks: [
      { id_tugas: 'TGS-0001', id_kelas: 'KLS-DGM', id_siswa: 'USR-0003', judul_tugas: 'Proyek 1: Redesign Logo UMKM & Brand Guideline', url_jawaban: 'https://drive.google.com', nilai_angka: 92, predikat: 'Sangat Baik (A)', feedback_instruktur: 'Proporsi grid dan pemilihan palet warna sangat kuat.' },
      { id_tugas: 'TGS-0002', id_kelas: 'KLS-DGM', id_siswa: 'USR-0004', judul_tugas: 'Proyek 1: Redesign Logo UMKM & Brand Guideline', url_jawaban: 'https://drive.google.com', nilai_angka: 88, predikat: 'Baik (B)', feedback_instruktur: 'Tipografi rapi, tingkatkan kontras pada versi cetak.' }
    ],
    certificates: [
      { no_sertifikat: 'GAMA-KLSD-2026-001', id_siswa: 'USR-0003', id_kelas: 'KLS-DGM', tanggal_terbit: '01 Desember 2026', nilai_akhir: 92, predikat_lulus: 'Sangat Baik (A)', url_pdf_sertifikat: '#', kode_verifikasi_qr: 'QR-GAMA001' }
    ]
  };
}

// =========================================================================
// API HELPER (TIMEOUT, AUTO-RETRY GET, ANTI-CORS TEXT/PLAIN)
// =========================================================================
async function fetchWithTimeout(url, options = {}, timeoutMs = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Koneksi server timeout. Coba ulangi.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function apiGet(action, params = {}, retry = 1) {
  if (IS_DEMO_MODE) return demoApiHandler('GET', action, params);
  const qs = new URLSearchParams(Object.assign({ action }, params)).toString();
  try {
    return await fetchWithTimeout(`${GAS_URL}?${qs}`);
  } catch (err) {
    if (retry > 0) return apiGet(action, params, retry - 1);
    return { success: false, message: err.message || 'Gagal terhubung ke server.' };
  }
}

async function apiPost(action, data = {}) {
  if (IS_DEMO_MODE) return demoApiHandler('POST', action, data);
  try {
    const json = await fetchWithTimeout(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, token: state.token, data })
    });
    if (json.unauthorized) {
      logoutLocal();
      showToast('Sesi berakhir, silakan masuk kembali.', 'warning');
    }
    return json;
  } catch (err) {
    return { success: false, message: err.message || 'Gagal mengirim data ke server.' };
  }
}

async function demoApiHandler(method, action, payload) {
  if (!state.data) state.data = createDemoDataset();
  await new Promise(r => setTimeout(r, 90));

  if (action === 'getPublicData') {
    const programs = state.data.programs.map(p => ({
      ...p,
      terdaftar: state.data.registrations.filter(r => r.id_kelas === p.id_kelas && r.status_verifikasi !== 'Ditolak').length
    }));
    return { success: true, data: { settings: state.data.settings, programs } };
  }
  if (action === 'login') {
    const u = state.data.users.find(x => x.username_email.toLowerCase() === String(payload.email).toLowerCase());
    if (!u) return { success: false, message: 'Gunakan tombol Demo Cepat atau email terdaftar.' };
    return { success: true, token: 'DEMO_GAMA_' + u.role, user: u };
  }
  if (action === 'getBootstrap') return { success: true, data: state.data };
  if (action === 'registerPublic') {
    const newUid = 'USR-' + String(state.data.users.length + 1).padStart(4, '0');
    state.data.users.push({ id_user: newUid, nama_lengkap: payload.nama_lengkap, username_email: payload.email, no_wa: payload.no_wa, role: 'Siswa', status_akun: 'Aktif' });
    const regId = 'GAMA-2026-' + String(895 + state.data.registrations.length);
    const prog = state.data.programs.find(p => p.id_kelas === payload.id_kelas) || { biaya: 0 };
    state.data.registrations.unshift({
      id_daftar: regId, tanggal_daftar: new Date().toISOString(), id_siswa: newUid, id_kelas: payload.id_kelas,
      bukti_bayar_url: payload.bukti_base64 || '', nominal: prog.biaya, status_verifikasi: 'Menunggu', catatan_admin: 'Pendaftaran online (Demo)'
    });
    return { success: true, message: 'Pendaftaran berhasil! No. Registrasi: ' + regId, data: { id_daftar: regId } };
  }
  if (action === 'verifyRegistration') {
    const r = state.data.registrations.find(x => x.id_daftar === payload.id_daftar);
    if (r) { r.status_verifikasi = payload.status_verifikasi; r.catatan_admin = payload.catatan_admin; }
    return { success: true, message: 'Status diperbarui menjadi ' + payload.status_verifikasi };
  }
  if (action === 'saveAttendanceBatch') {
    state.data.attendance = state.data.attendance.filter(a => !(a.id_kelas === payload.id_kelas && Number(a.pertemuan_ke) === Number(payload.pertemuan_ke)));
    payload.entries.forEach(en => {
      state.data.attendance.push({
        id_absen: 'ABS-' + Date.now() + Math.random(), tanggal_waktu: payload.tanggal,
        id_kelas: payload.id_kelas, pertemuan_ke: Number(payload.pertemuan_ke), id_siswa: en.id_siswa,
        status_hadir: en.status_hadir, catatan_instruktur: en.catatan_instruktur
      });
    });
    return { success: true, message: 'Presensi Pertemuan ke-' + payload.pertemuan_ke + ' tersimpan!' };
  }
  if (action === 'saveMaterial') {
    const id = 'MAT-' + String(state.data.materials.length + 1).padStart(4, '0');
    state.data.materials.push({ ...payload, id_materi: id, url_materi: payload.url_materi || '#' });
    return { success: true, message: 'Materi baru ditambahkan.' };
  }
  if (action === 'deleteMaterial') {
    state.data.materials = state.data.materials.filter(m => m.id_materi !== payload.id_materi);
    return { success: true, message: 'Materi dihapus.' };
  }
  if (action === 'submitTask') {
    state.data.tasks.unshift({
      id_tugas: 'TGS-' + Date.now(), id_kelas: payload.id_kelas, id_siswa: state.user.id_user,
      judul_tugas: payload.judul_tugas, url_jawaban: payload.url_jawaban || '#', nilai_angka: '', predikat: 'Belum Dinilai', feedback_instruktur: ''
    });
    return { success: true, message: 'Tugas berhasil dikumpulkan!' };
  }
  if (action === 'saveGradesBatch') {
    payload.items.forEach(it => {
      const t = state.data.tasks.find(x => x.id_tugas === it.id_tugas);
      if (t) {
        const s = Number(it.nilai_angka);
        t.nilai_angka = s;
        t.predikat = s >= 90 ? 'Sangat Baik (A)' : s >= 80 ? 'Baik (B)' : s >= 70 ? 'Cukup (C)' : 'Belum Lulus';
        t.feedback_instruktur = it.feedback_instruktur;
      }
    });
    return { success: true, message: 'Semua nilai tersimpan!' };
  }
  if (action === 'generateCertificate') {
    const seq = String(state.data.certificates.length + 1).padStart(3, '0');
    const no = (state.data.settings.format_no_sertifikat || 'GAMA-{KODE}-{TAHUN}-{URUT}')
      .replace('{KODE}', payload.id_kelas.replace(/[^A-Z0-9]/gi, '').slice(0, 4))
      .replace('{TAHUN}', new Date().getFullYear())
      .replace('{URUT}', seq);
    const cert = {
      no_sertifikat: no, id_siswa: payload.id_siswa, id_kelas: payload.id_kelas,
      tanggal_terbit: formatDateId(new Date()), nilai_akhir: payload.nilai_akhir,
      predikat_lulus: payload.predikat_lulus, url_pdf_sertifikat: '#', kode_verifikasi_qr: 'QR-' + seq + 'GAMA'
    };
    state.data.certificates.unshift(cert);
    return { success: true, message: 'Sertifikat ' + no + ' diterbitkan!', data: cert };
  }
  if (action === 'verifyCertificate') {
    const q = String(payload.code || '').trim().toLowerCase();
    const c = state.data.certificates.find(x => x.no_sertifikat.toLowerCase() === q || x.kode_verifikasi_qr.toLowerCase() === q);
    if (!c) return { success: false, message: 'Nomor sertifikat tidak ditemukan di arsip LKP Gama.' };
    const u = state.data.users.find(x => x.id_user === c.id_siswa) || {};
    const p = state.data.programs.find(x => x.id_kelas === c.id_kelas) || {};
    return {
      success: true,
      data: {
        ...c, nama_siswa: u.nama_lengkap, nama_program: p.nama_program, total_jp: p.total_jp,
        nama_lkp: state.data.settings.nama_lkp, akreditasi: state.data.settings.akreditasi, nama_pimpinan: state.data.settings.nama_pimpinan
      }
    };
  }
  if (action === 'saveSettings') {
    state.data.settings = { ...state.data.settings, ...payload };
    if (payload.logo_base64) state.data.settings.logo_url = payload.logo_base64;
    if (payload.ttd_base64) state.data.settings.ttd_url = payload.ttd_base64;
    return { success: true, message: 'Profil LKP Gama disimpan.' };
  }
  if (action === 'saveProgram') {
    const idx = state.data.programs.findIndex(p => p.id_kelas === payload.id_kelas);
    if (idx >= 0) state.data.programs[idx] = { ...state.data.programs[idx], ...payload };
    else state.data.programs.push({ ...payload, id_kelas: 'KLS-' + String(state.data.programs.length + 1).padStart(3, '0') });
    return { success: true, message: 'Program pelatihan tersimpan.' };
  }
  if (action === 'saveUser') {
    const u = state.data.users.find(x => x.id_user === payload.id_user);
    if (u) Object.assign(u, payload);
    else state.data.users.push({ ...payload, id_user: 'USR-' + String(state.data.users.length + 1).padStart(4, '0'), status_akun: 'Aktif' });
    return { success: true, message: 'Data pengguna tersimpan.' };
  }
  return { success: true };
}

// =========================================================================
// UTILITIES
// =========================================================================
function showToast(message, type = 'success') {
  const colors = {
    success: 'border-l-4 border-emerald-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100',
    error: 'border-l-4 border-red-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100',
    warning: 'border-l-4 border-amber-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100'
  };
  const el = document.createElement('div');
  el.className = `${colors[type] || colors.success} px-4 py-3 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 text-sm font-medium flex items-center justify-between gap-3 fade-in`;
  el.innerHTML = `<span>${escapeHtml(message)}</span><button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-600">&times;</button>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

function setLoading(show, text = 'Memproses data...') {
  const el = document.getElementById('global-loader');
  document.getElementById('loader-text').textContent = text;
  el.classList.toggle('hidden', !show);
  el.classList.toggle('flex', show);
}

function setSyncing(show, text = 'Menyinkronkan...') {
  const el = document.getElementById('sync-pill');
  document.getElementById('sync-pill-text').textContent = text;
  el.classList.toggle('hidden', !show);
  el.classList.toggle('flex', show);
}

function openModal(html, maxWidth = 'max-w-2xl') {
  const root = document.getElementById('modal-root');
  const card = document.getElementById('modal-card');
  card.className = `bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full ${maxWidth} overflow-y-auto my-auto max-h-[92vh] fade-in`;
  card.innerHTML = html;
  root.classList.remove('hidden');
  root.classList.add('flex');
  lucide.createIcons();
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.classList.remove('flex');
}

function toggleTheme() {
  state.darkMode = !state.darkMode;
  localStorage.setItem(STORAGE_KEYS.THEME, state.darkMode ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', state.darkMode);
  state.shellMounted = '';
  render();
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function formatRp(num) { return 'Rp ' + Number(num || 0).toLocaleString('id-ID'); }

function formatDateId(val) {
  if (!val) return '-';
  const d = new Date(val);
  return isNaN(d.getTime()) ? String(val) : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function initials(name) {
  return String(name || 'G').split(' ').slice(0, 2).map(s => s[0] || '').join('').toUpperCase();
}

function getUserName(id) {
  const u = (state.data?.users || []).find(x => x.id_user === id);
  return u ? u.nama_lengkap : id;
}

function getUserObj(id) { return (state.data?.users || []).find(x => x.id_user === id) || {}; }
function getProgramObj(id) { return (state.data?.programs || []).find(x => x.id_kelas === id) || {}; }

function openWhatsApp(phone, message) {
  const clean = String(phone || state.data?.settings?.no_wa || '6281234567890').replace(/[^0-9]/g, '');
  const normalized = clean.startsWith('0') ? '62' + clean.slice(1) : clean;
  window.open(`https://wa.me/${normalized}?text=${encodeURIComponent(message)}`, '_blank');
}

function compressImageFile(file, maxWidth = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      return reader.readAsDataURL(file);
    }
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function exportToExcel(rows, fileName = 'Laporan_LKP_Gama.xlsx') {
  if (!rows || !rows.length) return showToast('Tidak ada data untuk diekspor.', 'warning');
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  XLSX.writeFile(wb, fileName);
  showToast('File Excel berhasil diunduh!');
}

function printOfficialReport(title, columns, rows) {
  const s = state.data?.settings || {};
  document.getElementById('print-area').innerHTML = `
    <div style="border-bottom: 3px double #1E40AF; padding-bottom: 10px; margin-bottom: 16px; text-align:center;">
      ${s.logo_url ? `<img src="${s.logo_url}" style="height:44px;margin:0 auto 6px;" />` : ''}
      <h2 style="margin:0; font-size:18px; color:#1E40AF;">${escapeHtml(s.nama_lkp || 'LKP Gama')}</h2>
      <p style="margin:2px 0; font-size:11px; color:#475569;">${escapeHtml(s.akreditasi || '')} • NPSN: ${escapeHtml(s.npsn || '-')} • ${escapeHtml(s.alamat || '')}</p>
    </div>
    <h3 style="margin:0 0 6px; font-size:14px;">${escapeHtml(title)}</h3>
    <p style="margin:0 0 12px; font-size:11px; color:#475569;">Dicetak: ${new Date().toLocaleString('id-ID')} • Lisensi Sistem: ${APP_LICENSE}</p>
    <table>
      <thead><tr>${columns.map(c => `<th>${escapeHtml(c.label)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${columns.map(c => `<td>${escapeHtml(r[c.key] ?? '-')}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <div style="margin-top:32px; text-align:right; font-size:12px;">
      <div>Kepala Lembaga,</div>
      ${s.ttd_url ? `<img src="${s.ttd_url}" style="height:46px;margin:4px 0 4px auto;" />` : `<div style="height:48px;"></div>`}
      <div style="font-weight:700; text-decoration:underline;">${escapeHtml(s.nama_pimpinan || '')}</div>
      <div style="font-size:10px;">NIP/NRP: ${escapeHtml(s.nip_pimpinan || '')}</div>
    </div>
  `;
  window.print();
}

function onSearchDebounced(val, target = 'app') {
  state.searchQuery = val;
  clearTimeout(_searchTimer);
  _searchTimer = setTimeout(() => {
    if (target === 'catalog') {
      const grid = document.getElementById('catalog-grid');
      if (grid) { grid.innerHTML = renderCatalogCards(); lucide.createIcons(); }
    } else {
      renderActiveOnly();
    }
  }, 180);
}

// =========================================================================
// NAVIGASI SPA & SWR DATA LOADER
// =========================================================================
async function navigate(view) {
  if (state.attQrTimer) { clearInterval(state.attQrTimer); state.attQrTimer = null; }
  state.view = view;
  state.searchQuery = '';
  state.filterStatus = 'Semua';

  const searchBox = document.getElementById('global-search-input');
  if (searchBox) searchBox.value = '';

  const isAppView = ['dashboard', 'registrations', 'attendance', 'lms', 'certificates', 'settings'].includes(view);
  if (isAppView && !state.user) {
    state.view = 'login';
    render();
    return;
  }

  // Render INSTANT dari state / cache lokal terlebih dahulu (0ms)
  if (isAppView && (!state.data || !state.data.users)) {
    const cached = readLocalCache(STORAGE_KEYS.BOOT_CACHE);
    if (cached) {
      state.data = cached;
      initDefaultSelectors();
      render();
      loadBootstrap(true); // background refresh
    } else {
      await loadBootstrap(false);
      render();
    }
  } else if (!isAppView && !state.data) {
    const cachedPub = readLocalCache(STORAGE_KEYS.PUBLIC_CACHE);
    if (cachedPub) {
      state.data = cachedPub;
      render();
      loadPublic(true);
    } else {
      await loadPublic(false);
      render();
    }
  } else {
    render();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initDefaultSelectors() {
  const progs = state.data?.programs || [];
  if (!state.attClassId && progs.length) state.attClassId = progs[0].id_kelas;
  if (!state.lmsClassId && progs.length) state.lmsClassId = progs[0].id_kelas;
}

async function loadPublic(silent = false) {
  if (silent) setSyncing(true, 'Memperbarui katalog...');
  else setLoading(true, 'Memuat portal LKP Gama...');
  try {
    const res = await apiGet('getPublicData');
    if (res.success) {
      state.data = Object.assign(state.data || {}, res.data);
      saveLocalCache(STORAGE_KEYS.PUBLIC_CACHE, res.data);
      if (silent && (state.view === 'catalog' || state.view === 'login')) {
        state.shellMounted = '';
        render();
      }
    }
  } finally {
    if (silent) setSyncing(false);
    else setLoading(false);
  }
}

async function loadBootstrap(silent = false) {
  if (silent) setSyncing(true, 'Menyinkronkan data...');
  else setLoading(true, 'Memuat data SIM-LKP Gama...');
  try {
    const res = await apiPost('getBootstrap');
    if (res.success) {
      state.data = res.data;
      initDefaultSelectors();
      saveLocalCache(STORAGE_KEYS.BOOT_CACHE, res.data);
      if (silent && state.shellMounted === 'app') renderActiveOnly();
    } else if (!silent) {
      showToast(res.message || 'Gagal memuat data.', 'error');
    }
  } finally {
    if (silent) setSyncing(false);
    else setLoading(false);
  }
}

function logoutLocal() {
  if (state.token && !IS_DEMO_MODE) apiPost('logout').catch(() => {});
  state.token = '';
  state.user = null;
  state.shellMounted = '';
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.BOOT_CACHE);
  state.view = 'login';
  render();
}

// =========================================================================
// MASTER RENDERER (PARTIAL DOM UPDATE TANPA FLICKER)
// =========================================================================
function destroyCharts() {
  state.charts.forEach(c => c.destroy());
  state.charts = [];
}

function render() {
  const root = document.getElementById('app');
  const isAppView = ['dashboard', 'registrations', 'attendance', 'lms', 'certificates', 'settings'].includes(state.view);

  if (isAppView) {
    if (state.shellMounted !== 'app') {
      destroyCharts();
      root.innerHTML = renderAppShell(renderActiveModule());
      state.shellMounted = 'app';
      if (state.view === 'dashboard') initDashboardCharts();
      lucide.createIcons();
    } else {
      updateNavHighlight();
      renderActiveOnly();
    }
    return;
  }

  destroyCharts();
  state.shellMounted = state.view;
  if (state.view === 'login') {
    root.innerHTML = renderLoginView();
  } else if (state.view === 'catalog') {
    root.innerHTML = renderPublicNavbar() + renderCatalogView() + renderPublicFooter();
  } else if (state.view === 'verify') {
    root.innerHTML = renderPublicNavbar() + renderVerifyView() + renderPublicFooter();
  }
  lucide.createIcons();
}

function updateNavHighlight() {
  document.querySelectorAll('[data-nav-id]').forEach(btn => {
    const active = btn.dataset.navId === state.view;
    if (btn.classList.contains('nav-item')) {
      btn.classList.toggle('active', active);
    } else {
      btn.classList.toggle('text-brand-700', active);
      btn.classList.toggle('dark:text-blue-400', active);
      btn.classList.toggle('font-bold', active);
      btn.classList.toggle('text-slate-500', !active);
    }
  });
}

function renderActiveOnly() {
  destroyCharts();
  const el = document.getElementById('main-content');
  if (!el) { state.shellMounted = ''; return render(); }
  el.innerHTML = `<div class="fade-in">${renderActiveModule()}</div>`;
  if (state.view === 'dashboard') initDashboardCharts();
  lucide.createIcons();
}

function renderActiveModule() {
  switch (state.view) {
    case 'dashboard': return renderDashboardView();
    case 'registrations': return renderRegistrationsView();
    case 'attendance': return renderAttendanceView();
    case 'lms': return renderLmsView();
    case 'certificates': return renderCertificatesView();
    case 'settings': return renderSettingsView();
    default: return renderDashboardView();
  }
}

function renderBrandLogo(sizeClass = 'w-9 h-9') {
  const logo = state.data?.settings?.logo_url;
  if (logo) return `<img src="${escapeHtml(logo)}" alt="Logo LKP Gama" class="${sizeClass} rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-white" />`;
  return `<div class="${sizeClass} rounded-lg bg-brand-700 text-white flex items-center justify-center font-display font-extrabold shadow">G</div>`;
}

function renderPublicNavbar() {
  const s = state.data?.settings || { nama_lkp: 'LKP Gama' };
  return `
    <header class="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <button onclick="navigate('catalog')" class="flex items-center gap-2.5 text-left">
          ${renderBrandLogo('w-9 h-9')}
          <div>
            <div class="font-display font-bold text-sm leading-tight text-brand-700 dark:text-blue-400">SIM-${escapeHtml(s.nama_lkp || 'LKP Gama')}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">Lembaga Kursus &amp; Pelatihan</div>
          </div>
        </button>
        <div class="flex items-center gap-2">
          <button onclick="navigate('catalog')" class="hidden sm:inline-flex btn-outline text-xs py-1.5">Katalog Kursus</button>
          <button onclick="navigate('verify')" class="btn-outline text-xs py-1.5"><i data-lucide="qr-code" class="w-4 h-4"></i> <span class="hidden xs:inline">Verifikasi QR</span></button>
          <button onclick="toggleTheme()" class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800" title="Mode Gelap/Terang">
            <i data-lucide="${state.darkMode ? 'sun' : 'moon'}" class="w-4 h-4"></i>
          </button>
          ${state.user
            ? `<button onclick="navigate('dashboard')" class="btn-primary text-xs py-2">Dashboard</button>`
            : `<button onclick="navigate('login')" class="btn-primary text-xs py-2"><i data-lucide="log-in" class="w-4 h-4"></i> Masuk</button>`
          }
        </div>
      </div>
    </header>
  `;
}

function renderPublicFooter() {
  return `
    <footer class="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>&copy; ${new Date().getFullYear()} <strong>LKP Gama</strong> — Sistem Informasi Manajemen Pelatihan Vokasi.</span>
        <span class="font-semibold text-brand-700 dark:text-blue-400">Lisensi Resmi: ${APP_LICENSE}</span>
      </div>
    </footer>
  `;
}

function renderAppShell(contentHtml) {
  const s = state.data?.settings || {};
  const role = state.user?.role || 'Siswa';
  const menuGroups = [
    { label: 'UTAMA', items: [{ id: 'dashboard', label: 'Dashboard Analitik', icon: 'layout-dashboard', roles: ['Admin', 'Instruktur', 'Siswa'] }] },
    {
      label: 'AKADEMIK & SISWA',
      items: [
        { id: 'registrations', label: 'Pendaftaran & Biaya', icon: 'credit-card', roles: ['Admin', 'Siswa'] },
        { id: 'attendance', label: 'Presensi Digital', icon: 'clipboard-check', roles: ['Admin', 'Instruktur', 'Siswa'] },
        { id: 'lms', label: 'LMS & Modul', icon: 'book-open', roles: ['Admin', 'Instruktur', 'Siswa'] }
      ]
    },
    { label: 'KELULUSAN', items: [{ id: 'certificates', label: 'Sertifikat & Arsip', icon: 'award', roles: ['Admin', 'Instruktur', 'Siswa'] }] },
    { label: 'PENGATURAN', items: [{ id: 'settings', label: 'Profil & Pengguna', icon: 'settings', roles: ['Admin'] }] },
    {
      label: 'PORTAL PUBLIK',
      items: [
        { id: 'catalog', label: 'Katalog Kursus', icon: 'store', roles: ['Admin', 'Instruktur', 'Siswa'] },
        { id: 'verify', label: 'Verifikasi QR', icon: 'qr-code', roles: ['Admin', 'Instruktur', 'Siswa'] }
      ]
    }
  ];

  const mobileTabs = [
    { id: 'dashboard', label: 'Beranda', icon: 'layout-dashboard' },
    { id: 'attendance', label: 'Presensi', icon: 'clipboard-check' },
    { id: 'lms', label: 'Materi', icon: 'book-open' },
    { id: 'certificates', label: 'Sertifikat', icon: 'award' },
    { id: role === 'Admin' ? 'settings' : 'registrations', label: role === 'Admin' ? 'Pengaturan' : 'Daftar', icon: role === 'Admin' ? 'settings' : 'credit-card' }
  ];

  return `
    <div class="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A]">
      <!-- Desktop Sidebar -->
      <aside class="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        <div class="p-4 border-b border-slate-200 dark:border-slate-800">
          <div class="flex items-center gap-2.5">
            ${renderBrandLogo('w-10 h-10')}
            <div class="min-w-0">
              <div class="font-display font-bold text-sm text-brand-700 dark:text-blue-400 truncate">SIM-${escapeHtml(s.nama_lkp || 'LKP Gama')}</div>
              <div class="text-[11px] text-slate-500 truncate">Portal Akademik Terpadu</div>
            </div>
          </div>
          <div class="mt-3 px-2.5 py-1 rounded-md bg-brand-50 dark:bg-blue-950/60 text-brand-700 dark:text-blue-300 text-[10px] font-semibold truncate">
            ${escapeHtml(s.akreditasi || 'BAN-PAUD & PNF')}
          </div>
        </div>
        <nav class="flex-1 overflow-y-auto p-3 space-y-4">
          ${menuGroups.map(g => {
            const visible = g.items.filter(i => i.roles.includes(role));
            if (!visible.length) return '';
            return `
              <div>
                <div class="px-2.5 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400">${g.label}</div>
                <div class="space-y-1">
                  ${visible.map(it => `
                    <button data-nav-id="${it.id}" onclick="navigate('${it.id}')" class="nav-item ${state.view === it.id ? 'active' : ''}">
                      <i data-lucide="${it.icon}" class="w-4 h-4 shrink-0"></i>
                      <span class="truncate">${it.label}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </nav>
        <div class="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          ${IS_DEMO_MODE ? `<div class="text-[11px] px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-medium">Mode Demo Lokal Aktif</div>` : ''}
          <button onclick="loadBootstrap(true)" class="w-full btn-outline text-xs py-1.5 justify-between">
            <span class="flex items-center gap-2"><i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-brand-700 dark:text-blue-400"></i> Sinkronkan Data</span>
            <span class="text-[10px] text-emerald-600 font-bold">LIVE</span>
          </button>
          <button onclick="openWhatsApp('${escapeHtml(s.no_wa)}','Halo Admin LKP Gama, saya butuh bantuan SIM-LKP.')" class="w-full btn-outline text-xs py-1.5 justify-between">
            <span class="flex items-center gap-2"><i data-lucide="message-circle" class="w-4 h-4 text-emerald-600"></i> Bantuan WA</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
          <button onclick="logoutLocal()" class="w-full text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i> Keluar Akun
          </button>
          <div class="pt-1 text-center text-[10px] text-slate-400">Lisensi Resmi: <strong class="text-slate-600 dark:text-slate-300">${APP_LICENSE}</strong></div>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        <header class="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 flex-1 max-w-md">
            <div class="lg:hidden">${renderBrandLogo('w-8 h-8')}</div>
            <div class="relative flex-1">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input id="global-search-input" type="text" value="${escapeHtml(state.searchQuery)}" oninput="onSearchDebounced(this.value,'app')" placeholder="Cari siswa, program, sertifikat..." class="input-ui pl-9 py-1.5 text-xs bg-slate-50 dark:bg-slate-800" />
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="hidden sm:inline-flex badge ${role === 'Admin' ? 'badge-green' : role === 'Instruktur' ? 'badge-blue' : 'badge-slate'}">${escapeHtml(role)}</span>
            <button onclick="loadBootstrap(true)" class="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700" title="Sinkronkan"><i data-lucide="refresh-cw" class="w-4 h-4"></i></button>
            <button onclick="toggleTheme()" class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800" title="Ganti Tema">
              <i data-lucide="${state.darkMode ? 'sun' : 'moon'}" class="w-4 h-4"></i>
            </button>
            <div class="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
              <div class="hidden md:block text-right">
                <div class="text-xs font-bold leading-tight">${escapeHtml(state.user?.nama_lengkap)}</div>
                <div class="text-[10px] text-slate-500">${escapeHtml(state.user?.username_email)}</div>
              </div>
              <div class="w-8 h-8 rounded-full bg-brand-700 text-white text-xs font-bold flex items-center justify-center">${initials(state.user?.nama_lengkap)}</div>
            </div>
            <button onclick="logoutLocal()" class="lg:hidden p-2 text-red-600" title="Keluar"><i data-lucide="log-out" class="w-4 h-4"></i></button>
          </div>
        </header>

        <main id="main-content" class="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          <div class="fade-in">${contentHtml}</div>
        </main>
      </div>

      <!-- Mobile Bottom Navigation -->
      <nav class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 px-2 pt-1.5 mobile-safe-nav grid grid-cols-5 gap-1">
        ${mobileTabs.map(t => `
          <button data-nav-id="${t.id}" onclick="navigate('${t.id}')" class="flex flex-col items-center justify-center py-1 rounded-lg ${state.view === t.id ? 'text-brand-700 dark:text-blue-400 font-bold' : 'text-slate-500 dark:text-slate-400'}">
            <i data-lucide="${t.icon}" class="w-5 h-5"></i>
            <span class="text-[10px] mt-0.5">${t.label}</span>
          </button>
        `).join('')}
      </nav>
    </div>
  `;
}

// =========================================================================
// 1. LOGIN MULTI-ROLE
// =========================================================================
function renderLoginView() {
  const roleCards = [
    { role: 'Admin', title: 'Admin / Pimpinan', desc: 'Kelola data, bayar, modul & sertifikat', icon: 'shield-check', email: 'admin@lkp-gama.com', pass: 'admin2026' },
    { role: 'Instruktur', title: 'Instruktur Vokasi', desc: 'Presensi, materi LMS, tugas & nilai', icon: 'presentation', email: 'instruktur@lkp-gama.com', pass: 'instruktur2026' },
    { role: 'Siswa', title: 'Peserta Didik', desc: 'Jadwal kursus, materi & sertifikat QR', icon: 'graduation-cap', email: 'siswa@lkp-gama.com', pass: 'siswa2026' }
  ];
  const activeCard = roleCards.find(c => c.role === state.loginRoleTab) || roleCards[0];

  return `
    <div class="min-h-screen flex flex-col">
      ${renderPublicNavbar()}
      <div class="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div class="w-full max-w-5xl grid lg:grid-cols-12 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 fade-in">
          <div class="lg:col-span-5 bg-gradient-to-br from-[#1E3A8A] via-[#1E40AF] to-[#059669] text-white p-8 flex flex-col justify-between">
            <div>
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <span class="w-2 h-2 rounded-full bg-emerald-400"></span> SIM-LKP Gama • Cepat &amp; Terintegrasi
              </span>
              <h1 class="font-display font-extrabold text-2xl lg:text-3xl mt-5 leading-tight">
                Gerbang Akses Terpadu Akademik, Vokasi &amp; Sertifikasi
              </h1>
              <p class="text-sm text-blue-100 mt-3 leading-relaxed">
                Platform operasional digital resmi <strong>LKP Gama</strong> untuk pendaftaran daring, presensi QR dinamis, LMS, hingga sertifikat PDF ber-QR Code.
              </p>
              <div class="mt-6 space-y-3">
                <div class="bg-white/10 rounded-xl p-3.5 text-xs">
                  <div class="font-bold">Terakreditasi BAN-PAUD &amp; PNF</div>
                  <div class="text-blue-100 mt-0.5">Penyimpanan arsip terpusat aman di Google Drive.</div>
                </div>
                <div class="bg-white/10 rounded-xl p-3.5 text-xs">
                  <div class="font-bold">Multi-Role &amp; e-Sertifikat QR Instan</div>
                  <div class="text-blue-100 mt-0.5">Validasi keaslian dokumen publik secara real-time.</div>
                </div>
              </div>
            </div>
            <div class="pt-6 mt-6 border-t border-white/20 flex items-center justify-between text-[11px] text-blue-100">
              <span>LKP Gama Official System</span>
              <span class="font-bold text-white">Lisensi: ${APP_LICENSE}</span>
            </div>
          </div>

          <div class="lg:col-span-7 p-6 lg:p-10 flex flex-col justify-center">
            <div class="text-[11px] font-bold tracking-wider text-brand-700 dark:text-blue-400">AUTENTIKASI SISTEM SIM-LKP GAMA</div>
            <h2 class="font-display font-extrabold text-2xl mt-1">Selamat Datang di LKP Gama</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Pilih peran akun Anda dan masukkan kredensial resmi lembaga.</p>

            <div class="grid grid-cols-3 gap-2.5 mt-5">
              ${roleCards.map(c => `
                <button type="button" onclick="selectLoginRole('${c.role}','${c.email}','${c.pass}')"
                  class="text-left p-3 rounded-xl border transition-all ${state.loginRoleTab === c.role ? 'border-brand-700 bg-brand-50/70 dark:bg-blue-950/40 ring-1 ring-brand-700' : 'border-slate-200 dark:border-slate-700 hover:border-brand-600'}">
                  <i data-lucide="${c.icon}" class="w-4 h-4 ${state.loginRoleTab === c.role ? 'text-brand-700 dark:text-blue-400' : 'text-slate-400'}"></i>
                  <div class="font-bold text-xs mt-1.5">${c.title}</div>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block mt-0.5">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <form onsubmit="handleLoginSubmit(event)" class="mt-5 space-y-4">
              <div>
                <label class="block text-xs font-semibold mb-1.5">Email Lembaga / Username</label>
                <input id="login-email" type="email" required value="${activeCard.email}" class="input-ui" placeholder="nama@lkp-gama.com" />
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1.5">Kata Sandi</label>
                <div class="relative">
                  <input id="login-password" type="password" required value="${activeCard.pass}" class="input-ui pr-10" placeholder="••••••••" />
                  <button type="button" onclick="togglePasswordVisibility('login-password')" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <i data-lucide="eye" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
              <button type="submit" class="btn-primary w-full py-3">
                <span>Masuk ke Dashboard LKP Gama</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </form>

            <div class="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 rounded-xl">
              <div class="text-xs">
                <div class="font-bold text-emerald-800 dark:text-emerald-300">Calon peserta didik baru?</div>
                <div class="text-slate-600 dark:text-slate-400">Lihat katalog program vokasi dan daftar online sekarang.</div>
              </div>
              <button onclick="navigate('catalog')" class="btn-emerald text-xs shrink-0"><i data-lucide="user-plus" class="w-4 h-4"></i> Daftar Kursus Online</button>
            </div>
          </div>
        </div>
      </div>
      ${renderPublicFooter()}
    </div>
  `;
}

function selectLoginRole(role, email, pass) {
  state.loginRoleTab = role;
  render();
  const em = document.getElementById('login-email');
  const pw = document.getElementById('login-password');
  if (em) em.value = email;
  if (pw) pw.value = pass;
}

function togglePasswordVisibility(id) {
  const input = document.getElementById(id);
  if (input) input.type = input.type === 'password' ? 'text' : 'password';
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  setLoading(true, 'Memverifikasi akun LKP Gama...');
  try {
    const res = await apiPost('login', { email, password });
    if (!res.success) return showToast(res.message || 'Login gagal.', 'error');
    state.token = res.token;
    state.user = res.user;
    localStorage.setItem(STORAGE_KEYS.TOKEN, res.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.user));
    showToast('Selamat datang, ' + res.user.nama_lengkap + '!');
    await loadBootstrap(false);
    state.shellMounted = '';
    state.view = 'dashboard';
    render();
  } finally {
    setLoading(false);
  }
}

// =========================================================================
// 2. KATALOG KURSUS & PENDAFTARAN ONLINE (PUBLIK)
// =========================================================================
function renderCatalogCards() {
  const programs = (state.data?.programs || []).filter(p => p.status !== 'Selesai');
  const q = state.searchQuery.toLowerCase();
  const filtered = programs.filter(p => (p.nama_program + ' ' + p.deskripsi).toLowerCase().includes(q));
  if (!filtered.length) return `<div class="col-span-full card-ui p-8 text-center text-xs text-slate-500">Program tidak ditemukan.</div>`;
  return filtered.map(p => {
    const pct = Math.min(100, Math.round(((p.terdaftar || 8) / (p.kuota || 25)) * 100));
    return `
      <div class="card-ui card-hover p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2">
            <span class="badge badge-green">${p.total_jp} JP • Vokasi</span>
            <span class="badge badge-blue">${escapeHtml(p.status)}</span>
          </div>
          <h3 class="font-display font-bold text-base mt-3">${escapeHtml(p.nama_program)}</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">${escapeHtml(p.deskripsi)}</p>
          <div class="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div class="flex items-center gap-2"><i data-lucide="user" class="w-3.5 h-3.5 text-brand-700"></i> ${escapeHtml(p.nama_instruktur || 'Instruktur LKP Gama')}</div>
            <div class="flex items-center gap-2"><i data-lucide="calendar" class="w-3.5 h-3.5 text-brand-700"></i> ${escapeHtml(p.jadwal)}</div>
          </div>
          <div class="mt-4">
            <div class="flex justify-between text-[11px] mb-1"><span class="text-slate-500">Kuota Kelas</span><span class="font-semibold">${pct}% Terisi</span></div>
            <div class="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-emerald-600 rounded-full" style="width:${pct}%"></div></div>
          </div>
        </div>
        <div class="mt-5 pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
          <div>
            <div class="text-[10px] text-slate-500">Biaya Pelatihan</div>
            <div class="font-display font-extrabold text-base text-brand-700 dark:text-blue-400">${formatRp(p.biaya)}</div>
          </div>
          <button onclick="pickProgramForRegistration('${p.id_kelas}')" class="btn-primary text-xs">Daftar Ini <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
        </div>
      </div>
    `;
  }).join('');
}

function renderCatalogView() {
  const s = state.data?.settings || {};
  const programs = (state.data?.programs || []).filter(p => p.status !== 'Selesai');

  return `
    <div class="max-w-7xl mx-auto px-4 py-6 space-y-10 fade-in">
      <section class="rounded-2xl bg-gradient-to-r from-[#1E3A8A] via-[#1E40AF] to-[#059669] text-white p-6 lg:p-10 grid lg:grid-cols-12 gap-6 items-center shadow-lg">
        <div class="lg:col-span-8">
          <span class="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">${escapeHtml(s.akreditasi || 'LKP Terakreditasi Resmi')}</span>
          <h1 class="font-display font-extrabold text-2xl lg:text-4xl mt-3 leading-tight">
            Tingkatkan Keterampilan Vokasi Bersertifikasi Resmi di ${escapeHtml(s.nama_lkp || 'LKP Gama')}
          </h1>
          <p class="text-sm text-blue-100 mt-3 max-w-2xl">Kurikulum berbasis praktik industri, instruktur berpengalaman, akses portal LMS penuh, dan sertifikat digital tervalidasi QR Code.</p>
          <div class="flex flex-wrap gap-3 mt-6">
            <a href="#form-daftar" class="bg-white text-brand-700 hover:bg-blue-50 font-bold text-sm px-5 py-2.5 rounded-lg inline-flex items-center gap-2">
              <i data-lucide="file-pen" class="w-4 h-4"></i> Daftar Kursus Sekarang
            </a>
            <button onclick="navigate('verify')" class="bg-white/15 hover:bg-white/25 text-white font-semibold text-sm px-5 py-2.5 rounded-lg inline-flex items-center gap-2">
              <i data-lucide="qr-code" class="w-4 h-4"></i> Verifikasi Sertifikat
            </button>
          </div>
        </div>
        <div class="lg:col-span-4 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-xl p-5 shadow-xl">
          <div class="text-xs font-bold text-emerald-600 uppercase">Pendaftaran Terbuka</div>
          <div class="font-display font-extrabold text-lg mt-0.5">Angkatan Aktif 2026/2027</div>
          <div class="mt-3 space-y-2 text-xs">
            <div class="flex justify-between"><span class="text-slate-500">Program Aktif</span><span class="font-bold">${programs.length} Kejuruan</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Metode Belajar</span><span class="font-bold">Tatap Muka &amp; LMS</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Sertifikat</span><span class="font-bold text-emerald-600">PDF + Validasi QR</span></div>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="font-display font-extrabold text-xl">Katalog Program Kursus LKP Gama</h2>
            <p class="text-xs text-slate-500">Pilih program pelatihan sesuai minat dan kebutuhan karier Anda.</p>
          </div>
          <div class="relative w-full sm:w-72">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input type="text" value="${escapeHtml(state.searchQuery)}" oninput="onSearchDebounced(this.value,'catalog')" placeholder="Cari program kursus..." class="input-ui pl-9 py-2 text-xs" />
          </div>
        </div>
        <div id="catalog-grid" class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">${renderCatalogCards()}</div>
      </section>

      <section id="form-daftar" class="card-ui p-6 lg:p-8">
        <div class="text-center max-w-xl mx-auto mb-6">
          <span class="badge badge-green">Formulir Pendaftaran Online</span>
          <h2 class="font-display font-extrabold text-2xl mt-2">Formulir Pendaftaran Siswa Baru</h2>
          <p class="text-xs text-slate-500 mt-1">Isi biodata lengkap, pilih program, dan unggah bukti transfer agar langsung diverifikasi Admin LKP Gama.</p>
        </div>
        <form onsubmit="handlePublicRegister(event)" class="grid lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 space-y-4">
            <h3 class="font-bold text-sm flex items-center gap-2"><span class="w-6 h-6 rounded-full bg-brand-700 text-white text-xs inline-flex items-center justify-center">1</span> Biodata Calon Siswa</h3>
            <div class="grid sm:grid-cols-2 gap-4">
              <div class="sm:col-span-2"><label class="block text-xs font-semibold mb-1">Nama Lengkap *</label><input id="reg-nama" type="text" required class="input-ui" placeholder="Contoh: Muhammad Fajar Pratama" /></div>
              <div><label class="block text-xs font-semibold mb-1">Nomor WhatsApp Aktif *</label><input id="reg-wa" type="tel" required class="input-ui" placeholder="0812xxxxxxxx" /></div>
              <div><label class="block text-xs font-semibold mb-1">Email Aktif (Login LMS) *</label><input id="reg-email" type="email" required class="input-ui" placeholder="nama@email.com" /></div>
              <div class="sm:col-span-2"><label class="block text-xs font-semibold mb-1">Kata Sandi Akun Siswa (Min. 6 karakter) *</label><input id="reg-pass" type="password" minlength="6" required class="input-ui" placeholder="Minimal 6 karakter" /></div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold mb-1">Pilihan Program Kursus *</label>
                <select id="reg-kelas" onchange="updateRegPrice()" required class="input-ui">
                  ${programs.map(p => `<option value="${p.id_kelas}" data-price="${p.biaya}">${escapeHtml(p.nama_program)} — ${formatRp(p.biaya)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <div class="lg:col-span-5 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <h3 class="font-bold text-sm flex items-center gap-2"><span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs inline-flex items-center justify-center">2</span> Pembayaran &amp; Bukti Transfer</h3>
            <div class="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <div class="text-xs text-slate-500">Total Biaya Program</div>
              <div id="reg-price-display" class="font-display font-extrabold text-2xl text-brand-700 dark:text-blue-400 mt-0.5">${formatRp(programs[0]?.biaya || 0)}</div>
              <div class="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs">
                <div class="font-semibold">Rekening Resmi ${escapeHtml(s.nama_lkp || 'LKP Gama')}:</div>
                <div class="font-mono mt-1 text-brand-700 dark:text-blue-300">BRI 0123-01-004567-50-8 a.n. LKP Gama</div>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Unggah Bukti Transfer (JPG/PNG, Opsional)</label>
              <input id="reg-bukti" type="file" accept="image/*" class="input-ui text-xs py-1.5" />
              <p class="text-[11px] text-slate-500 mt-1">Gambar otomatis dikompresi &amp; disimpan ke folder Drive LKP Gama.</p>
            </div>
            <button type="submit" class="btn-emerald w-full py-3"><i data-lucide="send" class="w-4 h-4"></i> Kirim Pendaftaran</button>
          </div>
        </form>
      </section>
    </div>
  `;
}

function pickProgramForRegistration(idKelas) {
  const sel = document.getElementById('reg-kelas');
  if (sel) { sel.value = idKelas; updateRegPrice(); }
  document.getElementById('form-daftar')?.scrollIntoView({ behavior: 'smooth' });
}

function updateRegPrice() {
  const sel = document.getElementById('reg-kelas');
  const el = document.getElementById('reg-price-display');
  if (sel && el) el.textContent = formatRp(sel.selectedOptions[0]?.dataset?.price || 0);
}

async function handlePublicRegister(e) {
  e.preventDefault();
  setLoading(true, 'Mengirim data pendaftaran...');
  try {
    const fileInput = document.getElementById('reg-bukti');
    const bukti_base64 = fileInput?.files[0] ? await compressImageFile(fileInput.files[0]) : '';
    const sel = document.getElementById('reg-kelas');
    const res = await apiPost('registerPublic', {
      nama_lengkap: document.getElementById('reg-nama').value.trim(),
      no_wa: document.getElementById('reg-wa').value.trim(),
      email: document.getElementById('reg-email').value.trim(),
      password: document.getElementById('reg-pass').value,
      id_kelas: sel.value,
      nominal: Number(sel.selectedOptions[0]?.dataset?.price || 0),
      bukti_base64
    });
    if (res.success) { showToast(res.message); e.target.reset(); }
    else showToast(res.message || 'Gagal mendaftar.', 'error');
  } finally { setLoading(false); }
}

// =========================================================================
// 3. VERIFIKASI SERTIFIKAT QR (PUBLIK)
// =========================================================================
function renderVerifyView() {
  const r = state.verifyResult;
  return `
    <div class="max-w-xl mx-auto px-4 py-10 fade-in">
      <div class="card-ui p-6 lg:p-8">
        <div class="text-center">
          <div class="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-blue-950/60 text-brand-700 dark:text-blue-400 mx-auto flex items-center justify-center">
            <i data-lucide="shield-check" class="w-6 h-6"></i>
          </div>
          <h1 class="font-display font-extrabold text-xl mt-3">Validasi Keaslian Sertifikat LKP Gama</h1>
          <p class="text-xs text-slate-500 mt-1">Masukkan nomor seri sertifikat atau kode QR resmi LKP Gama.</p>
        </div>

        <form onsubmit="handleVerifyCertificate(event)" class="mt-6 flex gap-2">
          <input id="verify-input" type="text" required value="${escapeHtml(state.verifyCode)}" placeholder="Contoh: GAMA-KLSD-2026-001" class="input-ui font-mono text-sm" />
          <button type="submit" class="btn-primary shrink-0">Verifikasi</button>
        </form>

        ${r ? (r.success ? `
          <div class="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 p-5 space-y-3">
            <div class="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
              <i data-lucide="badge-check" class="w-5 h-5"></i> Terverifikasi Resmi oleh ${escapeHtml(r.data.nama_lkp)}
            </div>
            <div class="border-t border-emerald-200 dark:border-emerald-800 pt-3">
              <div class="text-xs text-slate-500">Nama Peserta Lulusan</div>
              <div class="font-display font-extrabold text-xl">${escapeHtml(r.data.nama_siswa)}</div>
            </div>
            <div class="grid grid-cols-2 gap-3 text-xs">
              <div><div class="text-slate-500">Program Pelatihan</div><div class="font-bold">${escapeHtml(r.data.nama_program)}</div></div>
              <div><div class="text-slate-500">Beban Pelatihan</div><div class="font-bold">${r.data.total_jp} Jam Pelajaran</div></div>
              <div><div class="text-slate-500">Nomor Sertifikat</div><div class="font-mono font-semibold">${escapeHtml(r.data.no_sertifikat)}</div></div>
              <div><div class="text-slate-500">Tanggal Terbit</div><div class="font-bold">${escapeHtml(r.data.tanggal_terbit)}</div></div>
            </div>
            <div class="pt-2 flex items-center justify-between">
              <span class="badge badge-green">Predikat: ${escapeHtml(r.data.predikat_lulus)} (${r.data.nilai_akhir})</span>
              ${r.data.url_pdf_sertifikat && r.data.url_pdf_sertifikat !== '#' ? `<a href="${r.data.url_pdf_sertifikat}" target="_blank" class="btn-primary text-xs py-1.5">Unduh PDF</a>` : ''}
            </div>
          </div>
        ` : `
          <div class="mt-6 rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/40 p-4 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
            <i data-lucide="alert-circle" class="w-4 h-4 shrink-0 mt-0.5"></i>
            <div><strong>Sertifikat Tidak Ditemukan:</strong> ${escapeHtml(r.message)}</div>
          </div>
        `) : ''}
      </div>
    </div>
  `;
}

async function handleVerifyCertificate(e) {
  if (e) e.preventDefault();
  const code = document.getElementById('verify-input')?.value?.trim() || state.verifyCode;
  state.verifyCode = code;
  setLoading(true, 'Memeriksa arsip sertifikat...');
  try {
    state.verifyResult = await apiGet('verifyCertificate', { code });
    render();
  } finally { setLoading(false); }
}

// =========================================================================
// 4. DASHBOARD ANALITIK
// =========================================================================
function renderDashboardView() {
  const d = state.data;
  const role = state.user.role;
  const paidRegs = d.registrations.filter(r => r.status_verifikasi === 'Lunas');
  const pendingRegs = d.registrations.filter(r => r.status_verifikasi === 'Menunggu');
  const totalStudents = d.users.filter(u => u.role === 'Siswa').length;
  const q = state.searchQuery.toLowerCase();
  const recentRegs = d.registrations.filter(r => (r.id_daftar + ' ' + getUserName(r.id_siswa) + ' ' + getProgramObj(r.id_kelas).nama_program).toLowerCase().includes(q));

  if (role === 'Siswa') {
    const myCerts = d.certificates.filter(c => c.id_siswa === state.user.id_user);
    const myAtt = d.attendance.filter(a => a.id_siswa === state.user.id_user);
    const hadirPct = myAtt.length ? Math.round((myAtt.filter(a => a.status_hadir === 'Hadir').length / myAtt.length) * 100) : 100;
    return `
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="font-display font-extrabold text-2xl">Selamat Datang, ${escapeHtml(state.user.nama_lengkap)}</h1>
            <p class="text-xs text-slate-500 mt-0.5">Portal Peserta Didik — ${escapeHtml(d.settings.nama_lkp || 'LKP Gama')}</p>
          </div>
          <button onclick="navigate('lms')" class="btn-primary text-xs"><i data-lucide="book-open" class="w-4 h-4"></i> Buka Materi LMS</button>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div class="card-ui p-5"><div class="text-xs text-slate-500 font-semibold">KELAS DIIKUTI</div><div class="font-display font-extrabold text-3xl mt-1 text-brand-700 dark:text-blue-400">${paidRegs.length}</div></div>
          <div class="card-ui p-5"><div class="text-xs text-slate-500 font-semibold">KEHADIRAN SAYA</div><div class="font-display font-extrabold text-3xl mt-1 text-emerald-600">${hadirPct}%</div></div>
          <div class="card-ui p-5"><div class="text-xs text-slate-500 font-semibold">SERTIFIKAT TERBIT</div><div class="font-display font-extrabold text-3xl mt-1 text-brand-700 dark:text-blue-400">${myCerts.length}</div></div>
        </div>
        ${myCerts.length ? `
          <div class="card-ui p-5 bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span class="badge badge-green">Sertifikat Kelulusan Tersedia</span>
              <h3 class="font-display font-bold text-lg mt-1">${escapeHtml(getProgramObj(myCerts[0].id_kelas).nama_program)}</h3>
              <p class="text-xs text-slate-500">Nomor: <span class="font-mono">${escapeHtml(myCerts[0].no_sertifikat)}</span> • Predikat: ${escapeHtml(myCerts[0].predikat_lulus)}</p>
            </div>
            <button onclick="navigate('certificates')" class="btn-emerald text-xs shrink-0"><i data-lucide="download" class="w-4 h-4"></i> Lihat &amp; Unduh</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  return `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="text-[11px] font-bold text-brand-700 dark:text-blue-400">TAHUN AJARAN 2026/2027 • ${escapeHtml(d.settings.akreditasi || '')}</div>
          <h1 class="font-display font-extrabold text-2xl mt-0.5">Selamat Datang, ${escapeHtml(state.user.nama_lengkap)}</h1>
          <p class="text-xs text-slate-500 mt-0.5">Ringkasan operasional akademik &amp; keuangan ${escapeHtml(d.settings.nama_lkp || 'LKP Gama')}.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="exportRegistrationsExcel()" class="btn-outline text-xs"><i data-lucide="file-spreadsheet" class="w-4 h-4 text-emerald-600"></i> Unduh Excel</button>
          <button onclick="printRegistrationsPdf()" class="btn-primary text-xs"><i data-lucide="printer" class="w-4 h-4"></i> Cetak PDF A4</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card-ui p-5">
          <div class="flex justify-between items-start"><span class="text-[11px] font-bold text-slate-500">SISWA AKTIF</span><span class="p-2 rounded-lg bg-brand-50 dark:bg-blue-950/60 text-brand-700 dark:text-blue-400"><i data-lucide="users" class="w-4 h-4"></i></span></div>
          <div class="font-display font-extrabold text-2xl lg:text-3xl mt-2">${totalStudents}</div>
          <div class="mt-2"><span class="badge badge-green">Terdaftar</span></div>
        </div>
        <div class="card-ui p-5">
          <div class="flex justify-between items-start"><span class="text-[11px] font-bold text-slate-500">PROGRAM AKTIF</span><span class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600"><i data-lucide="book-marked" class="w-4 h-4"></i></span></div>
          <div class="font-display font-extrabold text-2xl lg:text-3xl mt-2">${d.programs.length}</div>
          <div class="mt-2"><span class="badge badge-blue">Kejuruan Vokasi</span></div>
        </div>
        <div class="card-ui p-5">
          <div class="flex justify-between items-start"><span class="text-[11px] font-bold text-slate-500">