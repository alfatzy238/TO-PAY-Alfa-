import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  TrendingUp,
  TrendingDown,
  ArrowDownLeft,
  ArrowUpRight,
  PieChart as PieIcon,
  Calendar,
  Wallet,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { CashFlowSummary } from '../types';

interface PersonalCashFlowModalProps {
  isOpen?: boolean;
  onClose: () => void;
  onRefreshData?: () => void;
  isDarkMode?: boolean;
}

export const PersonalCashFlowModal: React.FC<PersonalCashFlowModalProps> = ({
  isOpen = true,
  onClose,
  onRefreshData,
  isDarkMode = false,
}) => {
  const [chartPeriod, setChartPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [cashFlowData, setCashFlowData] = useState<CashFlowSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPersonalData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('topay_auth_token') || '';
      const res = await fetch('/api/cashflow/personal', {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.summary) {
          setCashFlowData(json.summary);
        }
      }
    } catch (err) {
      console.warn('Failed to load personal cash flow:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchPersonalData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const chartPoints =
    cashFlowData?.chartData?.[chartPeriod] || [
      { period: 'Mgg 1', income: 500000, expense: 200000, net: 300000 },
      { period: 'Mgg 2', income: 300000, expense: 150000, net: 150000 },
      { period: 'Mgg 3', income: 750000, expense: 450000, net: 300000 },
      { period: 'Mgg 4', income: 600000, expense: 320000, net: 280000 },
    ];

  const maxVal = Math.max(
    ...chartPoints.map((p) => Math.max(p.income, p.expense, 100000))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className={`w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl shadow-2xl border overflow-hidden ${
          isDarkMode ? 'bg-[#0E2018] border-[#1E4330] text-white' : 'bg-[#FAFCFA] border-[#D7EFE0] text-[#0F2D1F]'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E2ECE5] dark:border-[#1E4330] flex items-center justify-between bg-white dark:bg-[#12281E] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF6EE] dark:bg-[#183827] flex items-center justify-center text-[#143D28] dark:text-[#6BCB37]">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#143D28] dark:text-white">
                Ringkasan Arus Kas Pribadi
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Pemasukan & pengeluaran akun Anda
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-gray-400">
              <RefreshCw className="w-6 h-6 animate-spin text-[#6BCB37]" />
              <p className="text-xs font-semibold">Memuat catatan keuangan pribadi...</p>
            </div>
          ) : (
            <>
              {/* Financial Metrics Cards */}
              <div className="grid grid-cols-2 gap-3">
                {/* Total Uang Masuk */}
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#12281E] border border-[#E2ECE5] dark:border-[#1E4330] shadow-xs">
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <span className="font-semibold">Pemasukan</span>
                    <div className="w-6 h-6 rounded-lg bg-[#EAF6EE] dark:bg-[#183827] flex items-center justify-center text-[#16A34A]">
                      <ArrowDownLeft className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="text-base sm:text-lg font-black text-[#16A34A] dark:text-[#6BCB37]">
                    +Rp{(cashFlowData?.totalIncome || 0).toLocaleString('id-ID')}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {cashFlowData?.incomeCount || 0}x transaksi masuk
                  </div>
                </div>

                {/* Total Uang Keluar */}
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#12281E] border border-[#E2ECE5] dark:border-[#1E4330] shadow-xs">
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <span className="font-semibold">Pengeluaran</span>
                    <div className="w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-600">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="text-base sm:text-lg font-black text-rose-600 dark:text-rose-400">
                    -Rp{(cashFlowData?.totalExpense || 0).toLocaleString('id-ID')}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {cashFlowData?.expenseCount || 0}x transaksi keluar
                  </div>
                </div>
              </div>

              {/* Net Cash Flow Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#143D28] to-[#1F543A] text-white shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-200">Arus Bersih (Net Cash Flow)</span>
                  <div className="text-lg font-black mt-0.5">
                    {(cashFlowData?.netCashFlow || 0) >= 0 ? '+' : ''}
                    Rp{(cashFlowData?.netCashFlow || 0).toLocaleString('id-ID')}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-emerald-200">Saldo Akun</span>
                  <div className="text-base font-bold text-[#A3E635]">
                    Rp{(cashFlowData?.currentBalance || 0).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Graphical Visualizer */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#12281E] border border-[#E2ECE5] dark:border-[#1E4330]">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                  <h3 className="text-xs font-bold text-[#143D28] dark:text-white flex items-center gap-1.5">
                    <PieIcon className="w-3.5 h-3.5 text-[#6BCB37]" />
                    <span>Tren Pemasukan vs Pengeluaran</span>
                  </h3>

                  <div className="flex items-center gap-1 bg-[#F4FAF6] dark:bg-[#0A1610] p-1 rounded-lg border border-[#D7EFE0] dark:border-[#1E4330]">
                    {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => setChartPeriod(p)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize transition-all cursor-pointer ${
                          chartPeriod === p
                            ? 'bg-[#143D28] text-white'
                            : 'text-gray-500 hover:text-gray-800 dark:hover:text-white'
                        }`}
                      >
                        {p === 'daily' ? 'Harian' : p === 'weekly' ? 'Mingguan' : 'Bulanan'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-5 pb-2">
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 items-end h-36">
                    {chartPoints.map((item, idx) => {
                      const incHeight = maxVal > 0 ? (item.income / maxVal) * 100 : 0;
                      const expHeight = maxVal > 0 ? (item.expense / maxVal) * 100 : 0;
                      return (
                        <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                          <div className="flex items-end gap-1 h-28 w-full justify-center">
                            {/* Income Bar */}
                            <div
                              style={{ height: `${Math.max(6, incHeight)}%` }}
                              className="w-2.5 sm:w-3.5 bg-[#16A34A] rounded-t transition-all hover:opacity-80"
                              title={`+Rp${item.income.toLocaleString('id-ID')}`}
                            />
                            {/* Expense Bar */}
                            <div
                              style={{ height: `${Math.max(6, expHeight)}%` }}
                              className="w-2.5 sm:w-3.5 bg-[#EF4444] rounded-t transition-all hover:opacity-80"
                              title={`-Rp${item.expense.toLocaleString('id-ID')}`}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                            {item.period}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-center gap-5 mt-3 pt-2.5 border-t border-gray-100 dark:border-gray-800 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-xs bg-[#16A34A]" />
                      <span className="text-gray-600 dark:text-gray-300 font-medium">Pemasukan</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-xs bg-[#EF4444]" />
                      <span className="text-gray-600 dark:text-gray-300 font-medium">Pengeluaran</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Category Breakdown (Personal) */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#12281E] border border-[#E2ECE5] dark:border-[#1E4330] space-y-3">
                <h4 className="text-xs font-bold text-[#143D28] dark:text-white uppercase tracking-wider">
                  Kategori Pengeluaran Terbanyak
                </h4>
                <div className="space-y-2">
                  {cashFlowData?.categoryBreakdown?.expense?.slice(0, 4).map((cat, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-gray-700 dark:text-gray-300">{cat.category}</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          Rp{cat.amount.toLocaleString('id-ID')} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                          className="h-full rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
