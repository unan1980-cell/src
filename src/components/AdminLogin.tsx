/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export default function AdminLogin({ onLoginSuccess, onCancel }: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const savedPassword = localStorage.getItem('kpu_admin_password') || 'kpu2025';
    if (password === savedPassword) {
      onLoginSuccess();
    } else {
      setError('Password/PIN yang Anda masukkan salah. Masukkan password yang benar.');
    }
  };

  return (
    <div className="py-12 flex justify-center items-center">
      <div id="admin-login-card" className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full border-t-8 border-[#800A0C] relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#800A0C]/5 rounded-bl-full pointer-events-none" />
        
        {/* Back Button */}
        <button
          onClick={onCancel}
          type="button"
          className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-[#800A0C] transition-colors mb-6 font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Buku Tamu</span>
        </button>

        {/* Header Title Icon */}
        <div className="text-center mb-6">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-50 text-[#800A0C] mb-3 border border-red-150 shadow-sm">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Autentikasi Admin</h2>
          <p className="text-xs text-slate-400 mt-1">Gunakan password administrator untuk mengakses panel dashboard.</p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Password / PIN Akses
            </label>
            
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin"
                className={`w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  error ? 'border-red-400 focus:ring-red-100' : 'border-slate-200 focus:ring-red-100 focus:border-[#800A0C]'
                }`}
                autoFocus
              />
              
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-500 font-semibold mt-2 leading-relaxed">{error}</p>
            )}
          </div>

          <button
            type="submit"
            id="login-btn-submit"
            className="w-full mt-2 py-3 bg-[#800A0C] hover:bg-[#590507] text-white font-extrabold text-sm rounded-lg transition-all shadow-md flex items-center justify-center space-x-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>MASUK KE DASHBOARD</span>
          </button>
        </form>

      </div>
    </div>
  );
}
