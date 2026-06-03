/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, Calendar, BarChart3, PieChart, Search, Filter, 
  Download, Printer, Trash2, Eye, RefreshCw, X, ChevronRight, FileSpreadsheet, CheckSquare, KeyRound
} from 'lucide-react';
import { GuestEntry, GuestPurpose, GuestStatus, GuestFilter } from '../types';
import { formatDateTime, exportToCSV, KPU_STAFF_LIST, PURPOSE_COLORS } from '../data';

interface AdminDashboardProps {
  guests: GuestEntry[];
  onUpdateStatus: (id: string, status: GuestStatus) => void;
  onDeleteGuest: (id: string) => void;
  onClearAll: () => void;
}

export default function AdminDashboard({ guests, onUpdateStatus, onDeleteGuest, onClearAll }: AdminDashboardProps) {
  // Search and Filter State
  const [filter, setFilter] = useState<GuestFilter>({
    date: '',
    purpose: 'all',
    status: 'all',
    searchQuery: '',
  });

  // Selected Guest for Detail Modal
  const [selectedGuest, setSelectedGuest] = useState<GuestEntry | null>(null);

  // Change Password State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Statistics Calculations
  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let todayCount = 0;
    let monthCount = 0;
    const totalCount = guests.length;

    const purposeMap: Record<GuestPurpose, number> = {
      'Konsultasi': 0,
      'Pengaduan': 0,
      'Koordinasi': 0,
      'Kunjungan Resmi': 0,
      'Lainnya': 0
    };

    // Prepare container for last 7 days including today
    const last7DaysMap: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dayKey = d.toISOString().split('T')[0];
      last7DaysMap[dayKey] = 0;
    }

    guests.forEach(g => {
      const gDate = new Date(g.createdAt);
      const gDateStr = g.createdAt.split('T')[0];
      const gMonthStr = g.createdAt.substring(0, 7);

      if (gDateStr === todayStr) todayCount++;
      if (gMonthStr === thisMonthStr) monthCount++;

      if (purposeMap[g.purpose] !== undefined) {
        purposeMap[g.purpose]++;
      } else {
        purposeMap['Lainnya']++;
      }

      if (last7DaysMap[gDateStr] !== undefined) {
        last7DaysMap[gDateStr]++;
      }
    });

    const lastSevenDays = Object.entries(last7DaysMap).map(([date, count]) => {
      const d = new Date(date);
      const indOfDay = d.toLocaleDateString('id-ID', { weekday: 'short' });
      const indOfDate = d.getDate();
      return {
        date: `${indOfDay} ${indOfDate}`,
        count
      };
    });

    return {
      todayCount,
      monthCount,
      totalCount,
      purposeDistribution: purposeMap,
      lastSevenDays
    };
  }, [guests]);

  // Filter and Search logic on Guest list
  const filteredGuests = useMemo(() => {
    return guests.filter(g => {
      // Date Filter
      if (filter.date) {
        const guestDateStr = g.createdAt.split('T')[0];
        if (guestDateStr !== filter.date) return false;
      }

      // Purpose Filter
      if (filter.purpose !== 'all') {
        if (g.purpose !== filter.purpose) return false;
      }

      // Status Filter
      if (filter.status !== 'all') {
        if (g.status !== filter.status) return false;
      }

      // Search Query
      if (filter.searchQuery.trim()) {
        const query = filter.searchQuery.toLowerCase();
        const matchesName = g.fullName.toLowerCase().includes(query);
        const matchesInstitution = g.institution.toLowerCase().includes(query);
        const matchesAlamat = g.alamat ? g.alamat.toLowerCase().includes(query) : false;
        const matchesPhone = g.phoneNumber.toLowerCase().includes(query);
        const matchesNotes = g.notes.toLowerCase().includes(query);
        const matchesImpression = g.impression ? g.impression.toLowerCase().includes(query) : false;
        const matchesSuggestions = g.suggestions ? g.suggestions.toLowerCase().includes(query) : false;
        
        if (!matchesName && !matchesAlamat && !matchesInstitution && !matchesPhone && !matchesNotes && !matchesImpression && !matchesSuggestions) return false;
      }

      return true;
    });
  }, [guests, filter]);

  const handlePrintDailyReport = () => {
    window.print();
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 4) {
      setPasswordError('Password baru harus minimal 4 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password tidak cocok.');
      return;
    }

    localStorage.setItem('kpu_admin_password', newPassword);
    setPasswordSuccess('Password administrator berhasil diperbarui!');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => {
      setIsChangingPassword(false);
      setPasswordSuccess('');
    }, 1850);
  };

  const confirmDelete = (g: GuestEntry) => {
    const verified = window.confirm(`Apakah Anda yakin ingin menghapus data kunjungan "${g.fullName}" dari daftar?`);
    if (verified) {
      onDeleteGuest(g.id);
      if (selectedGuest?.id === g.id) {
        setSelectedGuest(null);
      }
    }
  };

  const handleStatusBadgeClick = (gId: string, currentStatus: GuestStatus) => {
    const statusCycle: Record<GuestStatus, GuestStatus> = {
      'Menunggu': 'Sedang Dilayani',
      'Sedang Dilayani': 'Selesai',
      'Selesai': 'Menunggu'
    };
    onUpdateStatus(gId, statusCycle[currentStatus]);
  };

  // Safe maximum calculation for chart scaling
  const maxVisitsIn7Days = Math.max(...stats.lastSevenDays.map(d => d.count), 4);

  return (
    <div className="py-6 sm:py-8 space-y-8 print:py-0 print:space-y-4">
      
      {/* Header Admin Info (Hidden in normal print, custom style) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5 print:hidden">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Admin Dashboard</h2>
          <p className="text-sm text-slate-500">Monitoring & laporan daftar tamu KPU Kota Pariaman.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportToCSV(filteredGuests)}
            className="flex items-center space-x-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-all shadow"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={handlePrintDailyReport}
            className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-all shadow"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>

          <button
            onClick={() => {
              setIsChangingPassword(true);
              setPasswordError('');
              setPasswordSuccess('');
            }}
            className="flex items-center space-x-1.5 bg-[#800A0C] hover:bg-[#590507] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-all shadow"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Ganti Password</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm("PENTING: Apakah Anda yakin ingin mengosongkan seluruh data tamu dan mereset antrian? Tindakan ini tidak dapat dibatalkan.")) {
                onClearAll();
              }
            }}
            className="flex items-center space-x-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold text-xs px-3.5 py-2 rounded-lg transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Data</span>
          </button>
        </div>
      </div>

      {/* STATS COUNT GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 print:grid-cols-3 print:gap-4">
        {/* Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-[#800A0C]/5 rounded-bl-full group-hover:scale-110 transition-transform" />
          <div className="p-3.5 rounded-xl bg-red-50 text-[#800A0C] flex-shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Tamu Hari Ini</span>
            <span className="text-3xl font-black text-slate-800 leading-none block mt-1">{stats.todayCount}</span>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-[#FFC72C]/10 rounded-bl-full group-hover:scale-110 transition-transform" />
          <div className="p-3.5 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Bulan Ini</span>
            <span className="text-3xl font-black text-slate-800 leading-none block mt-1">{stats.monthCount}</span>
          </div>
        </div>

        {/* Overall */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-slate-500/5 rounded-bl-full group-hover:scale-110 transition-transform" />
          <div className="p-3.5 rounded-xl bg-slate-100 text-slate-800 flex-shrink-0">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Total Keseluruhan</span>
            <span className="text-3xl font-black text-slate-800 leading-none block mt-1">{stats.totalCount}</span>
          </div>
        </div>
      </div>

      {/* CHARTS CONTAINER (Hidden during print report as requested) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:hidden">
        {/* Visitors Chart last 7 days */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#800A0C]" />
              Grafik Kunjungan (7 Hari Terakhir)
            </h3>
            <span className="text-[10px] bg-red-50 text-[#800A0C] px-2 py-0.5 rounded-full font-bold">
              Real-time
            </span>
          </div>

          {/* SVG representation of Bar Chart */}
          <div className="h-60 flex flex-col justify-between">
            <div className="flex-1 flex items-end justify-between items-stretch gap-2.5 px-2 relative pt-6">
              {/* grid line helpers */}
              <div className="absolute left-0 right-0 top-6 border-t border-slate-100 pointer-events-none" />
              <div className="absolute left-0 right-0 top-1/2 border-t border-slate-100 pointer-events-none" />
              
              {stats.lastSevenDays.map((day, idx) => {
                const heightPercent = maxVisitsIn7Days > 0 ? (day.count / maxVisitsIn7Days) * 100 : 0;
                return (
                  <div key={idx} className="flex-1 flex flex-col justify-end items-center group relative cursor-pointer">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-[#800A0C] text-white text-[11px] font-bold px-2 py-1 rounded shadow pointer-events-none transition-all duration-150 z-10 whitespace-nowrap">
                      {day.count} Tamu
                    </div>
                    {/* Interactive Bar */}
                    <div 
                      style={{ height: `${Math.max(heightPercent, 2)}%` }}
                      className="w-full bg-slate-200 group-hover:bg-[#FFC72C] rounded-t-md transition-all duration-300 relative overflow-hidden"
                    >
                      {day.count > 0 && (
                        <div className="absolute inset-0 bg-[#800A0C] opacity-85 group-hover:opacity-0 transition-opacity" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* X Axis Labels */}
            <div className="flex justify-between mt-3 text-[11px] text-slate-500 font-semibold px-2">
              {stats.lastSevenDays.map((day, idx) => (
                <div key={idx} className="flex-1 text-center whitespace-normal truncate">
                  {day.date}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Guest Purpose Breakdown segmented Donut/Pie Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#800A0C]" />
              Persentase Keperluan Kunjungan
            </h3>
            <span className="text-[10px] bg-red-50 text-[#800A0C] px-2 py-0.5 rounded-full font-bold">
              Kategori
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center h-full">
            {/* Custom vector representation of segmented chart */}
            <div className="sm:col-span-5 flex justify-center py-2">
              <div className="relative w-36 h-36 flex items-center justify-center">
                
                {/* SVG segment block */}
                <svg width="100%" height="100%" viewBox="0 0 42 42" className="transform -rotate-90">
                  <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4.5" />
                  
                  {(() => {
                    const totalDistCount = stats.totalCount;
                    if (totalDistCount === 0) {
                      return <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#cbd5e1" strokeWidth="4.5" />;
                    }
                    
                    let accumulatedPercent = 0;
                    return Object.entries(stats.purposeDistribution).map(([purposeStr, count], index) => {
                      const purpose = purposeStr as GuestPurpose;
                      const countNum = count as number;
                      const percentage = (countNum / totalDistCount) * 100;
                      if (percentage === 0) return null;
                      
                      const strokeDasharray = `${percentage} ${100 - percentage}`;
                      const strokeDashoffset = 100 - accumulatedPercent;
                      accumulatedPercent += percentage;
                      
                      return (
                        <circle
                          key={index}
                          cx="21"
                          cy="21"
                          r="15.915"
                          fill="transparent"
                          stroke={PURPOSE_COLORS[purpose]}
                          strokeWidth="4.5"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-500 hover:stroke-amber-500 cursor-pointer"
                        />
                      );
                    });
                  })()}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-full m-5 shadow-inner">
                  <span className="text-2xl font-black text-slate-800 leading-none">
                    {stats.totalCount}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">
                    Total
                  </span>
                </div>
              </div>
            </div>

            {/* Custom dynamic legend with count and color identifiers */}
            <div className="sm:col-span-7 space-y-2.5">
              {Object.entries(stats.purposeDistribution).map(([purposeVal, count]) => {
                const purpose = purposeVal as GuestPurpose;
                const countNum = count as number;
                const totalDistCount = stats.totalCount;
                const percent = totalDistCount > 0 ? Math.round((countNum / totalDistCount) * 100) : 0;
                
                return (
                  <div key={purpose} className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <div className="flex items-center space-x-2">
                      <span 
                        style={{ backgroundColor: PURPOSE_COLORS[purpose] }}
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                      />
                      <span className="text-slate-650">{purpose}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-normal">({count})</span>
                      <span className="text-slate-800 font-bold font-mono min-w-[28px] text-right">{percent}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & GUEST TABLE SECTION */}
      <div id="filter-table-section" className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden">
        
        {/* Table/Filter Banner controls info */}
        <div className="bg-slate-50 px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4 print:hidden">
          <div className="flex items-center space-x-2">
            <span className="bg-[#800A0C] text-white p-1 rounded">
              <Filter className="w-4 h-4" />
            </span>
            <h3 className="font-bold text-slate-800 text-sm">Filter & Kelola Daftar Tamu</h3>
          </div>
          
          <div className="text-[11px] font-semibold text-slate-500">
            Menampilkan <span className="text-[#800A0C] font-black">{filteredGuests.length}</span> dari <span className="text-slate-800 font-bold">{guests.length}</span> total kunjungan
          </div>
        </div>

        {/* Filter controls panel */}
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-b border-slate-100 print:hidden">
          
          {/* Full-text search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Cari nama, alamat, instansi, kesan/saran..."
              value={filter.searchQuery}
              onChange={(e) => setFilter(prev => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all! outline-none"
            />
          </div>

          {/* Date Picker */}
          <div className="relative">
            <input
              type="date"
              value={filter.date}
              onChange={(e) => setFilter(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all cursor-pointer"
            />
            {filter.date && (
              <button 
                onClick={() => setFilter(prev => ({ ...prev, date: '' }))}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter by Purpose */}
          <div>
            <select
              value={filter.purpose}
              onChange={(e) => setFilter(prev => ({ ...prev, purpose: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all cursor-pointer"
            >
              <option value="all">Semua Keperluan</option>
              <option value="Konsultasi">Keperluan: Konsultasi</option>
              <option value="Pengaduan">Keperluan: Pengaduan</option>
              <option value="Koordinasi">Keperluan: Koordinasi</option>
              <option value="Kunjungan Resmi">Keperluan: Kunjungan Resmi</option>
              <option value="Lainnya">Keperluan: Lainnya</option>
            </select>
          </div>

          {/* Filter by Status */}
          <div>
            <select
              value={filter.status}
              onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="Menunggu">Status: Menunggu</option>
              <option value="Sedang Dilayani">Status: Sedang Dilayani</option>
              <option value="Selesai">Status: Selesai</option>
            </select>
          </div>

        </div>

        {/* Real Table representation */}
        <div className="overflow-x-auto">
          {filteredGuests.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Users className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-semibold">Tidak ada data tamu yang cocok dengan filter aktif.</p>
              <button
                onClick={() => setFilter({ date: '', purpose: 'all', status: 'all', searchQuery: '' })}
                className="mt-3 text-xs text-[#800A0C] font-bold underline"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider print:bg-white print:border-b-2 print:border-slate-800">
                  <th className="py-3.5 px-4 text-center w-20">Antrian</th>
                  <th className="py-3.5 px-4 w-40">Tanggal & Jam</th>
                  <th className="py-3.5 px-4 min-w-[150px]">Nama Tamu</th>
                  <th className="py-3.5 px-4 min-w-[130px]">Instansi / Lembaga</th>
                  <th className="py-3.5 px-4 w-32">Tujuan (Keperluan)</th>
                  <th className="py-3.5 px-4 w-36">Petugas Dituju</th>
                  <th className="py-3.5 px-4 text-center w-36">Status</th>
                  <th className="py-3.5 px-4 text-center w-28 print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 print:divide-y print:divide-slate-300">
                {filteredGuests.map((item, index) => {
                  let badgeColor = "bg-yellow-50 text-yellow-700 border-yellow-200";
                  if (item.status === 'Sedang Dilayani') badgeColor = "bg-blue-50 text-blue-700 border-blue-200";
                  else if (item.status === 'Selesai') badgeColor = "bg-green-50 text-green-700 border-green-200";

                  return (
                    <tr 
                      key={item.id} 
                      className="hover:bg-slate-50/70 transition-colors print:hover:bg-white"
                    >
                      {/* Queue code */}
                      <td className="py-3 px-4 text-center font-mono font-bold text-[#CC0000] text-sm">
                        {item.queueNumber}
                      </td>
                      
                      {/* Date & Time */}
                      <td className="py-3 px-4 font-mono font-medium text-slate-500">
                        {formatDateTime(item.createdAt)}
                      </td>
                      
                      {/* Guest name */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">{item.fullName}</div>
                        <div className="text-[10px] text-slate-450 font-medium font-mono mt-0.5">HP: {item.phoneNumber}</div>
                        {item.alamat && (
                          <div className="text-[10px] text-slate-500 font-medium mt-0.5">Alamat: {item.alamat}</div>
                        )}
                      </td>
                      
                      {/* Institution */}
                      <td className="py-3 px-4 font-medium text-slate-600">
                        {item.institution}
                      </td>
                      
                      {/* Purpose */}
                      <td className="py-3 px-4">
                        <span 
                          style={{ borderColor: `${PURPOSE_COLORS[item.purpose]}30`, color: PURPOSE_COLORS[item.purpose] }}
                          className="px-2 py-0.5 font-bold rounded-md bg-white border text-[10px]"
                        >
                          {item.purpose}
                        </span>
                      </td>

                      {/* Staff Name */}
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {item.staffName}
                      </td>

                      {/* Interactive Status controller */}
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleStatusBadgeClick(item.id, item.status)}
                          title="Klik untuk mengubah status"
                          className={`px-3 py-1 font-bold rounded-lg text-[10px] border tracking-wide transition-all ${badgeColor} cursor-pointer hover:shadow-sm print:cursor-default print:hover:shadow-none`}
                        >
                          {item.status}
                        </button>
                      </td>

                      {/* Row actions (Hidden in print templates) */}
                      <td className="py-3 px-4 text-center space-x-1.5 print:hidden">
                        {/* Show detail */}
                        <button
                          onClick={() => setSelectedGuest(item)}
                          title="Lihat Detail"
                          className="p-1.5 text-[#BA181B] hover:bg-slate-100 rounded-lg inline-flex items-center transition-all border border-slate-100 shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        
                        {/* Trigger Delete */}
                        <button
                          onClick={() => confirmDelete(item)}
                          title="Hapus Data"
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg inline-flex items-center transition-all border border-red-100 shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>

      {/* DETAILED INFORMATION POPUP (MODAL) */}
      {selectedGuest && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border-t-8 border-[#BA181B] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">
                  Antrian / Registrasi
                </span>
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span className="text-[#CC0000] font-mono leading-none">{selectedGuest.queueNumber}</span>
                  <span className="text-slate-400 font-normal">|</span>
                  <span>Detail Kunjungan</span>
                </h3>
              </div>
              
              <button
                onClick={() => setSelectedGuest(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Details Layout body */}
            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              
              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">NAMA LENGKAP</span>
                  <span className="text-sm font-bold text-slate-800">{selectedGuest.fullName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">NOMOR TELEPON / HP</span>
                  <span className="text-sm font-bold text-slate-850 font-mono">{selectedGuest.phoneNumber}</span>
                </div>
              </div>

              {selectedGuest.alamat && (
                <div className="border-b border-slate-100 pb-4">
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">ALAMAT</span>
                  <span className="text-sm font-bold text-slate-800">{selectedGuest.alamat}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">INSTANSI / ASAL LEMBAGA</span>
                  <span className="text-sm font-bold text-slate-800">{selectedGuest.institution}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">ALASAN KEPERLUAN</span>
                  <span className="inline-block px-2.5 py-0.5 mt-1 font-bold text-[10px] rounded-md border"
                    style={{ borderColor: `${PURPOSE_COLORS[selectedGuest.purpose]}30`, color: PURPOSE_COLORS[selectedGuest.purpose] }}
                  >
                    {selectedGuest.purpose}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">PETUGAS YANG DITEMUI</span>
                  <span className="text-sm font-bold text-slate-800">{selectedGuest.staffName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block">WAKTU DAFTAR</span>
                  <span className="text-xs text-slate-600 font-semibold font-mono block mt-1.5">
                    {formatDateTime(selectedGuest.createdAt)}
                  </span>
                </div>
              </div>

              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">KETERANGAN / DETAIL MAKSUD</span>
                <p className="text-xs text-slate-650 mt-1 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {selectedGuest.notes}
                </p>
              </div>

              {/* Kesan & Masukan Side-by-side Panel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">KESAN TAMU</span>
                  <p className="text-xs text-emerald-800 font-medium leading-relaxed bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100 min-h-[50px]">
                    {selectedGuest.impression || <em className="text-slate-400">Tidak mengisi kesan.</em>}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">MASUKAN TAMU</span>
                  <p className="text-xs text-blue-800 font-medium leading-relaxed bg-blue-50/50 p-2.5 rounded-lg border border-blue-100 min-h-[50px]">
                    {selectedGuest.suggestions || <em className="text-slate-400">Tidak mengisi masukan.</em>}
                  </p>
                </div>
              </div>

              {/* Status selector directly from view */}
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">KONTROL STATUS</span>
                <div className="flex gap-2 mt-1.5">
                  {(['Menunggu', 'Sedang Dilayani', 'Selesai'] as GuestStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        onUpdateStatus(selectedGuest.id, st);
                        setSelectedGuest(prev => prev ? { ...prev, status: st } : null);
                      }}
                      className={`px-3 py-1.5 text-xs font-black rounded-lg border transition-all ${
                        selectedGuest.status === st
                          ? 'bg-[#BA181B] text-white border-red-950 shadow-sm'
                          : 'bg-white text-slate-550 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* DRAWN DIGITAL SIGNATURE */}
              <div className="pt-2">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-2">TANDA TANGAN TAMU</span>
                <div className="border border-slate-200 rounded-xl p-2 bg-slate-50 shadow-inner flex items-center justify-center">
                  <img 
                    src={selectedGuest.signature} 
                    alt={`Tanda tangan ${selectedGuest.fullName}`} 
                    className="max-h-24 object-contain max-w-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

            </div>

            {/* Footer buttons screen */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => confirmDelete(selectedGuest)}
                className="px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition-all border border-red-100"
              >
                Hapus Registrasi
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedGuest(null)}
                className="px-4 py-2 text-xs font-bold bg-[#BA181B] hover:bg-[#8C1013] text-white rounded-lg transition-all shadow"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PASSWORD CHANGE MODAL */}
      {isChangingPassword && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border-t-8 border-[#800A0C] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <KeyRound className="w-5 h-5 text-[#800A0C]" />
                <h3 className="text-sm font-bold text-slate-800">Ubah Password Admin</h3>
              </div>
              <button 
                onClick={() => setIsChangingPassword(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Form */}
            <form onSubmit={handleSavePassword} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 label-required">
                  Password Baru <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  placeholder="Masukkan password baru (min. 4 karakter)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 label-required">
                  Konfirmasi Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  placeholder="Ulangi password baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all"
                  required
                />
              </div>

              {passwordError && (
                <p className="text-xs text-red-500 font-semibold">{passwordError}</p>
              )}

              {passwordSuccess && (
                <p className="text-xs text-green-600 font-bold bg-green-50 p-2.5 rounded-lg border border-green-200">{passwordSuccess}</p>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-4">
                <button
                  type="button"
                  onClick={() => setIsChangingPassword(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg transition-all border border-slate-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#800A0C] hover:bg-[#590507] text-white rounded-lg transition-all shadow"
                >
                  Simpan Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT-ONLY MASTER LIST LAYOUT */}
      <div className="hidden print:block font-sans">
        <div className="text-center border-b-4 border-slate-800 pb-4 mb-4">
          <h1 className="text-xl font-bold tracking-tight uppercase">Komisi Pemilihan Umum Kota Pariaman</h1>
          <p className="text-sm font-semibold text-slate-600">Laporan Digital Daftar Hadir Buku Tamu Harian</p>
          <p className="text-xs text-slate-500 font-mono mt-1">Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
        </div>
        
        {/* Simple printed list layout */}
        <div className="text-xs text-slate-700">
          <table className="w-full text-left border-collapse border border-slate-400">
            <thead>
              <tr className="border-b-2 border-slate-400 bg-slate-150">
                <th className="border border-slate-400 py-1.5 px-2 text-center">No. Antrian</th>
                <th className="border border-slate-400 py-1.5 px-2">Tanggal & Waktu</th>
                <th className="border border-slate-400 py-1.5 px-2">Nama Lengkap & HP</th>
                <th className="border border-slate-400 py-1.5 px-2">Instansi/Lembaga</th>
                <th className="border border-slate-400 py-1.5 px-2">Keperluan (Keterangan)</th>
                <th className="border border-slate-400 py-1.5 px-2">Kesan Tamu</th>
                <th className="border border-slate-400 py-1.5 px-2">Masukan Tamu</th>
                <th className="border border-slate-400 py-1.5 px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.map((g, index) => (
                <tr key={g.id} className="border-b border-slate-400">
                  <td className="border border-slate-400 py-1.5 px-2 text-center font-bold font-mono">{g.queueNumber}</td>
                  <td className="border border-slate-400 py-1.5 px-2 font-mono">{new Date(g.createdAt).toLocaleString('id-ID')}</td>
                  <td className="border border-slate-400 py-1.5 px-2">
                    <div className="font-bold">{g.fullName}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{g.phoneNumber}</div>
                    {g.alamat && <div className="text-[10px] text-slate-600 font-medium mt-0.5">Alamat: {g.alamat}</div>}
                  </td>
                  <td className="border border-slate-400 py-1.5 px-2">{g.institution}</td>
                  <td className="border border-slate-400 py-1.5 px-2">
                    <div className="font-semibold">{g.purpose}</div>
                    <div className="text-[10px] text-slate-500">{g.notes}</div>
                  </td>
                  <td className="border border-slate-400 py-1.5 px-2 text-slate-650">{g.impression || '-'}</td>
                  <td className="border border-slate-400 py-1.5 px-2 text-slate-650">{g.suggestions || '-'}</td>
                  <td className="border border-slate-400 py-1.5 px-2 text-center font-bold">{g.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="mt-12 flex justify-between px-10">
            <div>
              <p className="font-semibold text-center mb-14">Mengetahui,<br/>Kasubbag Umum & Kepegawaian</p>
              <p className="text-center font-bold font-mono underline">( ............................................ )</p>
            </div>
            <div>
              <p className="font-semibold text-center mb-14">Pariaman, {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}<br/>Penerima Tamu / Petugas Piket</p>
              <p className="text-center font-bold font-mono underline">( ............................................ )</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
