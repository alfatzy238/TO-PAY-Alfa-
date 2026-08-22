import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Headphones,
  Ticket,
  Clock,
  UserCheck,
  RotateCw,
  ArrowLeft,
  Paperclip,
  Tag,
  ShieldCheck,
} from 'lucide-react';
import { FAQItem, ComplaintTicket, TicketStatus, TicketPriority } from '../types';

interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  isOpen,
  onClose,
  isDarkMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'faq' | 'cs' | 'my_tickets'>('faq');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('faq-1');
  const [isLoading, setIsLoading] = useState(true);

  // CS Form State
  const [csCategory, setCsCategory] = useState('Transaksi');
  const [csSubject, setCsSubject] = useState('');
  const [csMessage, setCsMessage] = useState('');
  const [csAttachment, setCsAttachment] = useState('');
  const [isSubmittingCs, setIsSubmittingCs] = useState(false);
  const [createdTicketInfo, setCreatedTicketInfo] = useState<{ id: string; message: string } | null>(null);
  const [csError, setCsError] = useState<string | null>(null);

  // My Tickets State
  const [myTickets, setMyTickets] = useState<ComplaintTicket[]>([]);
  const [isLoadingMyTickets, setIsLoadingMyTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<ComplaintTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const fetchFaqs = () => {
    setIsLoading(true);
    fetch('/api/help/faq')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.faqs)) {
          setFaqs(data.faqs);
        }
      })
      .catch((err) => console.error('Error fetching FAQs:', err))
      .finally(() => setIsLoading(false));
  };

  const fetchMyTickets = () => {
    setIsLoadingMyTickets(true);
    fetch('/api/tickets/my')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.tickets)) {
          setMyTickets(data.tickets);
          // If viewing a ticket, update it too
          if (selectedTicket) {
            const updated = data.tickets.find((t: ComplaintTicket) => t.id === selectedTicket.id);
            if (updated) setSelectedTicket(updated);
          }
        }
      })
      .catch((err) => console.error('Error fetching my tickets:', err))
      .finally(() => setIsLoadingMyTickets(false));
  };

  useEffect(() => {
    if (isOpen) {
      fetchFaqs();
      fetchMyTickets();
    }
  }, [isOpen]);

  useEffect(() => {
    if (activeTab === 'my_tickets' && isOpen) {
      fetchMyTickets();
    }
  }, [activeTab, isOpen]);

  if (!isOpen) return null;

  const categories = ['Semua', 'Akun', 'Transaksi', 'QRIS', 'Top Up', 'Transfer', 'Keamanan'];

  const filteredFaqs = faqs.filter((item) => {
    const matchesCat = selectedCategory === 'Semua' || item.category === selectedCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCsError(null);
    setCreatedTicketInfo(null);

    if (!csSubject.trim() || !csMessage.trim()) {
      setCsError('Subjek dan pesan bantuan wajib diisi.');
      return;
    }

    setIsSubmittingCs(true);
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: csCategory,
          subject: csSubject.trim(),
          description: csMessage.trim(),
          attachment: csAttachment.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCreatedTicketInfo({
          id: data.ticketId || data.ticket?.id || 'TKT-BARU',
          message: data.message || 'Tiket pengaduan berhasil dikirim. Tim bantuan akan meninjau laporan Anda.',
        });
        setCsSubject('');
        setCsMessage('');
        setCsAttachment('');
        fetchMyTickets();
      } else {
        setCsError(data.error || 'Gagal mengirim tiket bantuan.');
      }
    } catch (err) {
      console.error('CS Submit error:', err);
      setCsError('Terjadi kendala jaringan.');
    } finally {
      setIsSubmittingCs(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    setReplyError(null);
    setIsSubmittingReply(true);

    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: replyText.trim(),
          senderType: 'USER',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.ticket) {
        setSelectedTicket(data.ticket);
        setReplyText('');
        fetchMyTickets();
      } else {
        setReplyError(data.error || 'Gagal mengirim balasan.');
      }
    } catch (err) {
      console.error('Reply submit error:', err);
      setReplyError('Terjadi kesalahan koneksi.');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'MENUNGGU':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Menunggu</span>
          </span>
        );
      case 'DIPROSES':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 flex items-center gap-1">
            <RotateCw className="w-3 h-3 animate-spin" />
            <span>Diproses</span>
          </span>
        );
      case 'MENUNGGU_PENGGUNA':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 flex items-center gap-1">
            <UserCheck className="w-3 h-3" />
            <span>Menunggu Pengguna</span>
          </span>
        );
      case 'SELESAI':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-[#6BCB37] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Selesai</span>
          </span>
        );
      case 'DITUTUP':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300 flex items-center gap-1">
            <X className="w-3 h-3" />
            <span>Ditutup</span>
          </span>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: TicketPriority) => {
    switch (priority) {
      case 'KRITIS':
      case 'TINGGI':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
            Prioritas Tinggi
          </span>
        );
      case 'SEDANG':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            Prioritas Sedang
          </span>
        );
      case 'RENDAH':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            Prioritas Rendah
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 15 }}
        className={`w-full max-w-lg rounded-3xl p-5 sm:p-6 shadow-2xl border relative overflow-hidden flex flex-col max-h-[92vh] ${
          isDarkMode
            ? 'bg-[#12281E] border-[#1E4330] text-white'
            : 'bg-white border-[#E2ECE5] text-[#0F2D1F]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="w-11 h-11 rounded-2xl bg-[#EAF6EE] dark:bg-[#1A3828] text-[#143D28] dark:text-[#6BCB37] flex items-center justify-center shrink-0">
            <Headphones className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#143D28] dark:text-white">
              Pusat Bantuan & CS 24/7
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Solusi bantuan terpadu & pengaduan kendala akun TO PAY
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-gray-100 dark:bg-[#0A1610] p-1 rounded-xl mt-3 text-xs font-bold gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('faq');
              setSelectedTicket(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer text-center ${
              activeTab === 'faq'
                ? 'bg-white dark:bg-[#1E4330] text-[#143D28] dark:text-[#6BCB37] shadow-xs'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-white'
            }`}
          >
            Tanya Jawab (FAQ)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('cs');
              setSelectedTicket(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer text-center ${
              activeTab === 'cs'
                ? 'bg-white dark:bg-[#1E4330] text-[#143D28] dark:text-[#6BCB37] shadow-xs'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-white'
            }`}
          >
            Hubungi CS / Buat Tiket
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('my_tickets');
              setSelectedTicket(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'my_tickets'
                ? 'bg-white dark:bg-[#1E4330] text-[#143D28] dark:text-[#6BCB37] shadow-xs'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-white'
            }`}
          >
            <span>Tiket Saya</span>
            {myTickets.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#143D28] dark:bg-[#6BCB37] text-white dark:text-[#0F2D1F] text-[10px] flex items-center justify-center font-black">
                {myTickets.length}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: FAQ */}
        {activeTab === 'faq' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Cari topik bantuan (cth: QRIS, PIN, Top Up)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-xs outline-none transition-all ${
                  isDarkMode
                    ? 'bg-[#0A1610] border-[#1E4330] text-white focus:border-[#6BCB37]'
                    : 'bg-white border-[#D7EFE0] text-[#0F2D1F] focus:border-[#143D28]'
                }`}
              />
            </div>

            {/* Category Chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#143D28] text-white dark:bg-[#6BCB37] dark:text-[#0F2D1F]'
                      : 'bg-gray-100 dark:bg-[#183827] text-gray-600 dark:text-gray-300 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* FAQ List */}
            {isLoading ? (
              <div className="py-12 flex flex-col items-center justify-center text-gray-400 gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#6BCB37]" />
                <span className="text-xs">Memuat daftar bantuan...</span>
              </div>
            ) : filteredFaqs.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-xs text-gray-400">
                  Tidak ada artikel yang cocok dengan "{searchQuery}".
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('cs')}
                  className="mt-2 text-xs font-bold text-[#143D28] dark:text-[#6BCB37] hover:underline"
                >
                  Tanyakan langsung ke CS TO PAY →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFaqs.map((faq) => {
                  const isExpanded = expandedFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className={`rounded-2xl border transition-all overflow-hidden ${
                        isDarkMode
                          ? 'bg-[#0A1610] border-[#1E4330]'
                          : 'bg-white border-[#E2ECE5]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                        className="w-full p-3.5 text-left flex items-center justify-between gap-2.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#EAF6EE] dark:bg-[#1A3828] text-[#143D28] dark:text-[#6BCB37]">
                            {faq.category}
                          </span>
                          <span className="text-xs font-bold text-[#143D28] dark:text-white">
                            {faq.question}
                          </span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#6BCB37] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="px-3.5 pb-3.5 text-xs text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-800/60 pt-2.5 bg-[#F9FCFA] dark:bg-[#12281E]/40"
                          >
                            {faq.answer}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: HUBUNGI CS / BUAT TIKET */}
        {activeTab === 'cs' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-4">
            {/* Quick Direct Channels */}
            <div className="grid grid-cols-2 gap-2">
              {/* WhatsApp CS Button */}
              <a
                href="https://wa.me/628567348139?text=Halo%20TO%20PAY%20Care,%20saya%20membutuhkan%20bantuan%20terkait%20layanan%20TO%20PAY"
                target="_blank"
                rel="noreferrer"
                id="btn-whatsapp-cs"
                className="p-3 rounded-2xl bg-emerald-50 dark:bg-[#1A3828] border border-emerald-200 dark:border-[#224E38] flex items-center gap-2.5 hover:bg-emerald-100 dark:hover:bg-[#204933] transition-all cursor-pointer group shadow-xs"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-extrabold text-emerald-950 dark:text-emerald-100 truncate">
                    WhatsApp CS
                  </div>
                  <div className="text-[10px] font-bold text-emerald-700 dark:text-[#6BCB37] truncate">
                    24/7 Respon Cepat
                  </div>
                </div>
              </a>

              {/* Email Resmi Button */}
              <a
                href="mailto:muhammadalfarizii2009@gmail.com?subject=Pengaduan%20Layanan%20TO%20PAY"
                id="btn-email-cs"
                className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 flex items-center gap-2.5 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all cursor-pointer group shadow-xs"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-extrabold text-blue-950 dark:text-blue-100 truncate">
                    Email Resmi
                  </div>
                  <div className="text-[10px] text-blue-700 dark:text-blue-300 truncate font-mono">
                    muhammadalfarizii2009@gmail.com
                  </div>
                </div>
              </a>
            </div>

            {/* In-App Complaint Form */}
            <form
              onSubmit={handleCsSubmit}
              className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-3 bg-[#FCFDFD] dark:bg-[#0A1610]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-[#143D28] dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#6BCB37]" />
                  <span>Formulir Pengaduan Kendala Resmi</span>
                </h3>
                <span className="text-[10px] font-bold text-gray-400">Terhubung ke Tim CS & Admin</span>
              </div>

              <AnimatePresence>
                {csError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{csError}</span>
                  </motion.div>
                )}

                {createdTicketInfo && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-[#1A3828] border border-emerald-300 dark:border-[#224E38] text-xs text-emerald-900 dark:text-white space-y-2 shadow-xs"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#6BCB37] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-emerald-950 dark:text-emerald-100">
                          {createdTicketInfo.message}
                        </p>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-1">
                          Nomor Tiket: <strong className="font-mono text-xs text-[#143D28] dark:text-[#6BCB37] bg-white/70 dark:bg-black/40 px-1.5 py-0.5 rounded">{createdTicketInfo.id}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-300">
                        Pantau status penanganan di tab Tiket Saya
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('my_tickets');
                          setCreatedTicketInfo(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#143D28] hover:bg-[#0E2C1D] text-white text-[10px] font-bold transition-all cursor-pointer"
                      >
                        Buka Tiket Saya →
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Kategori Kendala
                </label>
                <select
                  value={csCategory}
                  onChange={(e) => setCsCategory(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    isDarkMode ? 'bg-[#12281E] border-[#1E4330] text-white' : 'bg-white border-[#D7EFE0]'
                  }`}
                >
                  <option value="Transaksi">Kendala Transaksi / Pembayaran</option>
                  <option value="QRIS">Kendala Scan QRIS</option>
                  <option value="Top Up">Top Up Saldo Belum Masuk</option>
                  <option value="Transfer">Transfer Saldo Antar Akun / Bank</option>
                  <option value="Akun & Keamanan">Akun, PIN & Keamanan</option>
                  <option value="Lainnya">Pertanyaan Umum / Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Subjek Pengaduan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Transaksi QRIS terpotong namun kasir belum menerima"
                  value={csSubject}
                  onChange={(e) => setCsSubject(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    isDarkMode ? 'bg-[#12281E] border-[#1E4330] text-white' : 'bg-white border-[#D7EFE0]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Detail Pesan & Bukti Kendala
                </label>
                <textarea
                  rows={3}
                  placeholder="Jelaskan kronologi kendala, tanggal/jam, nominal, atau nomor referensi transaksi..."
                  value={csMessage}
                  onChange={(e) => setCsMessage(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    isDarkMode ? 'bg-[#12281E] border-[#1E4330] text-white' : 'bg-white border-[#D7EFE0]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Lampiran / Bukti Referensi (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: struk_transfer_bca.jpg atau ID Ref: NMD-9821"
                  value={csAttachment}
                  onChange={(e) => setCsAttachment(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    isDarkMode ? 'bg-[#12281E] border-[#1E4330] text-white' : 'bg-white border-[#D7EFE0]'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingCs}
                className="w-full py-2.5 rounded-xl bg-[#143D28] hover:bg-[#0E2C1D] text-white text-xs font-bold shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmittingCs ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#6BCB37]" />
                    <span>Mendaftarkan Tiket Pengaduan...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-[#6BCB37]" />
                    <span>Kirim Tiket Pengaduan Resmi</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: TIKET SAYA */}
        {activeTab === 'my_tickets' && (
          <div className="flex-1 overflow-y-auto py-3 space-y-3">
            {selectedTicket ? (
              /* Ticket Detail / Conversation View */
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#143D28] dark:text-[#6BCB37] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Daftar Tiket</span>
                </button>

                {/* Ticket Header Card */}
                <div
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isDarkMode ? 'bg-[#0A1610] border-[#1E4330]' : 'bg-[#F8FCF9] border-[#DCEEE2]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black text-[#143D28] dark:text-[#6BCB37]">
                      {selectedTicket.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {getPriorityBadge(selectedTicket.priority)}
                      {getStatusBadge(selectedTicket.status)}
                    </div>
                  </div>

                  <h3 className="text-sm font-extrabold text-[#143D28] dark:text-white">
                    {selectedTicket.subject}
                  </h3>

                  <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-gray-400" />
                      {selectedTicket.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      {selectedTicket.date}
                    </span>
                  </div>

                  {selectedTicket.attachment && (
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-800 text-[11px] text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                      <span>Lampiran: <strong>{selectedTicket.attachment}</strong></span>
                    </div>
                  )}
                </div>

                {/* Conversation Timeline */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Riwayat Komunikasi Pengaduan
                  </div>

                  {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                    selectedTicket.messages.map((msg) => {
                      const isUser = msg.senderType === 'USER';
                      return (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-2xl text-xs space-y-1.5 border ${
                            isUser
                              ? isDarkMode
                                ? 'bg-[#1A3828]/50 border-[#224E38] ml-4'
                                : 'bg-[#EAF6EE] border-[#CDE5D6] ml-4'
                              : isDarkMode
                              ? 'bg-[#182C3F]/50 border-[#22405F] mr-4'
                              : 'bg-blue-50 border-blue-200 mr-4'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 font-bold">
                              {!isUser && <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                              <span className={isUser ? 'text-[#143D28] dark:text-[#6BCB37]' : 'text-blue-900 dark:text-blue-300'}>
                                {msg.senderName} {msg.senderRole ? `(${msg.senderRole})` : ''}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-400">{msg.date}</span>
                          </div>

                          <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                            {msg.message}
                          </p>

                          {msg.attachment && (
                            <div className="text-[10px] text-gray-500 flex items-center gap-1 pt-1">
                              <Paperclip className="w-3 h-3" />
                              <span>{msg.attachment}</span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-3 text-xs text-gray-400 text-center">
                      Belum ada pesan tambahan.
                    </div>
                  )}
                </div>

                {/* Reply Form */}
                {selectedTicket.status !== 'DITUTUP' ? (
                  <form onSubmit={handleSendReply} className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                    {replyError && (
                      <div className="text-xs text-rose-600 dark:text-rose-400">{replyError}</div>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ketik pesan balasan untuk CS / Admin..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                          isDarkMode ? 'bg-[#0A1610] border-[#1E4330] text-white' : 'bg-white border-[#D7EFE0]'
                        }`}
                      />
                      <button
                        type="submit"
                        disabled={isSubmittingReply || !replyText.trim()}
                        className="px-4 py-2 rounded-xl bg-[#143D28] hover:bg-[#0E2C1D] text-white text-xs font-bold disabled:opacity-50 cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        {isSubmittingReply ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5 text-[#6BCB37]" />
                        )}
                        <span>Kirim</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-center text-xs text-gray-500">
                    Tiket ini telah ditutup. Silakan buat tiket baru jika masih mengalami kendala.
                  </div>
                )}
              </div>
            ) : (
              /* Ticket List View */
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">
                    Daftar Pengaduan Anda ({myTickets.length})
                  </span>
                  <button
                    type="button"
                    onClick={fetchMyTickets}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isLoadingMyTickets ? 'animate-spin' : ''}`} />
                    <span>Segarkan</span>
                  </button>
                </div>

                {isLoadingMyTickets ? (
                  <div className="py-12 flex flex-col items-center justify-center text-gray-400 gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-[#6BCB37]" />
                    <span className="text-xs">Memuat daftar tiket pengaduan...</span>
                  </div>
                ) : myTickets.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto text-gray-400">
                      <Ticket className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-gray-500">
                      Anda belum memiliki tiket pengaduan aktif.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('cs')}
                      className="text-xs font-bold text-[#143D28] dark:text-[#6BCB37] hover:underline cursor-pointer"
                    >
                      + Buat Pengaduan Kendala Baru
                    </button>
                  </div>
                ) : (
                  myTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer hover:border-[#143D28] dark:hover:border-[#6BCB37] space-y-2 ${
                        isDarkMode
                          ? 'bg-[#0A1610] border-[#1E4330]'
                          : 'bg-white border-[#E2ECE5] shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-black text-[#143D28] dark:text-[#6BCB37]">
                          {ticket.id}
                        </span>
                        {getStatusBadge(ticket.status)}
                      </div>

                      <h4 className="text-xs font-extrabold text-[#143D28] dark:text-white line-clamp-1">
                        {ticket.subject}
                      </h4>

                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {ticket.description}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-100 dark:border-gray-800/60">
                        <span>Kategori: {ticket.category}</span>
                        <span>{ticket.date}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
