/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { PenTool, CheckCircle, Trash2, ClipboardList, Info, HelpCircle } from 'lucide-react';
import { GuestEntry, GuestPurpose, GuestStatus } from '../types';
import { KPU_STAFF_LIST, PURPOSE_OPTIONS } from '../data';

interface GuestFormProps {
  onSubmit: (guestData: Omit<GuestEntry, 'id' | 'queueNumber' | 'createdAt' | 'status'>) => void;
  lastCreatedQueue: string | null;
  resetQueueState: () => void;
}

export default function GuestForm({ onSubmit, lastCreatedQueue, resetQueueState }: GuestFormProps) {
  // Form fields state
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [alamat, setAlamat] = useState('');
  const [purpose, setPurpose] = useState<GuestPurpose>('Konsultasi');
  const [notes, setNotes] = useState('');
  const [impression, setImpression] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [staffName, setStaffName] = useState(KPU_STAFF_LIST[0]);
  
  // Validation messages state
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Signature canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  // Initialize Canvas configurations
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#800A0C'; // KPU Merah Hati ink color
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, []);

  // Handle Resize for canvas container to ensure responsive size
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas && canvas.parentElement) {
        // Save current contents
        const tempImage = canvas.toDataURL();
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = 150;
        
        // Restore context settings
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.strokeStyle = '#800A0C';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          // Re-draw context image
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0);
          };
          img.src = tempImage;
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Signature Canvas helper coordinates computation
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoordinates(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  // Field validation
  const validateForm = (): boolean => {
    const tempErrors: Record<string, string> = {};
    
    if (!fullName.trim()) {
      tempErrors.fullName = 'Nama lengkap wajib diisi.';
    } else if (fullName.trim().length < 3) {
      tempErrors.fullName = 'Nama lengkap minimal 3 karakter.';
    }

    if (!phoneNumber.trim()) {
      tempErrors.phoneNumber = 'Nomor HP wajib diisi.';
    } else if (!/^\d{9,15}$/.test(phoneNumber.trim().replace(/[-+ ]/g, ''))) {
      tempErrors.phoneNumber = 'Nomor HP tidak valid (9-15 digit angka).';
    }

    if (!alamat.trim()) {
      tempErrors.alamat = 'Alamat wajib diisi.';
    }

    if (!institution.trim()) {
      tempErrors.institution = 'Instansi / Asal Lembaga atau "Pribadi" wajib diisi.';
    }

    if (!notes.trim()) {
      tempErrors.notes = 'Keterangan atau keperluan esensial wajib diisi.';
    }

    if (!hasSignature) {
      tempErrors.signature = 'Tanda tangan digital wajib dilengkapi.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Form Submit handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const canvas = canvasRef.current;
      const signatureDataUrl = canvas ? canvas.toDataURL() : '';

      onSubmit({
        fullName: fullName.trim(),
        institution: institution.trim(),
        phoneNumber: phoneNumber.trim(),
        alamat: alamat.trim(),
        purpose,
        notes: notes.trim(),
        impression: impression.trim(),
        suggestions: suggestions.trim(),
        staffName,
        signature: signatureDataUrl
      });

      // Reset Form fields
      setFullName('');
      setInstitution('');
      setPhoneNumber('');
      setAlamat('');
      setPurpose('Konsultasi');
      setNotes('');
      setImpression('');
      setSuggestions('');
      setStaffName(KPU_STAFF_LIST[0]);
      clearCanvas();
      setErrors({});
    }
  };

  return (
    <div className="py-6 sm:py-8">
      {/* If Ticket Modal State is shown */}
      {lastCreatedQueue && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border-t-8 border-[#800A0C] p-6 text-center shadow-red-100 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#800A0C]/5 rounded-bl-full pointer-events-none" />
            
            <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-green-100 mb-4 text-green-600">
              <CheckCircle className="h-8 w-8" />
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 leading-tight">Pendaftaran Tamu Berhasil!</h3>
            <p className="text-sm text-gray-500 mt-1">Terima kasih telah mengisi buku tamu KPU Pariaman.</p>

            <div className="my-6 bg-slate-50 border border-slate-200/80 rounded-xl p-5 relative overflow-hidden">
              <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-white border border-slate-300" />
              <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-white border border-slate-300" />
              <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-white border border-slate-300" />
              <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-white border border-slate-300" />
              
              <span className="text-[11px] uppercase font-bold tracking-widest text-[#800A0C] block mb-1">
                NOMOR ANTRIAN ANDA
              </span>
              <div className="text-5xl font-black text-[#800A0C] tracking-wider my-2 font-mono">
                {lastCreatedQueue}
              </div>
              <p className="text-xs text-gray-400 mt-1.5 italic">
                *Silakan capture layar ini atau catat nomor antrian Anda.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="w-full py-2.5 px-4 bg-[#800A0C] hover:bg-[#590507] text-white font-bold rounded-lg text-sm transition-all shadow"
              >
                Cetak Tiket
              </button>
              <button
                type="button"
                onClick={resetQueueState}
                className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-lg text-sm transition-all"
              >
                Tutup & Kembali
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Information Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#800A0C] rounded-2xl text-white p-6 shadow-xl border border-red-900/40 relative overflow-hidden">
            {/* Visual background shape */}
            <div className="absolute -right-16 -bottom-16 w-48 h-48 rounded-full bg-red-800/20" />
            <div className="absolute right-4 top-4 text-red-200/10">
              <ClipboardList className="w-24 h-24" />
            </div>

            <h2 className="text-xl font-bold tracking-tight">Selamat Datang di Kantor KPU Kota Pariaman</h2>
            <p className="text-sm text-red-100 mt-2 leading-relaxed opacity-95">
              Silakan mendaftarkan kunjungan Anda dengan mengisi formulir di samping secara lengkap dan benar demi kepatuhan pelayanan publik yang prima dan transparan.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex gap-3 items-start">
                <span className="bg-red-600 text-white font-mono font-bold text-xs w-6 h-6 flex items-center justify-center rounded-full flex-shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-white">Isi Formulir Tamu</h4>
                  <p className="text-xs text-red-200/90 mt-0.5">Lengkapi data pribadi dan pilih staf yang dituju.</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <span className="bg-[#FFC72C] text-slate-900 font-mono font-bold text-xs w-6 h-6 flex items-center justify-center rounded-full flex-shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-white">Bubuhkan Tanda Tangan</h4>
                  <p className="text-xs text-red-200/90 mt-0.5">Berikan tanda tangan digital Anda pada canvas yang disediakan.</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <span className="bg-[#FFC72C] text-slate-900 font-mono font-bold text-xs w-6 h-6 flex items-center justify-center rounded-full flex-shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-white">Dapatkan Nomor Antrian</h4>
                  <p className="text-xs text-red-200/90 mt-0.5">Dapatkan nomor registrasi/antrian untuk dilayani oleh petugas kami.</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-red-800/60 flex items-center gap-2.5 text-xs text-yellow-300">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>Layanan KPU Kota Pariaman bebas pungutan biaya (Gratis).</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-md border border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
              <HelpCircle className="w-4 h-4 text-[#800A0C]" />
              Informasi Alamat & Kontak
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>KPU Kota Pariaman:</strong><br />
              Desa Air Santok, Kecamatan Pariaman Timur, Kota Pariaman, Sumatera Barat.<br />
              
              <span className="block mt-2 font-medium">Website Resmi:</span>
              <a 
                href="https://kota-pariaman.kpu.go.id/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[#800A0C] hover:underline hover:text-[#590507] font-semibold transition-all inline-flex items-center gap-1"
              >
                kota-pariaman.kpu.go.id
              </a>

              <span className="block mt-2 font-medium">Jam Pelayanan:</span>
              Senin - Jumat: 08:00 WIB - 16:00 WIB
            </p>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div id="registration-form-card" className="lg:col-span-7 bg-white rounded-2xl shadow-xl p-5 sm:p-7 border border-slate-100">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-[#800A0C] flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[#FFC72C] rounded-full"></span>
              Pendaftaran Tamu Digital
            </h2>
            <p className="text-xs text-slate-500 mt-1">Silakan lengkapi data kunjungan Anda di bawah ini. Kolom bertanda <span className="text-red-500 font-bold">*</span> wajib diisi.</p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-5">
            
            {/* Nama Lengkap */}
            <div>
              <label htmlFor="fullName" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nama Lengkap <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masukkan nama lengkap Anda sesuai KTP"
                className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.fullName ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-red-100 focus:border-[#800A0C]'
                }`}
              />
              {errors.fullName && (
                <p className="text-xs text-red-500 font-medium mt-1">{errors.fullName}</p>
              )}
            </div>

            {/* No HP */}
            <div>
              <label htmlFor="phoneNumber" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                No. Telepon / HP <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                id="phoneNumber"
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d+.\- ]/g, ''))}
                placeholder="Masukkan nomor HP/WA aktif"
                className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.phoneNumber ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-red-100 focus:border-[#800A0C]'
                }`}
              />
              {errors.phoneNumber && (
                <p className="text-xs text-red-500 font-medium mt-1">{errors.phoneNumber}</p>
              )}
            </div>

            {/* Alamat */}
            <div>
              <label htmlFor="alamat" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Alamat <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                id="alamat"
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Masukkan alamat domisili lengkap"
                className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.alamat ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-red-100 focus:border-[#800A0C]'
                }`}
              />
              {errors.alamat && (
                <p className="text-xs text-red-500 font-medium mt-1">{errors.alamat}</p>
              )}
            </div>

            {/* Instansi/Asal Lembaga */}
            <div>
              <label htmlFor="institution" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Instansi / Asal Lembaga <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                id="institution"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Masukkan asal lembaga atau pribadi"
                className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.institution ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-red-100 focus:border-[#800A0C]'
                }`}
              />
              {errors.institution && (
                <p className="text-xs text-red-500 font-medium mt-1">{errors.institution}</p>
              )}
            </div>

            {/* Grid Keperluan & Petugas yang dituju */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Tujuan Keperluan */}
              <div>
                <label htmlFor="purpose" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Tujuan Keperluan <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="relative">
                  <select
                    id="purpose"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value as GuestPurpose)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    {PURPOSE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <svg className="fill-current h-4 w-4" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Petugas yang Dituju */}
              <div>
                <label htmlFor="staffName" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Petugas / Bagian yang Dituju <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="relative">
                  <select
                    id="staffName"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-[#800A0C] focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    {KPU_STAFF_LIST.map((staff) => (
                      <option key={staff} value={staff}>
                        {staff}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <svg className="fill-current h-4 w-4" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Keterangan Tambahan / Detail Keperluan */}
            <div>
              <label htmlFor="notes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Keterangan Tambahan / Detail Keperluan <span className="text-red-500 font-bold">*</span>
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tuliskan secara ringkas perihal materi kunjungan Anda"
                className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.notes ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-red-100 focus:border-[#800A0C]'
                }`}
              />
              {errors.notes && (
                <p className="text-xs text-red-500 font-medium mt-1">{errors.notes}</p>
              )}
            </div>

            {/* Grid Kesan & Masukan Tamu */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Kesan Tamu */}
              <div>
                <label htmlFor="impression" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Kesan Tamu <span className="text-slate-400 text-[10px] font-normal italic">(Opsional)</span>
                </label>
                <textarea
                  id="impression"
                  rows={2}
                  value={impression}
                  onChange={(e) => setImpression(e.target.value)}
                  placeholder="Kesan Anda terhadap pelayanan kami..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#800A0C]/10 focus:border-[#800A0C] focus:bg-white transition-all"
                />
              </div>

              {/* Masukan Tamu */}
              <div>
                <label htmlFor="suggestions" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Masukan Tamu <span className="text-slate-400 text-[10px] font-normal italic">(Opsional)</span>
                </label>
                <textarea
                  id="suggestions"
                  rows={2}
                  value={suggestions}
                  onChange={(e) => setSuggestions(e.target.value)}
                  placeholder="Saran/masukan konstruktif untuk perbaikan..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#800A0C]/10 focus:border-[#800A0C] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Tanda Tangan Digital (Canvas) */}
            <div>
              <label htmlFor="signature-canvas" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 px-1 flex justify-between items-center">
                <span>Tanda Tangan Digital <span className="text-red-500 font-bold">*</span></span>
                <span className="text-[10px] text-slate-500 font-normal italic flex items-center gap-1">
                  <PenTool className="w-3 h-3 text-red-600" /> Tulis di dalam kotak bawah
                </span>
              </label>
              
              <div className="border-2 border-dashed border-slate-200/95 rounded-xl bg-slate-50/50 p-2 relative">
                <canvas
                  id="signature-canvas"
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full bg-white rounded-lg cursor-crosshair shadow-inner border border-slate-100"
                  style={{ touchAction: 'none' }}
                />
                
                {/* Clear Button */}
                <button
                  type="button"
                  id="clear-signature-btn"
                  onClick={clearCanvas}
                  className="absolute bottom-4 right-4 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 border border-red-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bersihkan</span>
                </button>
              </div>
              {errors.signature && (
                <p className="text-xs text-red-500 font-medium mt-1.5">{errors.signature}</p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-3">
              <button
                type="submit"
                id="submit-guest-btn"
                className="w-full py-3.5 bg-[#800A0C] hover:bg-[#590507] text-white font-extrabold text-sm rounded-xl tracking-wide transition-all shadow-md active:scale-[0.98] duration-300 transform"
              >
                DAFTAR KUNJUNGAN & AMBIL ANTRIAN
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
