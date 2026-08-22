import React, { useState } from 'react';
import {
  ShieldCheck,
  Zap,
  QrCode,
  ArrowRightLeft,
  Wallet,
  CheckCircle2,
  Lock,
  Headphones,
  Mail,
  MessageCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Smartphone,
  CreditCard,
  Building2,
  FileText,
  HelpCircle,
  Clock,
  LogIn,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { ToPayLogo } from './ToPayLogo';

interface PublicLandingViewProps {
  onOpenApp: () => void;
  onOpenLogin: () => void;
  onOpenHelpModal: () => void;
  onOpenLegalDoc: (type: 'terms' | 'privacy') => void;
  activeSeoPath?: string;
  onNavigatePath?: (path: string) => void;
}

export function PublicLandingView({
  onOpenApp,
  onOpenLogin,
  onOpenHelpModal,
  onOpenLegalDoc,
  activeSeoPath = '/',
  onNavigatePath,
}: PublicLandingViewProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqItems = [
    {
      q: 'Apa itu TO PAY?',
      a: 'TO PAY adalah platform pembayaran digital dan dompet elektronik ramah lingkungan yang dirancang untuk memudahkan masyarakat Indonesia bertransaksi secara instan, aman, dan tanpa hambatan, mulai dari pembayaran QRIS, transfer saldo, hingga top up dompet digital.',
    },
    {
      q: 'Apakah TO PAY mendukung pembayaran QRIS Nasional?',
      a: 'Ya. TO PAY sepenuhnya kompatibel dengan standar QRIS (Quick Response Code Indonesian Standard). Anda dapat memindai kode QRIS statis maupun dinamis di seluruh merchant rekanan, UMKM, restoran, toko kelontong, dan e-commerce di seluruh Indonesia.',
    },
    {
      q: 'Berapa biaya transfer antar pengguna dan ke rekening bank?',
      a: 'Transfer saldo sesama pengguna TO PAY 100% GRATIS tanpa biaya admin. Untuk transfer antar bank, TO PAY menyediakan kuota bebas biaya admin bulanan serta tarif transfer ekonomis dengan proses instan 24 jam non-stop.',
    },
    {
      q: 'Bagaimana cara melakukan Top Up saldo TO PAY?',
      a: 'Top up saldo TO PAY sangat fleksibel. Anda dapat mengisi saldo melalui Transfer Virtual Account Bank (BCA, Mandiri, BNI, BRI, Permata, CIMB Niaga), gerai minimarket, maupun transfer dari dompet digital lainnya.',
    },
    {
      q: 'Seberapa aman data dan saldo saya di TO PAY?',
      a: 'Keamanan adalah prioritas utama kami. TO PAY menerapkan enkripsi berlapis AES-256 dan Salted SHA-256 PBKDF2 untuk PIN 6-digit, deteksi anomali login perangkat, proteksi anti brute-force bertingkat, serta audit log real-time untuk setiap aktivitas transaksi.',
    },
    {
      q: 'Bagaimana cara menghubungi Layanan Pelanggan (CS) TO PAY?',
      a: 'Tim Customer Service TO PAY siaga 24 jam sehari, 7 hari seminggu. Anda dapat menghubungi kami via WhatsApp Resmi di 08567348139 (wa.me/628567348139), email muhammadalfarizii2009@gmail.com, atau melalui formulir tiket pengaduan langsung di aplikasi.',
    },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    if (onNavigatePath) {
      onNavigatePath(path);
    }
    const element = document.getElementById(path.replace('/', ''));
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#0F2D1F] font-sans antialiased selection:bg-[#6BCB37] selection:text-[#0F2D1F]">
      {/* 1. SEMANTIC HEADER & NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#143D28]/95 backdrop-blur-md text-white border-b border-[#225438]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-[#6BCB37] rounded-lg p-1"
            title="TO PAY — Halaman Utama"
          >
            <ToPayLogo size={36} />
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-white leading-none">
                TO <span className="text-[#7AE53F]">PAY</span>
              </span>
              <span className="text-[10px] text-emerald-200 tracking-wider font-medium uppercase mt-0.5">
                Digital Payment
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-emerald-100" aria-label="Navigasi Utama">
            <a
              href="/fitur"
              onClick={(e) => handleLinkClick(e, '/fitur')}
              className="hover:text-white transition-colors"
            >
              Fitur Layanan
            </a>
            <a
              href="/qris"
              onClick={(e) => handleLinkClick(e, '/qris')}
              className="hover:text-white transition-colors"
            >
              QRIS Nasional
            </a>
            <a
              href="/transfer"
              onClick={(e) => handleLinkClick(e, '/transfer')}
              className="hover:text-white transition-colors"
            >
              Transfer & Kirim Uang
            </a>
            <a
              href="/top-up"
              onClick={(e) => handleLinkClick(e, '/top-up')}
              className="hover:text-white transition-colors"
            >
              Top Up
            </a>
            <a
              href="/bantuan"
              onClick={(e) => handleLinkClick(e, '/bantuan')}
              className="hover:text-white transition-colors"
            >
              Pusat Bantuan
            </a>
            <a
              href="/faq"
              onClick={(e) => handleLinkClick(e, '/faq')}
              className="hover:text-white transition-colors"
            >
              FAQ
            </a>
          </nav>

          {/* Action CTA Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenLogin}
              id="header-btn-login"
              className="px-4 py-2 text-sm font-semibold text-emerald-200 hover:text-white bg-[#1A4A32] hover:bg-[#225438] border border-[#2D6B47] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Masuk ke Akun TO PAY"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk</span>
            </button>
            <button
              onClick={onOpenApp}
              id="header-btn-app"
              className="px-4 py-2 text-sm font-bold text-[#0E2C1D] bg-[#6BCB37] hover:bg-[#7AE53F] active:scale-95 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              title="Buka Aplikasi Web TO PAY"
            >
              <Smartphone className="w-4 h-4" />
              <span>Buka Aplikasi</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section
          id="hero"
          className="relative overflow-hidden bg-gradient-to-b from-[#143D28] via-[#103422] to-[#0A2015] text-white pt-12 pb-20 md:py-24"
        >
          {/* Subtle Ambient Eco Glows */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#6BCB37]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Copywriting & Value Proposition */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1C4D34] border border-[#2D6B47] text-xs font-semibold text-[#7AE53F]">
                  <Sparkles className="w-4 h-4" />
                  <span>Platform Pembayaran Digital Ramah Lingkungan</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                  Pembayaran Digital Lebih Cepat, Aman & Praktis dengan{' '}
                  <span className="text-[#7AE53F] underline decoration-wavy decoration-[#6BCB37]/40">
                    TO PAY
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
                  Nikmati kemudahan transaksi harian dalam satu platform: pemindaian QRIS nasional,
                  transfer saldo bebas biaya, top up multi-channel, dan perlindungan keamanan
                  berlapis dengan enkripsi data mutakhir.
                </p>

                {/* Direct Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    onClick={onOpenApp}
                    id="hero-btn-start"
                    className="px-6 py-3.5 text-base font-bold text-[#0E2C1D] bg-[#6BCB37] hover:bg-[#7AE53F] active:scale-95 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>Mulai Transaksi Sekarang</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <a
                    href="https://wa.me/628567348139"
                    target="_blank"
                    rel="noopener noreferrer"
                    id="hero-btn-wa"
                    className="px-5 py-3.5 text-base font-semibold text-emerald-100 bg-[#1A4A32] hover:bg-[#225438] border border-[#2D6B47] rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5 text-[#25D366]" />
                    <span>WhatsApp CS 24/7</span>
                  </a>
                </div>

                {/* Trust Badges */}
                <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-[#1E4D34] text-xs text-emerald-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#7AE53F] shrink-0" />
                    <span>Standar QRIS Nasional</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#7AE53F] shrink-0" />
                    <span>Enkripsi Salted PIN</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#7AE53F] shrink-0" />
                    <span>Layanan Bantuan 24/7</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Visual Product Showcase Preview */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-[#143D28] p-5 rounded-3xl border border-[#265B3E] shadow-2xl space-y-4">
                  {/* Mock Phone App Header */}
                  <div className="flex items-center justify-between border-b border-[#1E4D34] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-[#1E4D34] flex items-center justify-center text-white font-bold text-sm">
                        TP
                      </div>
                      <div>
                        <div className="text-xs text-emerald-300 font-medium">Akun Pembayaran</div>
                        <div className="text-sm font-bold text-white">Dompet TO PAY</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#6BCB37]/20 text-[#7AE53F] border border-[#6BCB37]/30">
                      Aktif
                    </span>
                  </div>

                  {/* Mock Balance Card */}
                  <div className="bg-gradient-to-br from-[#1B4B32] to-[#113523] p-4 rounded-2xl border border-[#276041] space-y-1">
                    <div className="text-xs text-emerald-300">Total Saldo Aktif</div>
                    <div className="text-2xl font-extrabold text-white tracking-tight">
                      Rp 2.450.000
                    </div>
                    <div className="text-[11px] text-emerald-400/80 pt-1 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> Transaksi instan & bebas biaya admin
                    </div>
                  </div>

                  {/* Quick Feature Grid in Mock */}
                  <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                    <div className="p-2 rounded-xl bg-[#1A4730] border border-[#23583C] flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-[#6BCB37] text-[#0E2C1D] flex items-center justify-center font-bold mb-1">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-100">QRIS</span>
                    </div>

                    <div className="p-2 rounded-xl bg-[#1A4730] border border-[#23583C] flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-bold mb-1">
                        <ArrowRightLeft className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-100">Transfer</span>
                    </div>

                    <div className="p-2 rounded-xl bg-[#1A4730] border border-[#23583C] flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold mb-1">
                        <Wallet className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-100">Top Up</span>
                    </div>

                    <div className="p-2 rounded-xl bg-[#1A4730] border border-[#23583C] flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold mb-1">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-100">Keamanan</span>
                    </div>
                  </div>

                  <button
                    onClick={onOpenApp}
                    className="w-full py-2.5 bg-[#6BCB37] hover:bg-[#7AE53F] text-[#0E2C1D] font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Coba Pengalaman Aplikasi</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. SECTION: APA ITU TO PAY & PROPOSISI NILAI */}
        <section id="tentang" className="py-16 md:py-24 bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2D1F] tracking-tight">
                Mengenal TO PAY — Solusi Pembayaran Digital Indonesia
              </h2>
              <p className="text-gray-600 text-base leading-relaxed">
                TO PAY hadir sebagai ekosistem pembayaran digital terpadu yang memadukan kecepatan,
                keamanan transaksi, dan kenyamanan pengguna dengan filosofi ramah lingkungan
                (eco-digital lifestyle).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Card 1 */}
              <article className="p-6 rounded-2xl bg-[#F8FAF8] border border-emerald-100/80 hover:border-emerald-300 transition-all shadow-sm space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#143D28] text-[#7AE53F] flex items-center justify-center font-bold">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0F2D1F]">Transaksi Secepat Kilat</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Semua transaksi QRIS, pengiriman uang, dan top up dompet digital diproses secara
                  real-time dalam hitungan detik tanpa jeda waktu.
                </p>
              </article>

              {/* Card 2 */}
              <article className="p-6 rounded-2xl bg-[#F8FAF8] border border-emerald-100/80 hover:border-emerald-300 transition-all shadow-sm space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#143D28] text-[#7AE53F] flex items-center justify-center font-bold">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0F2D1F]">Proteksi Keamanan Berlapis</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Dilengkapi otorisasi 6-digit PIN terenkripsi PBKDF2 Salted SHA-256, deteksi
                  perangkat terhubung, dan pembatasan frekuensi brute-force otomatis.
                </p>
              </article>

              {/* Card 3 */}
              <article className="p-6 rounded-2xl bg-[#F8FAF8] border border-emerald-100/80 hover:border-emerald-300 transition-all shadow-sm space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#143D28] text-[#7AE53F] flex items-center justify-center font-bold">
                  <Headphones className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0F2D1F]">Customer Service 24/7</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Dukungan tim bantuan resmi setiap saat melalui WhatsApp dan Email aktif, siap
                  membantu kebutuhan kendala transaksi Anda.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 4. SECTION: FITUR UTAMA PEMBAYARAN DIGITAL */}
        <section id="fitur" className="py-16 md:py-24 bg-[#F2F7F3] border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2D1F] tracking-tight">
                Layanan & Fitur Unggulan TO PAY
              </h2>
              <p className="text-gray-600 text-base leading-relaxed">
                Kelola keuangan harian, pembayaran tagihan, dan transfer digital dengan mudah tanpa
                biaya tersembunyi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Feature 1: QRIS */}
              <article id="qris" className="p-6 rounded-2xl bg-white border border-gray-200/80 hover:shadow-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-[#143D28] flex items-center justify-center font-bold">
                  <QrCode className="w-5 h-5 text-[#143D28]" />
                </div>
                <h3 className="text-base font-bold text-[#0F2D1F]">Pembayaran QRIS Nasional</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Scan kode QRIS di merchant offline maupun online di seluruh penjuru Indonesia
                  dengan cepat dan akurat.
                </p>
              </article>

              {/* Feature 2: Transfer */}
              <article id="transfer" className="p-6 rounded-2xl bg-white border border-gray-200/80 hover:shadow-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                  <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-base font-bold text-[#0F2D1F]">Transfer Saldo & Antar Bank</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Kirim saldo ke sesama pengguna TO PAY gratis tanpa biaya, serta transfer ke
                  seluruh bank di Indonesia.
                </p>
              </article>

              {/* Feature 3: Top Up */}
              <article id="top-up" className="p-6 rounded-2xl bg-white border border-gray-200/80 hover:shadow-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Wallet className="w-5 h-5 text-[#143D28]" />
                </div>
                <h3 className="text-base font-bold text-[#0F2D1F]">Top Up Saldo Multi-Channel</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Isi ulang saldo dompet melalui Transfer Bank, Virtual Account, minimarket, atau
                  dompet digital lain dengan instan.
                </p>
              </article>

              {/* Feature 4: Tagihan */}
              <article id="pembayaran-digital" className="p-6 rounded-2xl bg-white border border-gray-200/80 hover:shadow-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5 text-amber-700" />
                </div>
                <h3 className="text-base font-bold text-[#0F2D1F]">Pembayaran Tagihan & Pulsa</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Beli pulsa, paket data, token listrik PLN, tagihan air PDAM, dan voucher digital
                  favorit dalam satu klik.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 5. SECTION: CARA MENGGUNAKAN TO PAY */}
        <section className="py-16 md:py-24 bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2D1F] tracking-tight">
                3 Langkah Mudah Bertransaksi dengan TO PAY
              </h2>
              <p className="text-gray-600 text-base leading-relaxed">
                Mulai gunakan layanan pembayaran digital terbaik dalam hitungan menit.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="p-6 rounded-2xl bg-[#F8FAF8] border border-gray-100 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#143D28] text-white font-extrabold text-lg flex items-center justify-center mx-auto shadow">
                  1
                </div>
                <h3 className="text-lg font-bold text-[#0F2D1F]">Buka Akun / Masuk</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Masuk menggunakan nomor HP atau username terdaftar dan atur 6-digit PIN keamanan
                  pribadi Anda.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#F8FAF8] border border-gray-100 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#143D28] text-white font-extrabold text-lg flex items-center justify-center mx-auto shadow">
                  2
                </div>
                <h3 className="text-lg font-bold text-[#0F2D1F]">Isi Saldo (Top Up)</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Pilih metode isi saldo favorit Anda lewat Virtual Account bank atau gerai mitra
                  terdekat.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#F8FAF8] border border-gray-100 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#6BCB37] text-[#0E2C1D] font-extrabold text-lg flex items-center justify-center mx-auto shadow">
                  3
                </div>
                <h3 className="text-lg font-bold text-[#0F2D1F]">Siap Bayar & Transfer</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Scan kode QRIS di toko atau kirim saldo ke teman secara instan, aman, dan tanpa
                  repot.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. SECTION: FAQ ACCORDION */}
        <section id="faq" className="py-16 md:py-24 bg-[#F2F7F3] border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-12">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#143D28] text-xs font-bold">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Pertanyaan Umum</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2D1F] tracking-tight">
                Pertanyaan yang Sering Diajukan (FAQ)
              </h2>
              <p className="text-gray-600 text-sm sm:text-base">
                Temukan jawaban seputar layanan, keamanan transaksi, QRIS, dan panduan penggunaan TO PAY.
              </p>
            </div>

            <div className="space-y-4">
              {faqItems.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <article
                    key={index}
                    className="bg-white rounded-2xl border border-gray-200/90 overflow-hidden transition-all shadow-sm"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-bold text-[#0F2D1F] hover:bg-gray-50/80 transition-colors cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span className="text-base">{item.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#143D28] shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 text-sm text-gray-600 leading-relaxed border-t border-gray-100">
                        {item.a}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. SECTION: KONTAK BANTUAN & CS 24/7 */}
        <section id="bantuan" className="py-16 md:py-20 bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-br from-[#143D28] to-[#0A2216] rounded-3xl p-8 sm:p-12 text-white text-center sm:text-left grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F5237] text-xs font-semibold text-[#7AE53F]">
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Pusat Bantuan Resmi TO PAY</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Butuh Bantuan atau Memiliki Pertanyaan?
                </h2>
                <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed max-w-xl">
                  Tim Customer Care TO PAY siap melayani Anda 24 jam non-stop dengan respons cepat
                  melalui saluran resmi WhatsApp dan Email.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3">
                <a
                  href="https://wa.me/628567348139"
                  target="_blank"
                  rel="noopener noreferrer"
                  id="cta-wa-cs"
                  className="px-5 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#0A2216] font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5 text-[#0A2216]" />
                  <span>WhatsApp CS: 08567348139</span>
                </a>

                <a
                  href="mailto:muhammadalfarizii2009@gmail.com"
                  id="cta-email-cs"
                  className="px-5 py-3.5 rounded-xl bg-[#1E4D34] hover:bg-[#266041] border border-[#2D6B47] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-emerald-300" />
                  <span>Email: muhammadalfarizii2009@gmail.com</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. SEMANTIC FOOTER */}
      <footer className="bg-[#0D2619] text-gray-300 pt-12 pb-16 border-t border-[#18452D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand column */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-2.5">
                <ToPayLogo size={32} />
                <span className="font-extrabold text-xl text-white">
                  TO <span className="text-[#7AE53F]">PAY</span>
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Platform pembayaran digital dan dompet elektronik ramah lingkungan di Indonesia.
                Cepat, aman, dan mudah.
              </p>
              <p className="text-xs text-emerald-400 font-semibold">
                PAY SIMPLE • LIVE GREEN
              </p>
            </div>

            {/* Nav Column 1: Layanan */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Layanan</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="/qris" onClick={(e) => handleLinkClick(e, '/qris')} className="hover:text-white transition-colors">
                    Pembayaran QRIS
                  </a>
                </li>
                <li>
                  <a href="/transfer" onClick={(e) => handleLinkClick(e, '/transfer')} className="hover:text-white transition-colors">
                    Transfer Saldo & Bank
                  </a>
                </li>
                <li>
                  <a href="/top-up" onClick={(e) => handleLinkClick(e, '/top-up')} className="hover:text-white transition-colors">
                    Top Up Dompet Digital
                  </a>
                </li>
                <li>
                  <a href="/pembayaran-digital" onClick={(e) => handleLinkClick(e, '/pembayaran-digital')} className="hover:text-white transition-colors">
                    Pembayaran Tagihan
                  </a>
                </li>
              </ul>
            </div>

            {/* Nav Column 2: Bantuan & Legal */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Bantuan & Legal</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="/faq" onClick={(e) => handleLinkClick(e, '/faq')} className="hover:text-white transition-colors">
                    Pertanyaan Umum (FAQ)
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => onOpenLegalDoc('terms')}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Syarat & Ketentuan
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onOpenLegalDoc('privacy')}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Kebijakan Privasi
                  </button>
                </li>
                <li>
                  <button
                    onClick={onOpenHelpModal}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Pusat Pengaduan & CS 24/7
                  </button>
                </li>
              </ul>
            </div>

            {/* Nav Column 3: Kontak Resmi */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Kontak Resmi</h3>
              <ul className="space-y-2 text-xs text-gray-300">
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                  <a href="https://wa.me/628567348139" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    WhatsApp: 08567348139
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-emerald-300" />
                  <a href="mailto:muhammadalfarizii2009@gmail.com" className="hover:text-white">
                    muhammadalfarizii2009@gmail.com
                  </a>
                </li>
                <li className="text-gray-400 pt-1">
                  Jakarta, DKI Jakarta, Indonesia
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-[#18452D] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
            <p>© 2026 TO PAY Indonesia. Hak cipta dilindungi undang-undang.</p>
            <div className="flex items-center gap-4">
              <span>Status Sistem: 🟢 Operasional Normal</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
