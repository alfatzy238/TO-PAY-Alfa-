import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, CheckCircle2, Share2, Download, Leaf, ShieldCheck, RotateCcw, AlertCircle } from 'lucide-react';
import { Transaction } from '../types';
import { ToPayLogo } from './ToPayLogo';

interface ReceiptModalProps {
  transaction: Transaction;
  onClose: () => void;
  onRefundSuccess?: (newBalance: number) => void;
  isDarkMode?: boolean;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transaction,
  onClose,
  onRefundSuccess,
  isDarkMode = false,
}) => {
  const [isRefunding, setIsRefunding] = useState(false);
  const [refundStatus, setRefundStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isIncome = transaction.direction === 'in';
  const isRefundable =
    !isIncome &&
    transaction.status !== 'REFUNDED' &&
    transaction.status !== 'FAILED' &&
    transaction.status !== 'CANCELLED';

  const handleProcessRefund = async () => {
    if (!window.confirm(`Konfirmasi refund dana sebesar Rp${transaction.amount.toLocaleString('id-ID')} ke saldo TO PAY?`)) {
      return;
    }

    try {
      setIsRefunding(true);
      setErrorMsg(null);
      const token = localStorage.getItem('topay_auth_token') || 'usr_1';
      const res = await fetch('/api/transactions/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          transactionId: transaction.id,
          reason: 'Permintaan pengembalian dana pengguna (Layanan simulasi)',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setRefundStatus(`Berhasil direfund! Saldo kembali bertambah Rp${transaction.amount.toLocaleString('id-ID')}.`);
        if (onRefundSuccess && data.newBalance !== undefined) {
          onRefundSuccess(data.newBalance);
        }
      } else {
        setErrorMsg(data.error || 'Gagal memproses refund.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Terjadi kesalahan jaringan.');
    } finally {
      setIsRefunding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className={`w-full max-w-md rounded-2xl p-5 sm:p-6 shadow-2xl border relative overflow-hidden ${
          isDarkMode ? 'bg-[#12281E] border-[#1E4330] text-white' : 'bg-white border-[#E2ECE5] text-[#0F2D1F]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top brand header */}
        <div className="flex flex-col items-center text-center pb-4 border-b border-gray-100 dark:border-gray-800">
          <ToPayLogo size="sm" showText={true} />
          
          <div className="w-12 h-12 rounded-full bg-[#EAF6EE] dark:bg-[#1A3828] flex items-center justify-center mt-3 mb-2">
            <CheckCircle2 className="w-7 h-7 text-[#16A34A] dark:text-[#6BCB37]" />
          </div>
          
          <span className={`text-xs font-bold uppercase tracking-wider ${
            transaction.status === 'REFUNDED' ? 'text-amber-600 dark:text-amber-400' : 'text-[#16A34A] dark:text-[#6BCB37]'
          }`}>
            {transaction.status === 'REFUNDED' ? 'Transaksi Direfund' : 'Transaksi Berhasil'}
          </span>
          <div className="text-2xl font-black text-[#143D28] dark:text-white mt-1">
            {isIncome ? '+' : '-'}Rp{transaction.amount.toLocaleString('id-ID')}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {transaction.date}
          </p>
        </div>

        {refundStatus && (
          <div className="mt-3 p-2.5 rounded-xl bg-[#EAF6EE] dark:bg-[#183827] border border-[#16A34A]/30 text-xs text-[#143D28] dark:text-[#A3E635] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] flex-shrink-0" />
            <span>{refundStatus}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Details list */}
        <div className="py-3.5 space-y-2 text-xs">
          <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
            <span>Judul Transaksi</span>
            <span className="font-bold text-[#143D28] dark:text-white text-right truncate max-w-[200px]">
              {transaction.title}
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
            <span>Pihak Terkait</span>
            <span className="font-semibold text-[#143D28] dark:text-white text-right truncate max-w-[200px]">
              {transaction.recipientOrSender}
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
            <span>Kategori & Tipe</span>
            <span className="font-semibold text-[#143D28] dark:text-white">
              {transaction.category} ({transaction.direction === 'in' ? 'Uang Masuk' : 'Uang Keluar'})
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
            <span>Nomor Referensi</span>
            <span className="font-mono font-semibold text-[#143D28] dark:text-gray-200">
              {transaction.referenceNumber}
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
            <span>Biaya Transaksi</span>
            <span className="font-bold text-[#16A34A] dark:text-[#6BCB37]">
              {transaction.fee === 0 ? 'Gratis (Rp0)' : `Rp${transaction.fee.toLocaleString('id-ID')}`}
            </span>
          </div>

          {/* Balance Snapshots if available */}
          {transaction.balanceBefore !== undefined && transaction.balanceAfter !== undefined && (
            <div className="p-2.5 rounded-xl bg-[#F4FAF6] dark:bg-[#0A1610] border border-[#D7EFE0] dark:border-[#1E4330] space-y-1 my-1">
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>Saldo Sebelum:</span>
                <span className="font-mono font-semibold text-gray-700 dark:text-gray-300">
                  Rp{transaction.balanceBefore.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>Saldo Sesudah:</span>
                <span className="font-mono font-bold text-[#143D28] dark:text-white">
                  Rp{transaction.balanceAfter.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          {transaction.note && (
            <div className="flex justify-between items-start text-gray-500 dark:text-gray-400 pt-0.5">
              <span>Catatan</span>
              <span className="font-medium text-[#143D28] dark:text-gray-300 text-right max-w-[220px]">
                "{transaction.note}"
              </span>
            </div>
          )}

          {/* Eco certificate impact badge */}
          {transaction.ecoImpact && (
            <div className="mt-2 p-2.5 rounded-xl bg-[#F0FAF3] dark:bg-[#0A1610] border border-[#D7EFE0] dark:border-[#1E4330] flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-[#143D28] dark:text-[#A3E635]">
                <Leaf className="w-3.5 h-3.5 text-[#6BCB37]" />
                <span>Kontribusi Karbon Hijau</span>
              </div>
              <span className="font-bold text-[#143D28] dark:text-white">
                +{transaction.ecoImpact.ecoPoints} Poin
              </span>
            </div>
          )}
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 py-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6BCB37]" />
          <span>Resi Resmi Digital Terotentikasi TO PAY Ledger</span>
        </div>

        {/* Refund Button for Debit Transactions */}
        {isRefundable && (
          <div className="pt-2">
            <button
              type="button"
              onClick={handleProcessRefund}
              disabled={isRefunding}
              className="w-full py-2 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800 transition-colors cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isRefunding ? 'animate-spin' : ''}`} />
              <span>{isRefunding ? 'Memproses Pengembalian...' : 'Uji Refund Dana (Credit Refund)'}</span>
            </button>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => alert('Resi transaksi berhasil dibagikan')}
            className="py-2.5 px-3 rounded-xl bg-[#EAF6EE] dark:bg-[#1A3828] text-[#143D28] dark:text-[#6BCB37] text-xs font-bold hover:bg-[#D7EFE0] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            Bagikan Resi
          </button>
          <button
            type="button"
            onClick={() => alert('Bukti pembayaran berhasil diunduh sebagai PDF digital')}
            className="py-2.5 px-3 rounded-xl bg-[#143D28] hover:bg-[#0E2C1D] text-white text-xs font-bold shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#6BCB37]" />
            Unduh Bukti
          </button>
        </div>
      </motion.div>
    </div>
  );
};

