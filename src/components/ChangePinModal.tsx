import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Lock,
  Loader2,
} from 'lucide-react';
import { ToPayLogo } from './ToPayLogo';

interface ChangePinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPinChanged?: () => void;
  isDarkMode?: boolean;
}

export const ChangePinModal: React.FC<ChangePinModalProps> = ({
  isOpen,
  onClose,
  onPinChanged,
  isDarkMode = false,
}) => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [showCurrentPin, setShowCurrentPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleNumericInput = (
    val: string,
    setter: (v: string) => void
  ) => {
    // Only allow digits, max 6 length
    const cleaned = val.replace(/\D/g, '').slice(0, 6);
    setter(cleaned);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // 1. Client Validations
    if (!currentPin) {
      setErrorMessage('PIN lama wajib diisi.');
      return;
    }

    if (currentPin.length !== 6) {
      setErrorMessage('PIN lama harus terdiri dari 6 digit angka.');
      return;
    }

    if (!newPin) {
      setErrorMessage('PIN baru wajib diisi.');
      return;
    }

    if (newPin.length !== 6) {
      setErrorMessage('PIN baru harus terdiri dari 6 digit angka.');
      return;
    }

    if (!confirmPin) {
      setErrorMessage('Konfirmasi PIN baru wajib diisi.');
      return;
    }

    if (newPin !== confirmPin) {
      setErrorMessage('Konfirmasi PIN tidak cocok dengan PIN baru.');
      return;
    }

    if (newPin === currentPin) {
      setErrorMessage('PIN baru tidak boleh sama dengan PIN lama.');
      return;
    }

    // Check Weak PIN pattern
    if (/^(\d)\1{5}$/.test(newPin)) {
      setErrorMessage('PIN tidak boleh menggunakan angka berulang (misal: 000000 atau 111111).');
      return;
    }
    const sequential = ['012345', '123456', '234567', '345678', '456789', '987654', '876543', '765432', '654321', '543210'];
    if (sequential.includes(newPin)) {
      setErrorMessage('PIN tidak boleh berurutan (misal: 123456 atau 654321).');
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('topay_auth_token') || sessionStorage.getItem('topay_auth_token') || '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/auth/pin/change', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          currentPin,
          newPin,
          confirmPin,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || 'Gagal mengubah PIN. Silakan coba lagi.');
        setIsLoading(false);
        return;
      }

      // Success
      setSuccessMessage('PIN berhasil diubah.');
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      if (onPinChanged) onPinChanged();

      // Auto close after 2.2 seconds
      setTimeout(() => {
        onClose();
      }, 2200);
    } catch (err) {
      console.error('Error changing PIN:', err);
      setErrorMessage('Terjadi gangguan koneksi. Silakan periksa jaringan internet Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 15 }}
        className={`w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl border relative overflow-hidden ${
          isDarkMode
            ? 'bg-[#12281E] border-[#1E4330] text-white'
            : 'bg-white border-[#E2ECE5] text-[#0F2D1F]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-gray-800">
          <div className="w-11 h-11 rounded-2xl bg-[#EAF6EE] dark:bg-[#1A3828] text-[#143D28] dark:text-[#6BCB37] flex items-center justify-center shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#143D28] dark:text-white">
              Ubah PIN Transaksi
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Gunakan 6-digit angka untuk mengamankan transaksi Anda
            </p>
          </div>
        </div>

        {/* Alerts */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-[#1A3828] border border-emerald-200 dark:border-[#224E38] flex items-center gap-2.5 text-xs text-emerald-800 dark:text-[#6BCB37]"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#16A34A] dark:text-[#6BCB37]" />
              <div className="flex-1 font-bold">{successMessage}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* 1. Current PIN */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              PIN Lama
            </label>
            <div className="relative">
              <input
                type={showCurrentPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={currentPin}
                onChange={(e) => handleNumericInput(e.target.value, setCurrentPin)}
                placeholder="Masukkan 6 digit PIN saat ini"
                disabled={isLoading || !!successMessage}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono tracking-widest transition-all outline-none ${
                  isDarkMode
                    ? 'bg-[#0A1610] border-[#1E4330] text-white focus:border-[#6BCB37]'
                    : 'bg-white border-[#D7EFE0] text-[#0F2D1F] focus:border-[#143D28] focus:ring-2 focus:ring-[#143D28]/10'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPin(!showCurrentPin)}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                {showCurrentPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Default PIN baru jika belum diubah: 123456</p>
          </div>

          {/* 2. New PIN */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              PIN Baru (6 Digit)
            </label>
            <div className="relative">
              <input
                type={showNewPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={newPin}
                onChange={(e) => handleNumericInput(e.target.value, setNewPin)}
                placeholder="Buat 6 digit PIN baru"
                disabled={isLoading || !!successMessage}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono tracking-widest transition-all outline-none ${
                  isDarkMode
                    ? 'bg-[#0A1610] border-[#1E4330] text-white focus:border-[#6BCB37]'
                    : 'bg-white border-[#D7EFE0] text-[#0F2D1F] focus:border-[#143D28] focus:ring-2 focus:ring-[#143D28]/10'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowNewPin(!showNewPin)}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* 3. Confirm PIN */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              Konfirmasi PIN Baru
            </label>
            <div className="relative">
              <input
                type={showConfirmPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => handleNumericInput(e.target.value, setConfirmPin)}
                placeholder="Ulangi 6 digit PIN baru"
                disabled={isLoading || !!successMessage}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono tracking-widest transition-all outline-none ${
                  isDarkMode
                    ? 'bg-[#0A1610] border-[#1E4330] text-white focus:border-[#6BCB37]'
                    : 'bg-white border-[#D7EFE0] text-[#0F2D1F] focus:border-[#143D28] focus:ring-2 focus:ring-[#143D28]/10'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPin(!showConfirmPin)}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Security notice */}
          <div className="p-3 rounded-xl bg-[#F0FAF3] dark:bg-[#0A1610] border border-[#D7EFE0] dark:border-[#1E4330] flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
            <ShieldCheck className="w-4 h-4 text-[#16A34A] dark:text-[#6BCB37] shrink-0" />
            <span>PIN dienkripsi secara aman dengan algoritma SHA-256 tersaltasi.</span>
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || !!successMessage || currentPin.length !== 6 || newPin.length !== 6 || confirmPin.length !== 6}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#143D28] hover:bg-[#0E2C1D] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#6BCB37]" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#6BCB37]" />
                  <span>Simpan PIN</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
