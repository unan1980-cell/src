/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GuestForm from './components/GuestForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { GuestEntry, GuestStatus } from './types';
import { generateMockGuests } from './data';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function App() {
  const [guests, setGuests] = useState<GuestEntry[]>([]);
  const [currentView, setCurrentView] = useState<'form' | 'admin_dashboard' | 'login'>('form');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [lastCreatedQueue, setLastCreatedQueue] = useState<string | null>(null);
  
  // Custom interactive notification toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Initialize/hydrate data on mount
  useEffect(() => {
    const saved = localStorage.getItem('kpu_guestbook_entries');
    if (saved) {
      try {
        setGuests(JSON.parse(saved));
      } catch (e) {
        console.error("Gagal membaca data dari localStorage, me-reset.", e);
        setGuests([]);
        localStorage.setItem('kpu_guestbook_entries', JSON.stringify([]));
      }
    } else {
      // Start with a clean/empty database of guests
      setGuests([]);
      localStorage.setItem('kpu_guestbook_entries', JSON.stringify([]));
    }

    // Retain admin login token if present in session storage (lasts until tab close)
    const isAdminSecured = sessionStorage.getItem('kpu_admin_authorized');
    if (isAdminSecured === 'true') {
      setIsAdminLoggedIn(true);
    }
  }, []);

  // Helper helper to show a toast message
  const showToastNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ message: msg, type });
    // Auto clear after 4 seconds
    setTimeout(() => {
      setToast(prev => prev && prev.message === msg ? null : prev);
    }, 4500);
  };

  // Add guest callback
  const handleRegisterGuest = (guestData: Omit<GuestEntry, 'id' | 'queueNumber' | 'createdAt' | 'status'>) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    // Find all of today's registrations to calculate daily queue incrementation
    const todaysGuests = guests.filter(g => g.createdAt.startsWith(todayStr));

    let nextQueueSeq = 1;
    if (todaysGuests.length > 0) {
      // Find highest number
      const sequenceNumbers = todaysGuests
        .map(g => parseInt(g.queueNumber, 10))
        .filter(num => !isNaN(num));
      
      if (sequenceNumbers.length > 0) {
        nextQueueSeq = Math.max(...sequenceNumbers) + 1;
      }
    }

    const formattedQueue = String(nextQueueSeq).padStart(3, '0');

    const newEntry: GuestEntry = {
      ...guestData,
      id: `guest-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      queueNumber: formattedQueue,
      createdAt: now.toISOString(),
      status: 'Menunggu' as GuestStatus
    };

    const updated = [newEntry, ...guests];
    setGuests(updated);
    localStorage.setItem('kpu_guestbook_entries', JSON.stringify(updated));
    setLastCreatedQueue(formattedQueue);

    showToastNotification(`Registrasi sukses! Nomor Antrian Anda: ${formattedQueue}`, 'success');
  };

  // Update status callback
  const handleUpdateStatus = (id: string, newStatus: GuestStatus) => {
    const updated = guests.map(g => g.id === id ? { ...g, status: newStatus } : g);
    setGuests(updated);
    localStorage.setItem('kpu_guestbook_entries', JSON.stringify(updated));
    showToastNotification(`Status tamu berhasil diubah menjadi "${newStatus}"`, 'success');
  };

  // Delete guest callback
  const handleDeleteGuest = (id: string) => {
    const updated = guests.filter(g => g.id !== id);
    setGuests(updated);
    localStorage.setItem('kpu_guestbook_entries', JSON.stringify(updated));
    showToastNotification('Data tamu berhasil dihapus.', 'success');
  };

  const handleClearAllGuests = () => {
    setGuests([]);
    localStorage.removeItem('kpu_guestbook_entries');
    showToastNotification('Seluruh data tamu dan antrian telah dibersihkan.', 'success');
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    sessionStorage.setItem('kpu_admin_authorized', 'true');
    setCurrentView('admin_dashboard');
    showToastNotification('Berhasil masuk sebagai Administrator.', 'success');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    sessionStorage.removeItem('kpu_admin_authorized');
    setCurrentView('form');
    showToastNotification('Berhasil keluar dari sesi Admin.', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none antialiased text-slate-800">
      
      {/* Dynamic Header Component */}
      <Header
        currentView={currentView === 'admin_dashboard' ? 'admin_dashboard' : 'form'}
        onNavigate={(view) => {
          if (view === 'admin_dashboard' && !isAdminLoggedIn) {
            setCurrentView('login');
          } else {
            setCurrentView(view);
          }
        }}
        isAdminLoggedIn={isAdminLoggedIn}
        onLogout={handleAdminLogout}
      />

      {/* Main Layout Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {currentView === 'form' && (
          <GuestForm
            onSubmit={handleRegisterGuest}
            lastCreatedQueue={lastCreatedQueue}
            resetQueueState={() => setLastCreatedQueue(null)}
          />
        )}

        {currentView === 'login' && (
          <AdminLogin
            onLoginSuccess={handleAdminLoginSuccess}
            onCancel={() => setCurrentView('form')}
          />
        )}

        {currentView === 'admin_dashboard' && isAdminLoggedIn && (
          <AdminDashboard
            guests={guests}
            onUpdateStatus={handleUpdateStatus}
            onDeleteGuest={handleDeleteGuest}
            onClearAll={handleClearAllGuests}
          />
        )}

      </main>

      {/* Floating Interactive Toast Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-slate-900 border-l-4 border-[#800A0C] text-white py-3.5 px-4.5 rounded-xl shadow-2xl animate-slide-up max-w-sm">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          )}
          <span className="text-xs font-bold leading-tight">{toast.message}</span>
          <button 
            onClick={() => setToast(null)}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Footer copyright */}
      <footer className="bg-slate-100 text-slate-400 font-medium text-center py-4 border-t border-slate-200/80 text-[11px] uppercase tracking-wide mt-auto print:hidden">
        <div>
          &copy; {new Date().getFullYear()} KPU KOTA PARIAMAN. ALL RIGHTS RESERVED.
        </div>
        <div className="text-[9px] text-slate-400 font-semibold mt-1 font-mono">
          STANDAR ADMINISTRASI PELAYANAN BUKU TAMU & ANTRIAN ELEKTRONIK V1.0
        </div>
      </footer>
    </div>
  );
}
