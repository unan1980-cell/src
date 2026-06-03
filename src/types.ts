/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GuestPurpose = 'Konsultasi' | 'Pengaduan' | 'Koordinasi' | 'Kunjungan Resmi' | 'Lainnya';

export type GuestStatus = 'Menunggu' | 'Sedang Dilayani' | 'Selesai';

export interface GuestEntry {
  id: string; // Unique UUID or timestamp-based ID
  queueNumber: string; // Dynamic format like "A-01", "001" etc., resets daily
  createdAt: string; // ISO DateTime string
  fullName: string;
  institution: string;
  phoneNumber: string;
  alamat: string; // Alamat Tamu
  purpose: GuestPurpose;
  notes: string;
  impression: string; // Kesan Tamu
  suggestions: string; // Masukan Tamu
  staffName: string;
  signature: string; // Base64 data URL
  status: GuestStatus;
}

export interface AdminStats {
  todayCount: number;
  monthCount: number;
  totalCount: number;
  purposeDistribution: Record<GuestPurpose, number>;
  lastSevenDays: { date: string; count: number }[];
}

export interface GuestFilter {
  date: string; // YYYY-MM-DD or empty
  purpose: string; // Purpose value or 'all'
  status: string; // Status value or 'all'
  searchQuery: string; // Search by name or instansi or NIK
}
