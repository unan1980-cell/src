/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GuestEntry, GuestPurpose, GuestStatus } from './types';

export const KPU_STAFF_LIST = [
  "Ketua KPU",
  "Anggota KPU Divisi Teknis",
  "Anggota KPU Divisi Hukum",
  "Anggota KPU Divisi SDM",
  "Anggota KPU Divisi Sosialisasi",
  "Sekretaris",
  "Kasubbag Teknis",
  "Kasubbag Hukum",
  "Kasubbag Umum",
  "Staf"
];

export const PURPOSE_OPTIONS: GuestPurpose[] = [
  'Konsultasi',
  'Pengaduan',
  'Koordinasi',
  'Kunjungan Resmi',
  'Lainnya'
];

export const PURPOSE_COLORS: Record<GuestPurpose, string> = {
  'Konsultasi': '#3B82F6', // Blue
  'Pengaduan': '#EF4444', // Red
  'Koordinasi': '#10B981', // Emerald
  'Kunjungan Resmi': '#F59E0B', // Amber
  'Lainnya': '#8B5CF6' // Purple
};

// Generates realistic mock guest entries for the past few days to make the charts and tables immediately look elegant and populated
export function generateMockGuests(): GuestEntry[] {
  const purposes: GuestPurpose[] = ['Konsultasi', 'Pengaduan', 'Koordinasi', 'Kunjungan Resmi', 'Lainnya'];
  const statuses: GuestStatus[] = ['Selesai', 'Sedang Dilayani', 'Menunggu'];
  const names = [
    "Ahmad Fauzi", "Siti Aminah", "Budi Hermawan", "Dewi Lestari", 
    "Rudi Tabuti", "Mega Utami", "Hendra Wijaya", "Rina Marlina",
    "Yusuf Mansur", "Fitri Handayani", "Zulkifli Hasan", "Amiruddin"
  ];
  const institutions = [
    "Partai Demokrasi Indonesia Perjuangan (PDIP)", "Partai Golkar", 
    "Polres Pariaman", "Bawaslu Kota Pariaman", "Dinas Kependudukan & Catatan Sipil",
    "PWI Pariaman (Wartawan)", "Masyarakat Umum", "Kecamatan Pariaman Tengah",
    "Partai Gerindra", "Partai NasDem", "LSM Pariaman Madani", "Universitas Sumatra Barat"
  ];

  const now = new Date();
  const mockList: GuestEntry[] = [];

  // Generate for the last 7 days
  for (let i = 0; i < 15; i++) {
    const date = new Date();
    // Distribute entries over the last 7 days
    const daysAgo = Math.floor(i / 2.2);
    date.setDate(now.getDate() - daysAgo);
    
    // Set realistic business hours
    date.setHours(8 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60), 0);
    
    const queueIndex = i + 1;
    const queueNumber = String(queueIndex).padStart(3, '0');
    
    // Pick unique combination
    const name = names[i % names.length];
    const institution = institutions[i % institutions.length];
    const purpose = purposes[i % purposes.length];
    const staff = KPU_STAFF_LIST[i % KPU_STAFF_LIST.length];
    const status = i < 2 ? 'Menunggu' : i < 4 ? 'Sedang Dilayani' : 'Selesai';
    
    // Distinct realistic feedback examples for the mock guests
    const impressionOptions = [
      "Pelayanan sangat cepat, ramah, dan informatif.",
      "Petugas KPU sangat kooperatif dan penjelasannya mudah dipahami.",
      "Kantor bersih, nyaman, dan protokol pelayanan dijalankan dengan sangat tertib.",
      "Sesi koordinasi berjalan tepat waktu dan sangat solutif.",
      "Sangat memuaskan, petugas melayani dengan senyum dan ramah."
    ];
    const suggestionsOptions = [
      "Pertahankan kualitas pelayanan yang responsif seperti ini.",
      "Mungkin bisa ditambahkan papan penunjuk alur pelayanan di lobby.",
      "Penyediaan air minum atau dispenser bagi tamu di ruang tunggu.",
      "Sosialisasi pendaftaran berkas digital agar lebih rutin dilakukan.",
      "Sistem antrian digital ini sangat baik, mohon dipertahankan terus."
    ];

    mockList.push({
      id: `mock-${i}`,
      queueNumber,
      createdAt: date.toISOString(),
      fullName: name,
      institution,
      phoneNumber: `08${Math.floor(11000000 + Math.random() * 88000000)}`,
      alamat: `Desa Air Santok No. ${1 + i}, Pariaman Timur`,
      purpose,
      notes: `Keperluan mengenai ${purpose.toLowerCase()} untuk persiapan dokumen Pemilihan/Pilkada Kota Pariaman.`,
      impression: impressionOptions[i % impressionOptions.length],
      suggestions: suggestionsOptions[i % suggestionsOptions.length],
      staffName: staff,
      signature: generateDummySignatureSvg(),
      status,
    });
  }

  // Sort them by date descending (latest first)
  return mockList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// Generate a nice dummy signature svg path representation to avoid empty canvases on mock data
function generateDummySignatureSvg(): string {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100"><path d="M20,60 Q50,20 100,50 T180,40 M60,80 Q90,30 110,70" fill="none" stroke="red" stroke-width="3" stroke-linecap="round"/></svg>`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }) + ' WIB';
}

export function exportToCSV(guests: GuestEntry[]) {
  const headers = ['No. Urut', 'Tanggal & Jam', 'Nama Lengkap', 'Instansi', 'Nomor HP', 'Alamat', 'Keperluan', 'Petugas yang Dituju', 'Keterangan', 'Kesan Tamu', 'Masukan Tamu', 'Status'];
  const rows = guests.map((g, idx) => [
    g.queueNumber,
    new Date(g.createdAt).toLocaleString('id-ID'),
    g.fullName,
    g.institution,
    g.phoneNumber,
    g.alamat || '',
    g.purpose,
    g.staffName,
    g.notes.replace(/\n/g, ' '),
    g.impression.replace(/\n/g, ' '),
    g.suggestions.replace(/\n/g, ' '),
    g.status
  ]);

  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
    + [headers.join(','), ...rows.map(e => e.map(item => `"${(item || '').replace(/"/g, '""')}"`).join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  const now = new Date().toISOString().split('T')[0];
  link.setAttribute("download", `Buku_Tamu_KPU_Pariaman_${now}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
