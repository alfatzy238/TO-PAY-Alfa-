import React from 'react';
import { AlertCircle, Home, ArrowLeft, Headphones, QrCode, Search } from 'lucide-react';
import { ToPayLogo } from './ToPayLogo';
import { SEOHead } from './SEOHead';

interface NotFoundPageProps {
  onGoHome: () => void;
  onOpenHelp: () => void;
}

export function NotFoundPage({ onGoHome, onOpenHelp }: NotFoundPageProps) {
  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#0F2D1F] flex flex-col justify-between selection:bg-[#6BCB37] selection:text-[#0F2D1F]">
      <SEOHead
        title="404 — Halaman Tidak Ditemukan | TO PAY"
        description="Halaman yang Anda cari tidak dapat ditemukan. Silakan kembali ke beranda TO PAY atau hubungi layanan bantuan kami."
        canonicalPath="/404"
        isPrivate={true}
      />

      {/* Header */}
      <header className="bg-[#143D28] text-white py-4 px-6 border-b border-[#225438]">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={onGoHome}>
            <ToPayLogo size={32} />
            <span className="font-extrabold text-lg tracking-tight">
              TO <span className="text-[#7AE53F]">PAY</span>
            </span>
          </div>
          <button
            onClick={onGoHome}
            className="text-xs font-semibold text-emerald-200 hover:text-white px-3 py-1.5 rounded-lg bg-[#1A4A32] border border-[#2D6B47] transition-all cursor-pointer"
          >
            Beranda
          </button>
        </div>
      </header>

      {/* Main 404 Box */}
      <main className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-inner">
          <AlertCircle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-extrabold tracking-widest text-[#143D28] uppercase bg-emerald-100/80 px-3 py-1 rounded-full">
            Error 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F2D1F] tracking-tight">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-gray-600 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            Maaf, tautan atau halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
          </p>
        </div>

        {/* Action Options */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onGoHome}
            className="px-5 py-3 text-sm font-bold text-[#0E2C1D] bg-[#6BCB37] hover:bg-[#7AE53F] active:scale-95 rounded-xl shadow transition-all flex items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>

          <button
            onClick={onOpenHelp}
            className="px-5 py-3 text-sm font-semibold text-[#143D28] bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Headphones className="w-4 h-4" />
            <span>Hubungi Pusat Bantuan</span>
          </button>
        </div>

        {/* Quick Links Suggestions */}
        <div className="pt-8 border-t border-gray-200/80 text-left max-w-md mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            Halaman Populer:
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#143D28]">
            <button
              onClick={onGoHome}
              className="p-2.5 rounded-lg bg-white border border-gray-200 hover:border-emerald-400 text-left transition-all cursor-pointer"
            >
              ⚡ Fitur & Layanan
            </button>
            <button
              onClick={onGoHome}
              className="p-2.5 rounded-lg bg-white border border-gray-200 hover:border-emerald-400 text-left transition-all cursor-pointer"
            >
              💳 Pembayaran QRIS
            </button>
            <button
              onClick={onGoHome}
              className="p-2.5 rounded-lg bg-white border border-gray-200 hover:border-emerald-400 text-left transition-all cursor-pointer"
            >
              💸 Transfer Saldo
            </button>
            <button
              onClick={onOpenHelp}
              className="p-2.5 rounded-lg bg-white border border-gray-200 hover:border-emerald-400 text-left transition-all cursor-pointer"
            >
              ❓ Pertanyaan Umum (FAQ)
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-gray-500 border-t border-gray-200 bg-white">
        © 2026 TO PAY Indonesia. Hak cipta dilindungi undang-undang.
      </footer>
    </div>
  );
}
