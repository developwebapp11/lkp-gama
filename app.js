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
  galleryCategory: 'Semua',
  galleryLightboxIdx: -1,
  galleryUploadDataUrl: '',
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
    ],
    gallery: [
      {
        id_galeri: 'GAL-0001',
        judul: 'Praktik Desain Grafis & Branding UMKM Angkatan XII',
        kategori: 'Pelatihan',
        tanggal_kegiatan: '2026-11-26',
        deskripsi: 'Sesi praktik langsung penyusunan brand guideline dan vektor logo bersama instruktur industri.',
        foto_url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E3A8A"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect width="800" height="600" fill="url(#g1)"/><text x="50%" y="47%" fill="#fff" font-family="sans-serif" font-size="30" font-weight="bold" text-anchor="middle">Praktik Desain Grafis</text><text x="50%" y="55%" fill="#DBEAFE" font-family="sans-serif" font-size="18" text-anchor="middle">Dokumentasi Kegiatan LKP Gama</text></svg>'),
        uploaded_by: 'Admin Pimpinan LKP Gama',
        created_at: '2026-11-26T10:00:00Z'
      },
      {
        id_galeri: 'GAL-0002',
        judul: 'Uji Kompetensi Teknisi Jaringan Fiber Optic',
        kategori: 'Uji Kompetensi',
        tanggal_kegiatan: '2026-11-20',
        deskripsi: 'Pelaksanaan uji kompetensi praktik splicing fiber optic dan konfigurasi router MikroTik.',
        foto_url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient></defs><rect width="800" height="600" fill="url(#g2)"/><text x="50%" y="47%" fill="#fff" font-family="sans-serif" font-size="30" font-weight="bold" text-anchor="middle">Uji Kompetensi TKJ</text><text x="50%" y="55%" fill="#93C5FD" font-family="sans-serif" font-size="18" text-anchor="middle">Lab Jaringan LKP Gama</text></svg>'),
        uploaded_by: 'Bima Arya, S.Ds.',
        created_at: '2026-11-20T14:30:00Z'
      },
      {
        id_galeri: 'GAL-0003',
        judul: 'Wisuda & Penyerahan Sertifikat Kelulusan 2026',
        kategori: 'Wisuda',
        tanggal_kegiatan: '2026-11-12',
        deskripsi: 'Momen kebanggaan penyerahan sertifikat kompetensi terverifikasi QR kepada para lulusan.',
        foto_url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#047857"/><stop offset="100%" stop-color="#1E40AF"/></linearGradient></defs><rect width="800" height="600" fill="url(#g3)"/><text x="50%" y="47%" fill="#fff" font-family="sans-serif" font-size="30" font-weight="bold" text-anchor="middle">Wisuda Lulusan 2026</text><text x="50%" y="55%" fill="#D1FAE5" font-family="sans-serif" font-size="18" text-anchor="middle">LKP Gama Terakreditasi</text></svg>'),
        uploaded_by: 'Admin Pimpinan LKP Gama',
        created_at: '2026-11-12T09:15:00Z'
      }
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
    return { success: true, data: { settings: state.data.settings, programs, gallery: state.data.gallery || [] } };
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
    const { password, new_password, ...safePayload } = payload;
    const cleanEmail = String(safePayload.username_email || '').trim().toLowerCase();
    const dup = state.data.users.find(x => x.id_user !== payload.id_user && String(x.username_email).toLowerCase() === cleanEmail);
    if (dup) return { success: false, message: 'Email sudah digunakan oleh pengguna lain.' };
    safePayload.username_email = cleanEmail;
    const u = state.data.users.find(x => x.id_user === payload.id_user);
    if (u) Object.assign(u, safePayload);
    else state.data.users.push({ ...safePayload, id_user: 'USR-' + String(Date.now()).slice(-4), status_akun: safePayload.status_akun || 'Aktif' });
    return { success: true, message: 'Data pengguna tersimpan.' };
  }
  if (action === 'saveGalleryItem') {
    if (!state.data.gallery) state.data.gallery = [];
    if (payload.id_galeri) {
      const idx = state.data.gallery.findIndex(g => g.id_galeri === payload.id_galeri);
      if (idx >= 0) {
        const updated = {
          ...state.data.gallery[idx],
          judul: payload.judul,
          kategori: payload.kategori,
          tanggal_kegiatan: payload.tanggal_kegiatan,
          deskripsi: payload.deskripsi,
          foto_url: payload.foto_base64 || state.data.gallery[idx].foto_url
        };
        state.data.gallery[idx] = updated;
        return { success: true, message: 'Dokumentasi galeri diperbarui.', data: updated };
      }
    }
    const item = {
      id_galeri: 'GAL-' + String(Date.now()).slice(-4),
      judul: payload.judul,
      kategori: payload.kategori || 'Pelatihan',
      tanggal_kegiatan: payload.tanggal_kegiatan || new Date().toISOString().slice(0, 10),
      deskripsi: payload.deskripsi || '',
      foto_url: payload.foto_base64 || '',
      uploaded_by: state.user?.nama_lengkap || 'Admin',
      created_at: new Date().toISOString()
    };
    state.data.gallery.unshift(item);
    return { success: true, message: 'Foto kegiatan berhasil diunggah ke Galeri!', data: item };
  }
  if (action === 'deleteGalleryItem') {
    state.data.gallery = (state.data.gallery || []).filter(g => g.id_galeri !== payload.id_galeri);
    return { success: true, message: 'Foto kegiatan berhasil dihapus.' };
  }
  if (action === 'deleteUser') {
    if (state.user && payload.id_user === state.user.id_user) {
      return { success: false, message: 'Tidak dapat menghapus akun yang sedang aktif login.' };
    }
    state.data.users = state.data.users.filter(u => u.id_user !== payload.id_user);
    return { success: true, message: 'Pengguna berhasil dihapus.' };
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
    } else if (target === 'gallery') {
      const grid = document.getElementById('gallery-grid');
      if (grid) { grid.innerHTML = renderGalleryGrid(); lucide.createIcons(); }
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

  const isProtectedView = ['dashboard', 'registrations', 'attendance', 'lms', 'certificates', 'settings'].includes(view);
  const isAppView = isProtectedView || (view === 'gallery' && Boolean(state.user));
  if (isProtectedView && !state.user) {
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
      if (silent && (state.view === 'catalog' || state.view === 'login' || state.view === 'gallery')) {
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
  const isAppView = ['dashboard', 'registrations', 'attendance', 'lms', 'certificates', 'settings'].includes(state.view) || (state.view === 'gallery' && Boolean(state.user));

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
  } else if (state.view === 'gallery') {
    root.innerHTML = renderPublicNavbar() + `<div class="max-w-7xl mx-auto px-4 py-6">${renderGalleryView()}</div>` + renderPublicFooter();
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
    case 'gallery': return renderGalleryView();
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
          <button onclick="navigate('catalog')" class="hidden sm:inline-flex btn-outline text-xs py-1.5">Katalog</button>
          <button onclick="navigate('gallery')" class="btn-outline text-xs py-1.5"><i data-lucide="images" class="w-4 h-4"></i> <span class="hidden xs:inline">Galeri</span></button>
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
        { id: 'lms', label: 'LMS & Modul', icon: 'book-open', roles: ['Admin', 'Instruktur', 'Siswa'] },
        { id: 'gallery', label: 'Galeri Kegiatan', icon: 'images', roles: ['Admin', 'Instruktur', 'Siswa'] }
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
            <button onclick="navigate('gallery')" class="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 ${state.view === 'gallery' ? 'bg-brand-700 text-white border-brand-700' : ''}" title="Galeri Kegiatan"><i data-lucide="images" class="w-4 h-4"></i></button>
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
    { role: 'Admin', title: 'Admin / Pimpinan', desc: 'Kelola data, bayar, modul & sertifikat', icon: 'shield-check' },
    { role: 'Instruktur', title: 'Instruktur Vokasi', desc: 'Presensi, materi LMS, tugas & nilai', icon: 'presentation' },
    { role: 'Siswa', title: 'Peserta Didik', desc: 'Jadwal kursus, materi & sertifikat QR', icon: 'graduation-cap' }
  ];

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
                <button type="button" onclick="selectLoginRole('${c.role}')"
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
                <input id="login-email" type="email" required autocomplete="username" class="input-ui" placeholder="Masukkan email terdaftar" />
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1.5">Kata Sandi</label>
                <div class="relative">
                  <input id="login-password" type="password" required autocomplete="current-password" class="input-ui pr-10" placeholder="Masukkan kata sandi" />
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

function selectLoginRole(role) {
  state.loginRoleTab = role;
  const prevEmail = document.getElementById('login-email')?.value || '';
  render();
  const em = document.getElementById('login-email');
  if (em) {
    em.value = prevEmail;
    em.focus();
  }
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
          <div class="flex justify-between items-start"><span class="text-[11px] font-bold text-slate-500">MENUNGGU VERIFIKASI</span><span class="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600"><i data-lucide="clock" class="w-4 h-4"></i></span></div>
          <div class="font-display font-extrabold text-2xl lg:text-3xl mt-2">${pendingRegs.length}</div>
          <div class="mt-2"><button onclick="navigate('registrations')" class="text-[11px] font-semibold text-amber-600 hover:underline">Tinjau sekarang &rarr;</button></div>
        </div>
        <div class="card-ui p-5">
          <div class="flex justify-between items-start"><span class="text-[11px] font-bold text-slate-500">PEMASUKAN LUNAS</span><span class="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-brand-700 dark:text-blue-400"><i data-lucide="wallet" class="w-4 h-4"></i></span></div>
          <div class="font-display font-extrabold text-xl lg:text-2xl mt-2 text-emerald-600">${formatRp(paidRegs.reduce((s, r) => s + Number(r.nominal || 0), 0))}</div>
          <div class="mt-2"><span class="badge badge-green">${d.certificates.length} Sertifikat Terbit</span></div>
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-5">
        <div class="lg:col-span-8 card-ui p-5">
          <h3 class="font-display font-bold text-sm mb-3">Distribusi Pendaftar per Program</h3>
          <div class="h-64"><canvas id="chart-programs"></canvas></div>
        </div>
        <div class="lg:col-span-4 card-ui p-5">
          <h3 class="font-display font-bold text-sm mb-3">Status Pembayaran</h3>
          <div class="h-64"><canvas id="chart-status"></canvas></div>
        </div>
      </div>

      <div class="card-ui overflow-hidden">
        <div class="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 class="font-display font-bold text-sm">Pendaftaran Terbaru</h3>
          <button onclick="navigate('registrations')" class="text-xs font-semibold text-brand-700 dark:text-blue-400 hover:underline">Kelola Semua &rarr;</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
              <tr><th class="p-3">ID Daftar</th><th class="p-3">Siswa</th><th class="p-3">Program</th><th class="p-3">Nominal</th><th class="p-3">Status</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              ${recentRegs.slice(0, 8).map(r => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td class="p-3 font-mono font-semibold">${escapeHtml(r.id_daftar)}</td>
                  <td class="p-3 font-semibold">${escapeHtml(getUserName(r.id_siswa))}</td>
                  <td class="p-3">${escapeHtml(getProgramObj(r.id_kelas).nama_program || r.id_kelas)}</td>
                  <td class="p-3 font-semibold">${formatRp(r.nominal)}</td>
                  <td class="p-3">${statusBadge(r.status_verifikasi)}</td>
                </tr>
              `).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-400">Belum ada data pendaftaran.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function statusBadge(status) {
  if (status === 'Lunas' || status === 'Hadir' || status === 'Aktif') return `<span class="badge badge-green">${escapeHtml(status)}</span>`;
  if (status === 'Menunggu' || status === 'Izin' || status === 'Sakit') return `<span class="badge bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">${escapeHtml(status)}</span>`;
  return `<span class="badge bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300">${escapeHtml(status)}</span>`;
}

function initDashboardCharts() {
  if (typeof Chart === 'undefined' || !state.data) return;
  const textColor = state.darkMode ? '#cbd5e1' : '#475569';
  const gridColor = state.darkMode ? '#334155' : '#e2e8f0';

  const ctxBar = document.getElementById('chart-programs');
  if (ctxBar) {
    const labels = state.data.programs.map(p => p.nama_program.split(' ').slice(0, 2).join(' '));
    const counts = state.data.programs.map(p => state.data.registrations.filter(r => r.id_kelas === p.id_kelas).length);
    state.charts.push(new Chart(ctxBar, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Peserta', data: counts, backgroundColor: '#1E40AF', borderRadius: 6 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } } } }
    }));
  }

  const ctxPie = document.getElementById('chart-status');
  if (ctxPie) {
    const lunas = state.data.registrations.filter(r => r.status_verifikasi === 'Lunas').length;
    const menunggu = state.data.registrations.filter(r => r.status_verifikasi === 'Menunggu').length;
    const ditolak = state.data.registrations.filter(r => r.status_verifikasi === 'Ditolak').length;
    state.charts.push(new Chart(ctxPie, {
      type: 'doughnut',
      data: { labels: ['Lunas', 'Menunggu', 'Ditolak'], datasets: [{ data: [lunas, menunggu, ditolak], backgroundColor: ['#059669', '#F59E0B', '#DC2626'], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: textColor } } } }
    }));
  }
}

function getRegistrationReportRows() {
  return (state.data?.registrations || []).map(r => ({
    ID_Daftar: r.id_daftar,
    Tanggal: formatDateId(r.tanggal_daftar),
    Nama_Siswa: getUserName(r.id_siswa),
    Program: getProgramObj(r.id_kelas).nama_program || r.id_kelas,
    Nominal: formatRp(r.nominal),
    Status: r.status_verifikasi,
    Catatan: r.catatan_admin || '-'
  }));
}

function exportRegistrationsExcel() {
  exportToExcel(getRegistrationReportRows(), 'Laporan_Pendaftaran_LKP_Gama.xlsx');
}

function printRegistrationsPdf() {
  printOfficialReport('Laporan Pendaftaran & Pembayaran Peserta Didik', [
    { key: 'ID_Daftar', label: 'No. Daftar' },
    { key: 'Tanggal', label: 'Tanggal' },
    { key: 'Nama_Siswa', label: 'Nama Siswa' },
    { key: 'Program', label: 'Program Kursus' },
    { key: 'Nominal', label: 'Biaya' },
    { key: 'Status', label: 'Status' }
  ], getRegistrationReportRows());
}

// =========================================================================
// 5. PENDAFTARAN & VERIFIKASI PEMBAYARAN
// =========================================================================
function renderRegistrationsView() {
  const isAdmin = state.user.role === 'Admin';
  const q = state.searchQuery.toLowerCase();
  let rows = state.data.registrations.filter(r => isAdmin || r.id_siswa === state.user.id_user);
  if (state.filterStatus !== 'Semua') rows = rows.filter(r => r.status_verifikasi === state.filterStatus);
  if (q) rows = rows.filter(r => (r.id_daftar + ' ' + getUserName(r.id_siswa) + ' ' + getProgramObj(r.id_kelas).nama_program).toLowerCase().includes(q));

  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display font-extrabold text-xl">Pendaftaran &amp; Verifikasi Biaya</h1>
          <p class="text-xs text-slate-500">Kelola status pembayaran peserta didik dan konfirmasi WhatsApp.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          ${['Semua', 'Menunggu', 'Lunas', 'Ditolak'].map(st => `
            <button onclick="state.filterStatus='${st}';renderActiveOnly()" class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${state.filterStatus === st ? 'bg-brand-700 text-white border-brand-700' : 'border-slate-200 dark:border-slate-700'}">${st}</button>
          `).join('')}
        </div>
      </div>

      <div class="card-ui overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
              <tr><th class="p-3">ID &amp; Tanggal</th><th class="p-3">Peserta</th><th class="p-3">Program</th><th class="p-3">Biaya</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              ${rows.map(r => {
                const u = getUserObj(r.id_siswa);
                const p = getProgramObj(r.id_kelas);
                return `
                  <tr>
                    <td class="p-3"><div class="font-mono font-bold">${escapeHtml(r.id_daftar)}</div><div class="text-[10px] text-slate-500">${formatDateId(r.tanggal_daftar)}</div></td>
                    <td class="p-3"><div class="font-semibold">${escapeHtml(u.nama_lengkap || r.id_siswa)}</div><div class="text-[10px] text-slate-500">${escapeHtml(u.no_wa || '-')}</div></td>
                    <td class="p-3">${escapeHtml(p.nama_program || r.id_kelas)}</td>
                    <td class="p-3 font-bold">${formatRp(r.nominal)}</td>
                    <td class="p-3"><div>${statusBadge(r.status_verifikasi)}</div><div class="text-[10px] text-slate-500 mt-0.5">${escapeHtml(r.catatan_admin || '')}</div></td>
                    <td class="p-3 text-right space-x-1 whitespace-nowrap">
                      ${r.bukti_bayar_url ? `<button onclick="openProofModal('${escapeHtml(r.bukti_bayar_url)}')" class="btn-outline text-[11px] py-1 px-2">Bukti</button>` : ''}
                      ${isAdmin ? `<button onclick="openVerifyRegModal('${r.id_daftar}')" class="btn-primary text-[11px] py-1 px-2.5">Verifikasi</button>` : ''}
                      <button onclick="openWhatsApp('${escapeHtml(u.no_wa)}','Halo ${escapeHtml(u.nama_lengkap)}, status pendaftaran ${r.id_daftar} (${escapeHtml(p.nama_program)}) saat ini: ${r.status_verifikasi}.')" class="btn-emerald text-[11px] py-1 px-2">WA</button>
                    </td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="6" class="p-8 text-center text-slate-400">Tidak ada data pendaftaran sesuai filter.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function openProofModal(url) {
  openModal(`
    <div class="p-5 space-y-4">
      <div class="flex items-center justify-between"><h3 class="font-bold text-sm">Bukti Transfer</h3><button onclick="closeModal()" class="text-slate-400 text-lg">&times;</button></div>
      <img src="${url}" alt="Bukti Bayar" class="w-full max-h-[70vh] object-contain rounded-lg border border-slate-200 dark:border-slate-700" />
    </div>
  `, 'max-w-lg');
}

function openVerifyRegModal(idDaftar) {
  const r = state.data.registrations.find(x => x.id_daftar === idDaftar);
  if (!r) return;
  openModal(`
    <form onsubmit="submitVerifyReg(event,'${r.id_daftar}')" class="p-6 space-y-4">
      <div class="flex items-center justify-between"><h3 class="font-display font-bold text-base">Verifikasi ${escapeHtml(r.id_daftar)}</h3><button type="button" onclick="closeModal()" class="text-slate-400 text-lg">&times;</button></div>
      <div class="text-xs bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
        <div><strong>Siswa:</strong> ${escapeHtml(getUserName(r.id_siswa))}</div>
        <div><strong>Program:</strong> ${escapeHtml(getProgramObj(r.id_kelas).nama_program)} (${formatRp(r.nominal)})</div>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Status Verifikasi</label>
        <select id="ver-status" class="input-ui">
          ${['Lunas', 'Menunggu', 'Ditolak'].map(s => `<option value="${s}" ${r.status_verifikasi === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Catatan Admin</label>
        <input id="ver-note" type="text" value="${escapeHtml(r.catatan_admin || '')}" class="input-ui" placeholder="Contoh: Transfer BRI terverifikasi" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="btn-outline text-xs">Batal</button>
        <button type="submit" class="btn-primary text-xs">Simpan Verifikasi</button>
      </div>
    </form>
  `, 'max-w-md');
}

async function submitVerifyReg(e, idDaftar) {
  e.preventDefault();
  setLoading(true, 'Menyimpan verifikasi...');
  try {
    const res = await apiPost('verifyRegistration', {
      id_daftar: idDaftar,
      status_verifikasi: document.getElementById('ver-status').value,
      catatan_admin: document.getElementById('ver-note').value.trim()
    });
    if (res.success) {
      showToast(res.message);
      closeModal();
      await loadBootstrap(true);
      renderActiveOnly();
    } else showToast(res.message || 'Gagal memperbarui.', 'error');
  } finally { setLoading(false); }
}

// =========================================================================
// 6. PRESENSI DIGITAL & QR DINAMIS
// =========================================================================
function getEnrolledStudents(idKelas) {
  const paidIds = new Set(state.data.registrations.filter(r => r.id_kelas === idKelas && r.status_verifikasi === 'Lunas').map(r => r.id_siswa));
  return state.data.users.filter(u => paidIds.has(u.id_user));
}

function loadAttendanceDraft() {
  const existing = state.data.attendance.filter(a => a.id_kelas === state.attClassId && Number(a.pertemuan_ke) === Number(state.attSessionNo));
  const map = {};
  getEnrolledStudents(state.attClassId).forEach(s => {
    const rec = existing.find(a => a.id_siswa === s.id_user);
    map[s.id_user] = { status_hadir: rec?.status_hadir || 'Hadir', catatan_instruktur: rec?.catatan_instruktur || '' };
  });
  state.attDraft = map;
  state.attUnsaved = false;
}

function renderAttendanceView() {
  const role = state.user.role;
  const canEdit = role === 'Admin' || role === 'Instruktur';
  const programs = state.data.programs || [];
  if (!state.attClassId && programs.length) state.attClassId = programs[0].id_kelas;

  if (!canEdit) {
    const myAtt = state.data.attendance.filter(a => a.id_siswa === state.user.id_user);
    return `
      <div class="space-y-4">
        <h1 class="font-display font-extrabold text-xl">Riwayat Kehadiran Saya</h1>
        <div class="card-ui overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
              <tr><th class="p-3">Tanggal</th><th class="p-3">Program</th><th class="p-3">Pertemuan</th><th class="p-3">Status</th><th class="p-3">Catatan</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              ${myAtt.map(a => `
                <tr>
                  <td class="p-3">${formatDateId(a.tanggal_waktu)}</td>
                  <td class="p-3 font-semibold">${escapeHtml(getProgramObj(a.id_kelas).nama_program)}</td>
                  <td class="p-3">Ke-${a.pertemuan_ke}</td>
                  <td class="p-3">${statusBadge(a.status_hadir)}</td>
                  <td class="p-3 text-slate-500">${escapeHtml(a.catatan_instruktur || '-')}</td>
                </tr>
              `).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-400">Belum ada catatan presensi.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if (!state.attUnsaved) loadAttendanceDraft();
  const students = getEnrolledStudents(state.attClassId);

  return `
    <div class="space-y-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 class="font-display font-extrabold text-xl">Presensi Digital &amp; QR Kelas</h1>
          <p class="text-xs text-slate-500">Catat kehadiran per pertemuan dan simpan batch ke spreadsheet.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="toggleAttQr()" class="btn-outline text-xs"><i data-lucide="qr-code" class="w-4 h-4"></i> ${state.attQrOpen ? 'Tutup QR' : 'Tampilkan QR Sesi'}</button>
          <button onclick="markAllHadir()" class="btn-outline text-xs">Semua Hadir</button>
          <button onclick="submitAttendanceBatch()" class="btn-primary text-xs"><i data-lucide="save" class="w-4 h-4"></i> Simpan Presensi</button>
        </div>
      </div>

      <div class="card-ui p-4 grid sm:grid-cols-3 gap-3">
        <div>
          <label class="block text-[11px] font-semibold mb-1">Program / Kelas</label>
          <select onchange="state.attClassId=this.value;state.attUnsaved=false;renderActiveOnly()" class="input-ui text-xs">
            ${programs.map(p => `<option value="${p.id_kelas}" ${p.id_kelas === state.attClassId ? 'selected' : ''}>${escapeHtml(p.nama_program)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold mb-1">Pertemuan Ke-</label>
          <input type="number" min="1" max="36" value="${state.attSessionNo}" onchange="state.attSessionNo=Number(this.value||1);state.attUnsaved=false;renderActiveOnly()" class="input-ui text-xs" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold mb-1">Tanggal</label>
          <input type="date" value="${state.attDate}" onchange="state.attDate=this.value" class="input-ui text-xs" />
        </div>
      </div>

      ${state.attQrOpen ? `
        <div class="card-ui p-5 flex flex-col sm:flex-row items-center gap-5 border-brand-700 bg-brand-50/40 dark:bg-blue-950/30">
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(state.attQrToken)}" alt="QR Presensi" class="w-36 h-36 rounded-lg bg-white p-2 border" />
          <div class="text-xs space-y-1">
            <span class="badge badge-green">QR Dinamis Aktif (Refresh tiap 30 dtk)</span>
            <div class="font-display font-bold text-base mt-1">${escapeHtml(getProgramObj(state.attClassId).nama_program)} — Pertemuan ke-${state.attSessionNo}</div>
            <div class="font-mono text-slate-600 dark:text-slate-300">Token Sesi: <strong>${escapeHtml(state.attQrToken)}</strong></div>
          </div>
        </div>
      ` : ''}

      <div class="card-ui overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
              <tr><th class="p-3">Peserta Didik</th><th class="p-3">Status Kehadiran</th><th class="p-3">Catatan Instruktur</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              ${students.map(s => {
                const draft = state.attDraft[s.id_user] || { status_hadir: 'Hadir', catatan_instruktur: '' };
                return `
                  <tr>
                    <td class="p-3"><div class="font-semibold">${escapeHtml(s.nama_lengkap)}</div><div class="text-[10px] text-slate-500">${escapeHtml(s.username_email)}</div></td>
                    <td class="p-3">
                      <div class="flex flex-wrap gap-1">
                        ${['Hadir', 'Izin', 'Sakit', 'Alpa'].map(st => `
                          <button type="button" onclick="setAttDraft('${s.id_user}','status_hadir','${st}')" class="px-2.5 py-1 rounded text-[11px] font-semibold border ${draft.status_hadir === st ? 'bg-brand-700 text-white border-brand-700' : 'border-slate-200 dark:border-slate-700'}">${st}</button>
                        `).join('')}
                      </div>
                    </td>
                    <td class="p-3"><input type="text" value="${escapeHtml(draft.catatan_instruktur)}" oninput="setAttDraft('${s.id_user}','catatan_instruktur',this.value,true)" class="input-ui text-xs py-1" placeholder="Catatan singkat..." /></td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="3" class="p-8 text-center text-slate-400">Belum ada peserta berstatus Lunas di kelas ini.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function toggleAttQr() {
  state.attQrOpen = !state.attQrOpen;
  if (state.attQrTimer) { clearInterval(state.attQrTimer); state.attQrTimer = null; }
  const genToken = () => `GAMA-${state.attClassId}-P${state.attSessionNo}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  if (state.attQrOpen) {
    state.attQrToken = genToken();
    state.attQrTimer = setInterval(() => { state.attQrToken = genToken(); if (state.view === 'attendance') renderActiveOnly(); }, 30000);
  }
  renderActiveOnly();
}

function setAttDraft(uid, field, val, silent = false) {
  if (!state.attDraft[uid]) state.attDraft[uid] = { status_hadir: 'Hadir', catatan_instruktur: '' };
  state.attDraft[uid][field] = val;
  state.attUnsaved = true;
  if (!silent) renderActiveOnly();
}

function markAllHadir() {
  Object.keys(state.attDraft).forEach(uid => { state.attDraft[uid].status_hadir = 'Hadir'; });
  state.attUnsaved = true;
  renderActiveOnly();
}

async function submitAttendanceBatch() {
  const entries = Object.entries(state.attDraft).map(([id_siswa, v]) => ({ id_siswa, ...v }));
  if (!entries.length) return showToast('Tidak ada siswa untuk dipresensi.', 'warning');
  setLoading(true, 'Menyimpan presensi...');
  try {
    const res = await apiPost('saveAttendanceBatch', {
      id_kelas: state.attClassId, pertemuan_ke: state.attSessionNo, tanggal: state.attDate, entries
    });
    if (res.success) {
      state.attUnsaved = false;
      showToast(res.message);
      await loadBootstrap(true);
    } else showToast(res.message || 'Gagal menyimpan presensi.', 'error');
  } finally { setLoading(false); }
}

// =========================================================================
// 7. LMS: MATERI MODUL & PENILAIAN TUGAS
// =========================================================================
function renderLmsView() {
  const role = state.user.role;
  const canManage = role === 'Admin' || role === 'Instruktur';
  const programs = state.data.programs || [];
  if (!state.lmsClassId && programs.length) state.lmsClassId = programs[0].id_kelas;

  const materials = state.data.materials.filter(m => m.id_kelas === state.lmsClassId).sort((a, b) => Number(a.urutan_bab) - Number(b.urutan_bab));
  const tasks = state.data.tasks.filter(t => t.id_kelas === state.lmsClassId && (canManage || t.id_siswa === state.user.id_user));

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display font-extrabold text-xl">LMS, Modul Belajar &amp; Penilaian</h1>
          <p class="text-xs text-slate-500">Akses materi kursus dan kelola tugas praktik siswa.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <select onchange="state.lmsClassId=this.value;renderActiveOnly()" class="input-ui text-xs w-auto">
            ${programs.map(p => `<option value="${p.id_kelas}" ${p.id_kelas === state.lmsClassId ? 'selected' : ''}>${escapeHtml(p.nama_program)}</option>`).join('')}
          </select>
          ${canManage ? `<button onclick="openMaterialModal()" class="btn-primary text-xs"><i data-lucide="plus" class="w-4 h-4"></i> Tambah Materi</button>`
            : `<button onclick="openSubmitTaskModal()" class="btn-emerald text-xs"><i data-lucide="upload" class="w-4 h-4"></i> Kumpulkan Tugas</button>`}
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-6">
        <div class="lg:col-span-6 space-y-3">
          <h2 class="font-display font-bold text-sm">Daftar Materi Pembelajaran (${materials.length})</h2>
          ${materials.map(m => `
            <div class="card-ui p-4 flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="flex items-center gap-2"><span class="badge badge-blue">Bab ${m.urutan_bab}</span><span class="badge badge-slate">${escapeHtml(m.tipe_materi)}</span></div>
                <h3 class="font-bold text-sm mt-2">${escapeHtml(m.judul_materi)}</h3>
                <p class="text-xs text-slate-500 mt-1">${escapeHtml(m.deskripsi || '')}</p>
                <a href="${escapeHtml(m.url_materi)}" target="_blank" class="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-blue-400 mt-2 hover:underline">Buka Materi <i data-lucide="external-link" class="w-3.5 h-3.5"></i></a>
              </div>
              ${canManage ? `<button onclick="removeMaterial('${m.id_materi}')" class="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 p-1.5 rounded-lg" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ''}
            </div>
          `).join('') || `<div class="card-ui p-6 text-center text-xs text-slate-400">Belum ada materi pada program ini.</div>`}
        </div>

        <div class="lg:col-span-6 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="font-display font-bold text-sm">Tugas &amp; Evaluasi (${tasks.length})</h2>
            ${canManage && tasks.length ? `<button onclick="submitGradesBatch()" class="btn-emerald text-xs py-1.5"><i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Simpan Nilai</button>` : ''}
          </div>
          ${tasks.map(t => `
            <div class="card-ui p-4 space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="font-bold text-xs">${escapeHtml(t.judul_tugas)}</div>
                  <div class="text-[11px] text-slate-500">Peserta: <strong>${escapeHtml(getUserName(t.id_siswa))}</strong></div>
                </div>
                <span class="badge ${Number(t.nilai_angka) >= 70 ? 'badge-green' : 'badge-slate'}">${escapeHtml(t.predikat || 'Belum Dinilai')}</span>
              </div>
              <a href="${escapeHtml(t.url_jawaban)}" target="_blank" class="inline-flex items-center gap-1 text-xs text-brand-700 dark:text-blue-400 hover:underline">Lihat File Jawaban <i data-lucide="external-link" class="w-3 h-3"></i></a>
              ${canManage ? `
                <div class="grid grid-cols-12 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <input data-grade-score="${t.id_tugas}" type="number" min="0" max="100" value="${t.nilai_angka}" placeholder="0-100" class="col-span-3 input-ui text-xs py-1.5" />
                  <input data-grade-fb="${t.id_tugas}" type="text" value="${escapeHtml(t.feedback_instruktur || '')}" placeholder="Feedback instruktur..." class="col-span-9 input-ui text-xs py-1.5" />
                </div>
              ` : (t.feedback_instruktur ? `<div class="text-xs bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg"><strong>Catatan Instruktur:</strong> ${escapeHtml(t.feedback_instruktur)} (Nilai: <strong>${t.nilai_angka || '-'}</strong>)</div>` : '')}
            </div>
          `).join('') || `<div class="card-ui p-6 text-center text-xs text-slate-400">Belum ada tugas dikumpulkan.</div>`}
        </div>
      </div>
    </div>
  `;
}

function openMaterialModal() {
  openModal(`
    <form onsubmit="submitMaterial(event)" class="p-6 space-y-4">
      <div class="flex justify-between items-center"><h3 class="font-display font-bold text-base">Tambah Materi Baru</h3><button type="button" onclick="closeModal()" class="text-lg">&times;</button></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Urutan Bab</label><input id="mat-bab" type="number" min="1" value="1" required class="input-ui text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Tipe</label><select id="mat-tipe" class="input-ui text-xs"><option>PDF</option><option>Video YouTube</option><option>Link</option></select></div>
      </div>
      <div><label class="block text-xs font-semibold mb-1">Judul Materi *</label><input id="mat-judul" type="text" required class="input-ui text-xs" /></div>
      <div><label class="block text-xs font-semibold mb-1">Deskripsi Singkat</label><textarea id="mat-desc" rows="2" class="input-ui text-xs"></textarea></div>
      <div><label class="block text-xs font-semibold mb-1">URL Materi (Drive / YouTube / Web) *</label><input id="mat-url" type="url" required class="input-ui text-xs" placeholder="https://..." /></div>
      <div class="flex justify-end gap-2"><button type="button" onclick="closeModal()" class="btn-outline text-xs">Batal</button><button type="submit" class="btn-primary text-xs">Simpan Materi</button></div>
    </form>
  `, 'max-w-md');
}

async function submitMaterial(e) {
  e.preventDefault();
  setLoading(true, 'Menyimpan materi...');
  try {
    const res = await apiPost('saveMaterial', {
      id_kelas: state.lmsClassId,
      urutan_bab: Number(document.getElementById('mat-bab').value || 1),
      tipe_materi: document.getElementById('mat-tipe').value,
      judul_materi: document.getElementById('mat-judul').value.trim(),
      deskripsi: document.getElementById('mat-desc').value.trim(),
      url_materi: document.getElementById('mat-url').value.trim()
    });
    if (res.success) { showToast(res.message); closeModal(); await loadBootstrap(true); renderActiveOnly(); }
    else showToast(res.message, 'error');
  } finally { setLoading(false); }
}

async function removeMaterial(idMateri) {
  if (!confirm('Hapus materi ini?')) return;
  const res = await apiPost('deleteMaterial', { id_materi: idMateri });
  if (res.success) { showToast(res.message); await loadBootstrap(true); renderActiveOnly(); }
}

function openSubmitTaskModal() {
  openModal(`
    <form onsubmit="submitStudentTask(event)" class="p-6 space-y-4">
      <div class="flex justify-between items-center"><h3 class="font-display font-bold text-base">Kumpulkan Tugas Praktik</h3><button type="button" onclick="closeModal()" class="text-lg">&times;</button></div>
      <div><label class="block text-xs font-semibold mb-1">Judul Tugas *</label><input id="tsk-judul" type="text" required class="input-ui text-xs" placeholder="Proyek 1: ..." /></div>
      <div><label class="block text-xs font-semibold mb-1">Tautan Google Drive / Hasil Karya *</label><input id="tsk-url" type="url" required class="input-ui text-xs" placeholder="https://drive.google.com/..." /></div>
      <div class="flex justify-end gap-2"><button type="button" onclick="closeModal()" class="btn-outline text-xs">Batal</button><button type="submit" class="btn-emerald text-xs">Kirim Tugas</button></div>
    </form>
  `, 'max-w-md');
}

async function submitStudentTask(e) {
  e.preventDefault();
  setLoading(true, 'Mengirim tugas...');
  try {
    const res = await apiPost('submitTask', {
      id_kelas: state.lmsClassId,
      judul_tugas: document.getElementById('tsk-judul').value.trim(),
      url_jawaban: document.getElementById('tsk-url').value.trim()
    });
    if (res.success) { showToast(res.message); closeModal(); await loadBootstrap(true); renderActiveOnly(); }
    else showToast(res.message, 'error');
  } finally { setLoading(false); }
}

async function submitGradesBatch() {
  const items = Array.from(document.querySelectorAll('[data-grade-score]')).map(el => {
    const id = el.dataset.gradeScore;
    const fb = document.querySelector(`[data-grade-fb="${id}"]`)?.value || '';
    return { id_tugas: id, nilai_angka: Number(el.value || 0), feedback_instruktur: fb.trim() };
  });
  setLoading(true, 'Menyimpan penilaian...');
  try {
    const res = await apiPost('saveGradesBatch', { items });
    if (res.success) { showToast(res.message); await loadBootstrap(true); renderActiveOnly(); }
    else showToast(res.message, 'error');
  } finally { setLoading(false); }
}

// =========================================================================
// 8. SERTIFIKAT KELULUSAN & ARSIP QR
// =========================================================================
function renderCertificatesView() {
  const isStaff = state.user.role === 'Admin' || state.user.role === 'Instruktur';
  const issued = state.data.certificates.filter(c => isStaff || c.id_siswa === state.user.id_user);
  const issuedKey = new Set(state.data.certificates.map(c => `${c.id_siswa}_${c.id_kelas}`));
  const eligible = state.data.registrations.filter(r => r.status_verifikasi === 'Lunas' && !issuedKey.has(`${r.id_siswa}_${r.id_kelas}`));

  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display font-extrabold text-xl">e-Sertifikat &amp; Arsip Kelulusan</h1>
          <p class="text-xs text-slate-500">Terbitkan sertifikat otomatis ber-QR Code dan cetak format A4 resmi.</p>
        </div>
        ${isStaff ? `
          <div class="flex gap-2">
            <button onclick="state.certTab='eligible';renderActiveOnly()" class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${state.certTab === 'eligible' ? 'bg-brand-700 text-white border-brand-700' : 'border-slate-200 dark:border-slate-700'}">Siap Terbit (${eligible.length})</button>
            <button onclick="state.certTab='issued';renderActiveOnly()" class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${state.certTab === 'issued' ? 'bg-brand-700 text-white border-brand-700' : 'border-slate-200 dark:border-slate-700'}">Arsip Terbit (${issued.length})</button>
          </div>
        ` : ''}
      </div>

      ${isStaff && state.certTab === 'eligible' ? `
        <div class="card-ui overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
                <tr><th class="p-3">Peserta</th><th class="p-3">Program</th><th class="p-3">Rata-Rata Nilai</th><th class="p-3 text-right">Aksi</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
                ${eligible.map(r => {
                  const tList = state.data.tasks.filter(t => t.id_siswa === r.id_siswa && t.id_kelas === r.id_kelas && t.nilai_angka !== '');
                  const avg = tList.length ? Math.round(tList.reduce((a, b) => a + Number(b.nilai_angka), 0) / tList.length) : 85;
                  const pred = avg >= 90 ? 'Sangat Baik (A)' : avg >= 80 ? 'Baik (B)' : 'Cukup (C)';
                  return `
                    <tr>
                      <td class="p-3 font-semibold">${escapeHtml(getUserName(r.id_siswa))}</td>
                      <td class="p-3">${escapeHtml(getProgramObj(r.id_kelas).nama_program)}</td>
                      <td class="p-3"><span class="badge badge-blue">${avg} — ${pred}</span></td>
                      <td class="p-3 text-right"><button onclick="issueCertificate('${r.id_siswa}','${r.id_kelas}',${avg},'${pred}')" class="btn-emerald text-[11px] py-1.5">Terbitkan Sertifikat</button></td>
                    </tr>
                  `;
                }).join('') || `<tr><td colspan="4" class="p-8 text-center text-slate-400">Semua peserta lunas sudah diterbitkan sertifikatnya.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="grid md:grid-cols-2 gap-4">
          ${issued.map(c => `
            <div class="card-ui p-5 flex flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="badge badge-green">${escapeHtml(c.predikat_lulus)}</span>
                  <span class="text-[11px] text-slate-500">${escapeHtml(c.tanggal_terbit)}</span>
                </div>
                <h3 class="font-display font-bold text-base mt-2">${escapeHtml(getUserName(c.id_siswa))}</h3>
                <div class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(getProgramObj(c.id_kelas).nama_program)}</div>
                <div class="font-mono text-[11px] text-brand-700 dark:text-blue-400 mt-2">No: ${escapeHtml(c.no_sertifikat)}</div>
              </div>
              <div class="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button onclick="printCertificateSheet('${c.no_sertifikat}')" class="btn-primary text-xs py-1.5"><i data-lucide="printer" class="w-3.5 h-3.5"></i> Cetak / PDF</button>
                <button onclick="state.verifyCode='${c.no_sertifikat}';navigate('verify');handleVerifyCertificate()" class="btn-outline text-xs py-1.5"><i data-lucide="qr-code" class="w-3.5 h-3.5"></i> Cek Validasi</button>
              </div>
            </div>
          `).join('') || `<div class="col-span-full card-ui p-8 text-center text-xs text-slate-400">Belum ada sertifikat diterbitkan.</div>`}
        </div>
      `}
    </div>
  `;
}

async function issueCertificate(idSiswa, idKelas, nilaiAkhir, predikat) {
  setLoading(true, 'Menerbitkan sertifikat...');
  try {
    const res = await apiPost('generateCertificate', { id_siswa: idSiswa, id_kelas: idKelas, nilai_akhir: nilaiAkhir, predikat_lulus: predikat });
    if (res.success) {
      showToast(res.message);
      state.certTab = 'issued';
      await loadBootstrap(true);
      renderActiveOnly();
    } else showToast(res.message, 'error');
  } finally { setLoading(false); }
}

function printCertificateSheet(noCert) {
  const c = state.data.certificates.find(x => x.no_sertifikat === noCert);
  if (!c) return;
  const s = state.data.settings || {};
  const p = getProgramObj(c.id_kelas);
  const verifyUrl = `${window.location.origin}${window.location.pathname}?verify=${encodeURIComponent(c.no_sertifikat)}`;
  document.getElementById('print-area').innerHTML = `
    <div style="border:8px double #1E40AF; padding:32px; text-align:center; font-family:serif;">
      ${s.logo_url ? `<img src="${s.logo_url}" style="height:56px;margin:0 auto 10px;" />` : ''}
      <div style="font-size:13px; letter-spacing:2px; color:#059669; font-weight:700;">${escapeHtml(s.nama_lkp || 'LKP GAMA')} • ${escapeHtml(s.akreditasi || '')}</div>
      <h1 style="font-size:32px; color:#1E40AF; margin:10px 0 4px;">SERTIFIKAT KELULUSAN</h1>
      <div style="font-size:12px; font-family:monospace; color:#475569;">Nomor: ${escapeHtml(c.no_sertifikat)}</div>
      <p style="margin-top:24px; font-size:13px;">Diberikan dengan bangga kepada:</p>
      <div style="font-size:28px; font-weight:700; margin:8px 0; border-bottom:2px solid #cbd5e1; display:inline-block; padding:0 24px;">${escapeHtml(getUserName(c.id_siswa))}</div>
      <p style="margin:18px auto; max-width:600px; font-size:13px; line-height:1.6;">
        Telah menyelesaikan pelatihan vokasi program <strong>${escapeHtml(p.nama_program)}</strong> (${p.total_jp || 54} Jam Pelajaran) dengan nilai akhir <strong>${c.nilai_akhir}</strong> dan predikat <strong>${escapeHtml(c.predikat_lulus)}</strong>.
      </p>
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:36px; text-align:left;">
        <div style="text-align:center;">
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=92x92&data=${encodeURIComponent(verifyUrl)}" style="width:92px;height:92px;" />
          <div style="font-size:9px; color:#64748b; margin-top:4px;">Scan Verifikasi Keaslian</div>
        </div>
        <div style="text-align:center; font-size:12px;">
          <div>Diterbitkan: ${escapeHtml(c.tanggal_terbit)}</div>
          <div>Pimpinan ${escapeHtml(s.nama_lkp || 'LKP Gama')},</div>
          ${s.ttd_url ? `<img src="${s.ttd_url}" style="height:52px;margin:4px auto;" />` : `<div style="height:52px;"></div>`}
          <div style="font-weight:700; text-decoration:underline;">${escapeHtml(s.nama_pimpinan || '')}</div>
          <div style="font-size:10px;">${escapeHtml(s.nip_pimpinan || '')}</div>
        </div>
      </div>
    </div>
  `;
  window.print();
}

// =========================================================================
// 9. PENGATURAN LEMBAGA, PROGRAM & PENGGUNA
// =========================================================================
function renderSettingsView() {
  const s = state.data.settings || {};
  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display font-extrabold text-xl">Pengaturan Sistem &amp; Master Data</h1>
          <p class="text-xs text-slate-500">Kelola identitas lembaga, katalog program, dan akun pengguna.</p>
        </div>
        <div class="flex gap-2">
          ${[['identity', 'Profil Lembaga'], ['programs', 'Program Kursus'], ['users', 'Pengguna']].map(([k, lbl]) => `
            <button onclick="state.settingsTab='${k}';renderActiveOnly()" class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${state.settingsTab === k ? 'bg-brand-700 text-white border-brand-700' : 'border-slate-200 dark:border-slate-700'}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      ${state.settingsTab === 'identity' ? `
        <form onsubmit="submitSettings(event)" class="card-ui p-6 grid sm:grid-cols-2 gap-4">
          <div><label class="block text-xs font-semibold mb-1">Nama LKP</label><input id="set-nama" value="${escapeHtml(s.nama_lkp)}" class="input-ui text-xs" required /></div>
          <div><label class="block text-xs font-semibold mb-1">Akreditasi</label><input id="set-akr" value="${escapeHtml(s.akreditasi)}" class="input-ui text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">NPSN</label><input id="set-npsn" value="${escapeHtml(s.npsn)}" class="input-ui text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">WhatsApp Admin</label><input id="set-wa" value="${escapeHtml(s.no_wa)}" class="input-ui text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Nama Pimpinan</label><input id="set-pimp" value="${escapeHtml(s.nama_pimpinan)}" class="input-ui text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">NIP/NRP Pimpinan</label><input id="set-nip" value="${escapeHtml(s.nip_pimpinan)}" class="input-ui text-xs" /></div>
          <div class="sm:col-span-2"><label class="block text-xs font-semibold mb-1">Alamat Lembaga</label><input id="set-alamat" value="${escapeHtml(s.alamat)}" class="input-ui text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Upload Logo Baru (Opsional)</label><input id="set-logo" type="file" accept="image/*" class="input-ui text-xs py-1.5" /></div>
          <div><label class="block text-xs font-semibold mb-1">Upload TTD Pimpinan (Opsional)</label><input id="set-ttd" type="file" accept="image/*" class="input-ui text-xs py-1.5" /></div>
          <div class="sm:col-span-2 flex justify-end"><button type="submit" class="btn-primary text-xs"><i data-lucide="save" class="w-4 h-4"></i> Simpan Profil Lembaga</button></div>
        </form>
      ` : state.settingsTab === 'programs' ? `
        <div class="space-y-3">
          <div class="flex justify-end"><button onclick="openProgramModal()" class="btn-primary text-xs"><i data-lucide="plus" class="w-4 h-4"></i> Tambah Program</button></div>
          <div class="grid md:grid-cols-2 gap-4">
            ${state.data.programs.map(p => `
              <div class="card-ui p-4 flex justify-between gap-3">
                <div>
                  <div class="font-bold text-sm">${escapeHtml(p.nama_program)}</div>
                  <div class="text-xs text-slate-500 mt-1">${p.total_jp} JP • ${formatRp(p.biaya)} • Kuota ${p.kuota}</div>
                  <div class="text-[11px] text-slate-500">${escapeHtml(p.jadwal)}</div>
                </div>
                <button onclick="openProgramModal('${p.id_kelas}')" class="btn-outline text-xs h-fit py-1">Edit</button>
              </div>
            `).join('')}
          </div>
        </div>
      ` : `
        <div class="space-y-3">
          <div class="flex justify-end"><button onclick="openUserModal()" class="btn-primary text-xs"><i data-lucide="user-plus" class="w-4 h-4"></i> Tambah Pengguna</button></div>
          <div class="card-ui overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
                  <tr><th class="p-3">Nama</th><th class="p-3">Email</th><th class="p-3">Role</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
                  ${state.data.users.map(u => {
                    const isSelf = state.user && u.id_user === state.user.id_user;
                    return `
                      <tr>
                        <td class="p-3 font-semibold">
                          ${escapeHtml(u.nama_lengkap)}
                          ${isSelf ? `<span class="ml-1 badge badge-green text-[10px]">Anda</span>` : ''}
                        </td>
                        <td class="p-3">${escapeHtml(u.username_email)}</td>
                        <td class="p-3"><span class="badge badge-blue">${escapeHtml(u.role)}</span></td>
                        <td class="p-3">${statusBadge(u.status_akun)}</td>
                        <td class="p-3 text-right space-x-1 whitespace-nowrap">
                          <button onclick="openUserModal('${u.id_user}')" class="btn-outline text-[11px] py-1 px-2.5">Edit</button>
                          ${!isSelf ? `<button onclick="removeUser('${u.id_user}')" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-[11px] font-semibold">Hapus</button>` : ''}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}

async function submitSettings(e) {
  e.preventDefault();
  setLoading(true, 'Menyimpan profil lembaga...');
  try {
    const logoFile = document.getElementById('set-logo')?.files[0];
    const ttdFile = document.getElementById('set-ttd')?.files[0];
    const res = await apiPost('saveSettings', {
      nama_lkp: document.getElementById('set-nama').value.trim(),
      akreditasi: document.getElementById('set-akr').value.trim(),
      npsn: document.getElementById('set-npsn').value.trim(),
      no_wa: document.getElementById('set-wa').value.trim(),
      nama_pimpinan: document.getElementById('set-pimp').value.trim(),
      nip_pimpinan: document.getElementById('set-nip').value.trim(),
      alamat: document.getElementById('set-alamat').value.trim(),
      logo_base64: logoFile ? await compressImageFile(logoFile, 400, 0.8) : '',
      ttd_base64: ttdFile ? await compressImageFile(ttdFile, 400, 0.8) : ''
    });
    if (res.success) { showToast(res.message); state.shellMounted = ''; await loadBootstrap(true); render(); }
    else showToast(res.message, 'error');
  } finally { setLoading(false); }
}

function openProgramModal(idKelas = '') {
  const p = state.data.programs.find(x => x.id_kelas === idKelas) || { nama_program: '', deskripsi: '', total_jp: 54, biaya: 1500000, jadwal: '', kuota: 25, status: 'Aktif' };
  openModal(`
    <form onsubmit="submitProgram(event,'${idKelas}')" class="p-6 space-y-3">
      <div class="flex justify-between items-center"><h3 class="font-display font-bold text-base">${idKelas ? 'Edit' : 'Tambah'} Program Kursus</h3><button type="button" onclick="closeModal()" class="text-lg">&times;</button></div>
      <div><label class="block text-xs font-semibold mb-1">Nama Program *</label><input id="prg-nama" value="${escapeHtml(p.nama_program)}" required class="input-ui text-xs" /></div>
      <div><label class="block text-xs font-semibold mb-1">Deskripsi</label><textarea id="prg-desc" rows="2" class="input-ui text-xs">${escapeHtml(p.deskripsi)}</textarea></div>
      <div class="grid grid-cols-3 gap-2">
        <div><label class="block text-xs font-semibold mb-1">Total JP</label><input id="prg-jp" type="number" value="${p.total_jp}" class="input-ui text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Biaya (Rp)</label><input id="prg-biaya" type="number" value="${p.biaya}" class="input-ui text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Kuota</label><input id="prg-kuota" type="number" value="${p.kuota}" class="input-ui text-xs" /></div>
      </div>
      <div><label class="block text-xs font-semibold mb-1">Jadwal</label><input id="prg-jadwal" value="${escapeHtml(p.jadwal)}" class="input-ui text-xs" /></div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="btn-outline text-xs">Batal</button><button type="submit" class="btn-primary text-xs">Simpan</button></div>
    </form>
  `, 'max-w-md');
}

async function submitProgram(e, idKelas) {
  e.preventDefault();
  const res = await apiPost('saveProgram', {
    id_kelas: idKelas,
    nama_program: document.getElementById('prg-nama').value.trim(),
    deskripsi: document.getElementById('prg-desc').value.trim(),
    total_jp: Number(document.getElementById('prg-jp').value || 54),
    biaya: Number(document.getElementById('prg-biaya').value || 0),
    kuota: Number(document.getElementById('prg-kuota').value || 25),
    jadwal: document.getElementById('prg-jadwal').value.trim(),
    status: 'Aktif'
  });
  if (res.success) { showToast(res.message); closeModal(); await loadBootstrap(true); renderActiveOnly(); }
}

function openUserModal(idUser = '') {
  const isEdit = Boolean(idUser);
  const u = state.data.users.find(x => x.id_user === idUser) || { nama_lengkap: '', username_email: '', no_wa: '', role: 'Siswa', status_akun: 'Aktif' };
  openModal(`
    <form onsubmit="submitUser(event,'${idUser}')" class="p-6 space-y-3">
      <div class="flex justify-between items-center"><h3 class="font-display font-bold text-base">${isEdit ? 'Edit Pengguna &amp; Password' : 'Tambah Pengguna Baru'}</h3><button type="button" onclick="closeModal()" class="text-lg">&times;</button></div>
      <div><label class="block text-xs font-semibold mb-1">Nama Lengkap *</label><input id="usr-nama" value="${escapeHtml(u.nama_lengkap)}" required class="input-ui text-xs" /></div>
      <div>
        <label class="block text-xs font-semibold mb-1">Email *</label>
        <input id="usr-email" type="email" value="${escapeHtml(u.username_email)}" required class="input-ui text-xs" placeholder="nama@domain.com" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="block text-xs font-semibold mb-1">WhatsApp</label><input id="usr-wa" value="${escapeHtml(u.no_wa)}" class="input-ui text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Role</label><select id="usr-role" class="input-ui text-xs">${['Admin', 'Instruktur', 'Siswa'].map(r => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Status Akun</label>
        <select id="usr-status" class="input-ui text-xs">
          ${['Aktif', 'Nonaktif'].map(st => `<option value="${st}" ${(u.status_akun || 'Aktif') === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">${isEdit ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi *'}</label>
        <div class="relative">
          <input id="usr-pass" type="password" ${isEdit ? '' : 'required'} minlength="6" autocomplete="new-password" class="input-ui text-xs pr-9" placeholder="${isEdit ? 'Kosongkan jika tidak ingin mengganti password' : 'Minimal 6 karakter'}" />
          <button type="button" onclick="togglePasswordVisibility('usr-pass')" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" title="Tampilkan/Sembunyikan">
            <i data-lucide="eye" class="w-4 h-4"></i>
          </button>
        </div>
        <p class="text-[10px] text-slate-500 mt-1">${isEdit ? 'Isi minimal 6 karakter untuk mereset kata sandi pengguna ini.' : 'Kata sandi otomatis dienkripsi (SHA-256) saat disimpan.'}</p>
      </div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="btn-outline text-xs">Batal</button><button type="submit" class="btn-primary text-xs">Simpan</button></div>
    </form>
  `, 'max-w-md');
}

async function submitUser(e, idUser) {
  e.preventDefault();
  const passVal = (document.getElementById('usr-pass')?.value || '').trim();
  if (passVal && passVal.length < 6) {
    return showToast('Kata sandi minimal 6 karakter.', 'warning');
  }
  const payload = {
    id_user: idUser,
    nama_lengkap: document.getElementById('usr-nama').value.trim(),
    username_email: document.getElementById('usr-email').value.trim(),
    no_wa: document.getElementById('usr-wa').value.trim(),
    role: document.getElementById('usr-role').value,
    status_akun: document.getElementById('usr-status')?.value || 'Aktif'
  };
  if (idUser) {
    if (passVal) payload.new_password = passVal;
  } else {
    payload.password = passVal;
  }
  setLoading(true, 'Menyimpan data pengguna...');
  try {
    const res = await apiPost('saveUser', payload);
    if (res.success) {
      if (idUser && state.user && idUser === state.user.id_user) {
        state.user = {
          ...state.user,
          nama_lengkap: payload.nama_lengkap,
          username_email: payload.username_email.toLowerCase(),
          no_wa: payload.no_wa,
          role: payload.role
        };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
        state.shellMounted = '';
      }
      showToast(passVal && idUser ? 'Data pengguna & kata sandi diperbarui.' : res.message);
      closeModal();
      await loadBootstrap(true);
      render();
    } else {
      showToast(res.message || 'Gagal menyimpan pengguna.', 'error');
    }
  } finally {
    setLoading(false);
  }
}

async function removeUser(idUser) {
  const nama = getUserName(idUser);
  if (!confirm(`Hapus permanen pengguna "${nama}"? Akun ini tidak akan bisa login lagi.`)) return;
  setLoading(true, 'Menghapus pengguna...');
  try {
    const res = await apiPost('deleteUser', { id_user: idUser });
    if (res.success) {
      showToast(res.message || 'Pengguna berhasil dihapus.');
      await loadBootstrap(true);
      renderActiveOnly();
    } else {
      showToast(res.message || 'Gagal menghapus pengguna.', 'error');
    }
  } finally {
    setLoading(false);
  }
}


// =========================================================================
// 9B. GALERI KEGIATAN & DOKUMENTASI (UPLOAD, FILTER, LIGHTBOX, OPTIMISTIC)
// =========================================================================
const GALLERY_CATEGORIES = ['Semua', 'Pelatihan', 'Uji Kompetensi', 'Wisuda', 'Kegiatan Umum'];

function getFilteredGallery() {
  const list = state.data?.gallery || [];
  const q = (state.searchQuery || '').toLowerCase().trim();
  return list.filter(g => {
    const matchCat = state.galleryCategory === 'Semua' || g.kategori === state.galleryCategory;
    const matchQ = !q || (String(g.judul || '') + ' ' + String(g.deskripsi || '') + ' ' + String(g.kategori || '')).toLowerCase().includes(q);
    return matchCat && matchQ;
  });
}

function renderGalleryView() {
  const canUpload = state.user && (state.user.role === 'Admin' || state.user.role === 'Instruktur');
  const totalPhotos = (state.data?.gallery || []).length;
  const isPublicMode = !state.user;

  return `
    <div class="space-y-5 fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="font-display font-extrabold text-xl">Galeri Kegiatan &amp; Dokumentasi</h1>
            <span class="badge badge-blue">${totalPhotos} Foto</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Arsip dokumentasi pelatihan vokasi, uji kompetensi, dan kegiatan resmi LKP Gama.</p>
        </div>
        ${canUpload ? `
          <button onclick="openGalleryUploadModal()" class="btn-primary text-xs shrink-0">
            <i data-lucide="image-plus" class="w-4 h-4"></i> Upload Foto Kegiatan
          </button>
        ` : ''}
      </div>

      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap gap-1.5">
          ${GALLERY_CATEGORIES.map(cat => `
            <button onclick="state.galleryCategory='${cat}';refreshGalleryGrid()" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${state.galleryCategory === cat ? 'bg-brand-700 text-white border-brand-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-600'}">
              ${cat}
            </button>
          `).join('')}
        </div>
        ${isPublicMode ? `
          <div class="relative w-full md:w-64">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input type="text" value="${escapeHtml(state.searchQuery)}" oninput="onSearchDebounced(this.value,'gallery')" placeholder="Cari dokumentasi..." class="input-ui pl-9 py-1.5 text-xs" />
          </div>
        ` : ''}
      </div>

      <div id="gallery-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        ${renderGalleryGrid()}
      </div>
    </div>
  `;
}

function renderGalleryGrid() {
  const canManage = state.user && (state.user.role === 'Admin' || state.user.role === 'Instruktur');
  const items = getFilteredGallery();

  if (!items.length) {
    return `
      <div class="col-span-full card-ui p-10 text-center space-y-2">
        <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <i data-lucide="images" class="w-6 h-6"></i>
        </div>
        <div class="font-display font-bold text-sm">Belum Ada Foto Dokumentasi</div>
        <p class="text-xs text-slate-500">Foto kegiatan yang diunggah akan tampil di sini secara otomatis.</p>
        ${canManage ? `<button onclick="openGalleryUploadModal()" class="btn-primary text-xs mt-2"><i data-lucide="upload" class="w-3.5 h-3.5"></i> Upload Foto Pertama</button>` : ''}
      </div>
    `;
  }

  return items.map((g, idx) => `
    <article class="card-ui gallery-card overflow-hidden flex flex-col justify-between group">
      <div>
        <div onclick="openGalleryLightbox(${idx})" class="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer">
          <img
            src="${escapeHtml(g.foto_url)}"
            alt="${escapeHtml(g.judul)}"
            loading="lazy"
            decoding="async"
            onerror="this.src='data:image/svg+xml;utf8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22%3E%3Crect width=%22400%22 height=%22300%22 fill=%22%23e2e8f0%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 fill=%22%2364748b%22 font-family=%22sans-serif%22 font-size=%2214%22 text-anchor=%22middle%22%3EGambar tidak tersedia%3C/text%3E%3C/svg%3E'"
            class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
            <span class="text-[11px] text-white font-semibold flex items-center gap-1"><i data-lucide="maximize-2" class="w-3.5 h-3.5"></i> Perbesar</span>
          </div>
          <span class="absolute top-2.5 left-2.5 badge badge-blue shadow-sm text-[10px]">${escapeHtml(g.kategori || 'Kegiatan')}</span>
        </div>
        <div class="p-3.5">
          <div class="text-[10px] text-slate-500 flex items-center gap-1.5">
            <i data-lucide="calendar" class="w-3 h-3"></i>
            <span>${formatDateId(g.tanggal_kegiatan || g.created_at)}</span>
          </div>
          <h3 onclick="openGalleryLightbox(${idx})" class="font-display font-bold text-sm mt-1 leading-snug line-clamp-2 cursor-pointer hover:text-brand-700 dark:hover:text-blue-400">
            ${escapeHtml(g.judul)}
          </h3>
          ${g.deskripsi ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">${escapeHtml(g.deskripsi)}</p>` : ''}
        </div>
      </div>
      ${canManage ? `
        <div class="px-3.5 py-2.5 border-t border-slate-100 dark:border-slate-700/70 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-900/30">
          <span class="text-[10px] text-slate-400 truncate">Oleh: ${escapeHtml(g.uploaded_by || 'Admin')}</span>
          <div class="flex items-center gap-1 shrink-0">
            <button onclick="openGalleryUploadModal('${g.id_galeri}')" class="p-1.5 rounded-md text-slate-500 hover:text-brand-700 hover:bg-blue-50 dark:hover:bg-blue-950/40" title="Edit">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="removeGalleryItem('${g.id_galeri}')" class="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40" title="Hapus">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      ` : ''}
    </article>
  `).join('');
}

function refreshGalleryGrid() {
  if (state.shellMounted === 'app') {
    renderActiveOnly();
  } else {
    render();
  }
}

function openGalleryUploadModal(idGaleri = '') {
  const isEdit = Boolean(idGaleri);
  const g = (state.data?.gallery || []).find(x => x.id_galeri === idGaleri) || {
    judul: '', kategori: 'Pelatihan', tanggal_kegiatan: new Date().toISOString().slice(0, 10), deskripsi: '', foto_url: ''
  };
  state.galleryUploadDataUrl = '';

  openModal(`
    <form onsubmit="submitGalleryItem(event,'${idGaleri}')" class="p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-display font-bold text-base">${isEdit ? 'Edit Dokumentasi Kegiatan' : 'Upload Foto Kegiatan Baru'}</h3>
        <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
      </div>

      <div>
        <label class="block text-xs font-semibold mb-1.5">Foto Kegiatan ${isEdit ? '(Opsional — kosongkan jika tetap)' : '*'}</label>
        <div id="gal-dropzone"
          onclick="document.getElementById('gal-file').click()"
          ondragover="event.preventDefault();this.classList.add('dropzone-active')"
          ondragleave="this.classList.remove('dropzone-active')"
          ondrop="handleGalleryDrop(event)"
          class="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-4 text-center cursor-pointer hover:border-brand-700 transition-colors bg-slate-50/70 dark:bg-slate-900/40">
          <input id="gal-file" type="file" accept="image/*" class="hidden" onchange="handleGalleryFileSelect(this.files[0])" />
          <div id="gal-preview-wrap" class="${g.foto_url ? '' : 'hidden'} mb-2">
            <img id="gal-preview-img" src="${escapeHtml(g.foto_url)}" alt="Preview" class="max-h-48 mx-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700" />
          </div>
          <div id="gal-drop-hint" class="text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <i data-lucide="upload-cloud" class="w-7 h-7 mx-auto text-brand-700 dark:text-blue-400"></i>
            <div class="font-semibold text-slate-700 dark:text-slate-200">Klik atau seret foto ke sini</div>
            <div class="text-[11px]">JPG / PNG / WebP • Otomatis dikompresi agar cepat &amp; ringan</div>
          </div>
          <div id="gal-file-meta" class="text-[11px] font-semibold text-emerald-600 mt-1.5"></div>
        </div>
      </div>

      <div>
        <label class="block text-xs font-semibold mb-1">Judul Kegiatan *</label>
        <input id="gal-judul" type="text" required value="${escapeHtml(g.judul)}" class="input-ui text-xs" placeholder="Contoh: Praktik Desain Grafis Angkatan XIII" />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold mb-1">Kategori</label>
          <select id="gal-kategori" class="input-ui text-xs">
            ${GALLERY_CATEGORIES.filter(c => c !== 'Semua').map(c => `<option value="${c}" ${g.kategori === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Tanggal Kegiatan</label>
          <input id="gal-tanggal" type="date" value="${escapeHtml(String(g.tanggal_kegiatan || '').slice(0, 10))}" class="input-ui text-xs" />
        </div>
      </div>

      <div>
        <label class="block text-xs font-semibold mb-1">Deskripsi Singkat</label>
        <textarea id="gal-desc" rows="2" class="input-ui text-xs" placeholder="Keterangan singkat dokumentasi kegiatan...">${escapeHtml(g.deskripsi)}</textarea>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="btn-outline text-xs">Batal</button>
        <button type="submit" class="btn-primary text-xs"><i data-lucide="save" class="w-4 h-4"></i> ${isEdit ? 'Simpan Perubahan' : 'Unggah ke Galeri'}</button>
      </div>
    </form>
  `, 'max-w-lg');
}

function handleGalleryDrop(e) {
  e.preventDefault();
  document.getElementById('gal-dropzone')?.classList.remove('dropzone-active');
  const file = e.dataTransfer?.files?.[0];
  if (file) handleGalleryFileSelect(file);
}

async function handleGalleryFileSelect(file) {
  if (!file || !file.type.startsWith('image/')) {
    return showToast('Pilih file gambar (JPG, PNG, atau WebP).', 'warning');
  }
  const origKb = Math.round(file.size / 1024);
  const dataUrl = await compressImageFile(file, 1280, 0.78);
  const compKb = Math.round((dataUrl.length * 0.75) / 1024);
  state.galleryUploadDataUrl = dataUrl;

  const img = document.getElementById('gal-preview-img');
  const wrap = document.getElementById('gal-preview-wrap');
  const meta = document.getElementById('gal-file-meta');
  if (img && wrap) {
    img.src = dataUrl;
    wrap.classList.remove('hidden');
  }
  if (meta) meta.textContent = `Siap unggah: ${file.name} (${origKb} KB → ${compKb} KB)`;
}

async function submitGalleryItem(e, idGaleri) {
  e.preventDefault();
  if (!idGaleri && !state.galleryUploadDataUrl) {
    return showToast('Silakan pilih foto kegiatan terlebih dahulu.', 'warning');
  }
  const payload = {
    id_galeri: idGaleri,
    judul: document.getElementById('gal-judul').value.trim(),
    kategori: document.getElementById('gal-kategori').value,
    tanggal_kegiatan: document.getElementById('gal-tanggal').value,
    deskripsi: document.getElementById('gal-desc').value.trim(),
    foto_base64: state.galleryUploadDataUrl || ''
  };

  setLoading(true, idGaleri ? 'Memperbarui dokumentasi...' : 'Mengunggah foto ke Google Drive...');
  try {
    const res = await apiPost('saveGalleryItem', payload);
    if (res.success) {
      if (!state.data.gallery) state.data.gallery = [];
      if (res.data) {
        const idx = state.data.gallery.findIndex(x => x.id_galeri === res.data.id_galeri);
        if (idx >= 0) state.data.gallery[idx] = res.data;
        else state.data.gallery.unshift(res.data);
        saveLocalCache(STORAGE_KEYS.BOOT_CACHE, state.data);
      }
      state.galleryUploadDataUrl = '';
      showToast(res.message);
      closeModal();
      refreshGalleryGrid();
    } else {
      showToast(res.message || 'Gagal mengunggah foto.', 'error');
    }
  } finally {
    setLoading(false);
  }
}

async function removeGalleryItem(idGaleri) {
  if (!confirm('Hapus foto dokumentasi ini secara permanen?')) return;
  const prev = (state.data?.gallery || []).slice();
  // Optimistic UI update (0ms)
  state.data.gallery = prev.filter(g => g.id_galeri !== idGaleri);
  refreshGalleryGrid();

  const res = await apiPost('deleteGalleryItem', { id_galeri: idGaleri });
  if (res.success) {
    saveLocalCache(STORAGE_KEYS.BOOT_CACHE, state.data);
    showToast(res.message);
  } else {
    state.data.gallery = prev;
    refreshGalleryGrid();
    showToast(res.message || 'Gagal menghapus foto.', 'error');
  }
}

function openGalleryLightbox(idx) {
  const items = getFilteredGallery();
  if (!items.length || idx < 0 || idx >= items.length) return;
  state.galleryLightboxIdx = idx;
  const g = items[idx];
  const hasPrev = idx > 0;
  const hasNext = idx < items.length - 1;

  openModal(`
    <div class="bg-slate-950 text-white rounded-xl overflow-hidden">
      <div class="relative bg-black flex items-center justify-center min-h-[260px] max-h-[68vh]">
        <img src="${escapeHtml(g.foto_url)}" alt="${escapeHtml(g.judul)}" class="max-h-[68vh] w-auto object-contain" />
        <button onclick="closeModal()" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center" title="Tutup">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
        ${hasPrev ? `<button onclick="openGalleryLightbox(${idx - 1})" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"><i data-lucide="chevron-left" class="w-5 h-5"></i></button>` : ''}
        ${hasNext ? `<button onclick="openGalleryLightbox(${idx + 1})" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"><i data-lucide="chevron-right" class="w-5 h-5"></i></button>` : ''}
      </div>
      <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="badge badge-blue text-[10px]">${escapeHtml(g.kategori)}</span>
            <span class="text-[11px] text-slate-400">${formatDateId(g.tanggal_kegiatan || g.created_at)}</span>
            <span class="text-[11px] text-slate-500">• ${idx + 1} / ${items.length}</span>
          </div>
          <h3 class="font-display font-bold text-base">${escapeHtml(g.judul)}</h3>
          ${g.deskripsi ? `<p class="text-xs text-slate-300">${escapeHtml(g.deskripsi)}</p>` : ''}
        </div>
        <a href="${escapeHtml(g.foto_url)}" target="_blank" rel="noopener" class="btn-outline border-slate-700 text-slate-200 hover:bg-slate-800 text-xs shrink-0">
          <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Buka Asli
        </a>
      </div>
    </div>
  `, 'max-w-4xl');
}

// =========================================================================
// 10. INISIALISASI APLIKASI (BOOTSTRAP)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.toggle('dark', state.darkMode);
  document.getElementById('modal-root')?.addEventListener('click', e => {
    if (e.target.id === 'modal-root') { closeModal(); state.galleryLightboxIdx = -1; }
  });
  document.addEventListener('keydown', e => {
    const modalOpen = !document.getElementById('modal-root')?.classList.contains('hidden');
    if (!modalOpen) return;
    if (e.key === 'Escape') { closeModal(); state.galleryLightboxIdx = -1; }
    if (state.galleryLightboxIdx >= 0) {
      if (e.key === 'ArrowRight') openGalleryLightbox(state.galleryLightboxIdx + 1);
      if (e.key === 'ArrowLeft') openGalleryLightbox(state.galleryLightboxIdx - 1);
    }
  });


  const params = new URLSearchParams(window.location.search);
  const verifyParam = params.get('verify');
  if (verifyParam) {
    state.verifyCode = verifyParam;
    state.view = 'verify';
    loadPublic(true).finally(() => handleVerifyCertificate());
    return;
  }

  if (state.token && state.user) {
    navigate('dashboard');
  } else {
    const vParam = params.get('view');
    navigate(vParam === 'catalog' || vParam === 'gallery' ? vParam : 'login');
  }
});
