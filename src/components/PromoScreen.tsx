import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Tag, Copy, Check, Calendar, ArrowRight, Sparkles, Leaf } from 'lucide-react';
import { PromoItem } from '../types';

interface PromoScreenProps {
  promos: PromoItem[];
  onApplyPromo?: (promo: PromoItem) => void;
  isDarkMode?: boolean;
}

export const PromoScreen: React.FC<PromoScreenProps> = ({
  promos,
  onApplyPromo,
  isDarkMode = false,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedPromoModal, setSelectedPromoModal] = useState<PromoItem | null>(null);

  const handleCopy = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="w-full space-y-4">
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-[#143D28] dark:text-white">
          Promo TO PAY
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Penawaran eksklusif, cashback & transaksi hijau
        </p>
      </div>

      {/* Featured Banner with Leaf and Squirrel Tail organic accent lines */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#143D28] via-[#1A4D34] to-[#123824] text-white p-5 sm:p-6 overflow-hidden shadow-lg border border-[#20553A]">
        {/* Subtle organic vector background */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <svg className="w-full h-full" viewBox="0 0 300 150" fill="none">
            <path d="M-10 120 C 60 100, 140 30, 310 10" stroke="#6BCB37" strokeWidth="2.5" />
            <path d="M30 140 C 100 120, 180 60, 320 50" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="270" cy="30" r="40" fill="#6BCB37" fillOpacity="0.1" />
          </svg>
        </div>

        <div className="relative z-10 max-w-sm">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#6BCB37] text-[#0F2D1F] mb-2">
            <Sparkles className="w-3 h-3" />
            Eco Cashback Spesial
          </span>
          <h2 className="text-xl font-extrabold text-white">
            Hemat Hingga 30% Tiap Belanja
          </h2>
          <p className="text-xs text-emerald-100/90 mt-1">
            Gunakan QRIS TO PAY di lebih dari 25,000 gerai mitra ramah lingkungan.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[11px] bg-white/15 px-2.5 py-1 rounded-lg font-mono font-bold text-[#A3E635]">
              KODE: TOPAYGREEN30
            </span>
          </div>
        </div>
      </div>

      {/* Promo Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {promos.map((promo) => {
          return (
            <motion.div
              key={promo.id}
              whileHover={{ scale: 1.01 }}
              onClick={() => setSelectedPromoModal(promo)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                isDarkMode
                  ? 'bg-[#12281E] border-[#1E4330] hover:border-[#6BCB37]'
                  : 'bg-white border-[#E2ECE5] hover:border-[#143D28] shadow-xs'
              }`}
            >
              {/* Subtle top-right leaf decor */}
              <div className="absolute top-2 right-2 opacity-10">
                <Leaf className="w-12 h-12 text-[#143D28] dark:text-[#6BCB37]" />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF6EE] text-[#143D28] dark:bg-[#1B3A29] dark:text-[#6BCB37] border border-[#D7EFE0] dark:border-[#224E38]">
                    {promo.category}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#143D28] dark:text-[#6BCB37]">
                    Diskon {promo.discount}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#143D28] dark:text-white line-clamp-1">
                  {promo.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-300 mt-1 line-clamp-2">
                  {promo.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-1 text-[11px] text-gray-400">
                  <Calendar className="w-3 h-3" />
                  <span>s/d {promo.validUntil}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleCopy(promo.code, e)}
                  className="px-2.5 py-1 rounded-lg bg-[#EAF6EE] hover:bg-[#D7EFE0] dark:bg-[#1A3828] dark:hover:bg-[#204E38] text-[#143D28] dark:text-[#6BCB37] text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copiedCode === promo.code ? (
                    <>
                      <Check className="w-3 h-3 text-[#16A34A]" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span className="font-mono">{promo.code}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Promo Detail Modal */}
      {selectedPromoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className={`w-full max-w-md rounded-2xl p-5 shadow-2xl border ${
              isDarkMode ? 'bg-[#12281E] border-[#1E4330] text-white' : 'bg-white border-[#E2ECE5] text-[#0F2D1F]'
            }`}
          >
            <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-gray-800">
              <span className="text-xs font-bold text-[#143D28] dark:text-[#6BCB37]">
                Detail Syarat & Ketentuan Promo
              </span>
              <button
                onClick={() => setSelectedPromoModal(null)}
                className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-3 space-y-3">
              <h2 className="text-base font-extrabold text-[#143D28] dark:text-white">
                {selectedPromoModal.title}
              </h2>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {selectedPromoModal.description}
              </p>

              <div className="p-3 rounded-xl bg-[#F4FAF6] dark:bg-[#0A1610] border border-[#D7EFE0] dark:border-[#1E4330]">
                <div className="text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1.5">
                  Syarat dan Ketentuan:
                </div>
                <ul className="text-xs space-y-1 text-gray-600 dark:text-gray-400 list-disc list-inside">
                  {selectedPromoModal.terms.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedPromoModal.code);
                  setCopiedCode(selectedPromoModal.code);
                  setTimeout(() => {
                    setSelectedPromoModal(null);
                  }, 600);
                }}
                className="w-full py-2.5 rounded-xl bg-[#143D28] hover:bg-[#0E2C1D] text-white font-bold text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4 text-[#6BCB37]" />
                Salin Kode & Pakai Sekarang
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
