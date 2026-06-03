/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, LogIn, LogOut, UserCheck } from 'lucide-react';

interface HeaderProps {
  currentView: 'form' | 'admin_dashboard';
  onNavigate: (view: 'form' | 'admin_dashboard' | 'login') => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
}

export default function Header({ currentView, onNavigate, isAdminLoggedIn, onLogout }: HeaderProps) {
  const [time, setTime] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      
      // Format time: HH:mm:ss
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setTime(`${hours}:${minutes}:${seconds}`);

      // Format date in Indonesian: Senin, 1 Juni 2026
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const dayName = days[now.getDay()];
      const day = now.getDate();
      const monthName = months[now.getMonth()];
      const year = now.getFullYear();
      
      setDateStr(`${dayName}, ${day} ${monthName} ${year}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-[#800A0C] backdrop-blur-md text-white border-b-4 border-[#FFC72C] sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 md:py-4 gap-4">
          
          {/* Logo & Info */}
          <div className="flex items-center space-x-3.5">
            {/* Elegant KPU Logo (Official KPU RI Theme) */}
            <div className="flex-shrink-0 bg-white p-1 rounded-xl shadow-md transition-transform duration-300 hover:scale-105">
              <img 
                id="kpu-logo-img"
                src="https://kota-pariaman.kpu.go.id/assets/img/logo-kpu.png"
                alt="Logo KPU Kota Pariaman"
                width="48" 
                height="56" 
                className="h-12 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div>
              <div className="flex items-center space-x-2">
                <span className="bg-[#FFC72C] text-slate-900 text-[10px] font-black px-2 py-0.5 rounded shadow-sm tracking-widest uppercase">
                  DIARY
                </span>
                <h1 className="text-lg md:text-xl font-extrabold tracking-tight">
                  KPU KOTA PARIAMAN
                </h1>
              </div>
              <p className="text-xs text-red-100 font-medium opacity-90">
                Sistem Buku Tamu dan Antrian Digital Instansi Resmi
              </p>
            </div>
          </div>

          {/* Time & Quick Actions */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 md:gap-4 mt-1 md:mt-0">
            {/* Real-time Clock display with monospace layout */}
            <div className="text-left md:text-right bg-black/25 px-3 py-1.5 rounded-lg border border-white/10 font-mono">
              <p className="text-[11px] text-yellow-300 font-semibold tracking-wider uppercase leading-none mb-1">
                {dateStr}
              </p>
              <p className="text-sm font-bold tracking-widest text-[#FFF] leading-none">
                {time} <span className="text-xs text-red-200">WIB</span>
              </p>
            </div>

            {/* Quick Actions Router */}
            <div className="flex items-center gap-2">
              {currentView === 'admin_dashboard' ? (
                <>
                  <button
                    id="back-to-form-btn"
                    onClick={() => onNavigate('form')}
                    className="flex items-center space-x-1.5 bg-[#FFC72C] hover:bg-[#E0A918] text-slate-950 text-xs font-black px-3.5 py-2 rounded-lg transition-all shadow-md duration-200"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Ke Buku Tamu</span>
                  </button>
                  <button
                    id="admin-logout-btn"
                    onClick={onLogout}
                    className="flex items-center space-x-1 bg-slate-950 hover:bg-black text-white text-xs font-bold px-3 py-2 rounded-lg transition-all shadow duration-200"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Keluar</span>
                  </button>
                </>
              ) : (
                <button
                  id="go-to-admin-btn"
                  onClick={() => onNavigate(isAdminLoggedIn ? 'admin_dashboard' : 'login')}
                  className="flex items-center space-x-1.5 bg-slate-950 hover:bg-black hover:text-white text-white text-xs font-bold px-3 py-2 rounded-lg transition-all border border-white/10 shadow duration-200"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Admin Panel</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
