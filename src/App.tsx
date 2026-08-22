import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  initialUser,
  initialTransactions,
  ewalletProviders,
  bankProviders,
  serviceItems,
  promoItems,
} from './data/mockData';
import {
  Transaction,
  UserProfile,
  ServiceItem,
  EWalletProvider,
} from './types';

// Components
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { AppHeader } from './components/AppHeader';
import { BalanceCard } from './components/BalanceCard';
import { QuickActions } from './components/QuickActions';
import { ServicesGrid } from './components/ServicesGrid';
import { BottomNavigation, TabType } from './components/BottomNavigation';
import { RiwayatScreen } from './components/RiwayatScreen';
import { PromoScreen } from './components/PromoScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { EditProfileModal } from './components/EditProfileModal';
import { ChangePinModal } from './components/ChangePinModal';
import { ConnectedDevicesModal } from './components/ConnectedDevicesModal';
import { HelpCenterModal } from './components/HelpCenterModal';
import { LegalDocModal } from './components/LegalDocModal';
import { TopUpEWalletModal } from './components/TopUpEWalletModal';
import { QRISModal } from './components/QRISModal';
import { TransferModal } from './components/TransferModal';
import { TopUpModal } from './components/TopUpModal';
import { ServiceModal } from './components/ServiceModal';
import { SecurityCenterModal } from './components/SecurityCenterModal';
import { ReceiptModal } from './components/ReceiptModal';
import { AdminDashboard } from './components/AdminDashboard';
import { TransactionPinModal, TransactionSummaryData } from './components/TransactionPinModal';
import { PersonalCashFlowModal } from './components/PersonalCashFlowModal';
import { CashFlowDashboardModal } from './components/CashFlowDashboardModal';
import { SEOHead } from './components/SEOHead';
import { PublicLandingView } from './components/PublicLandingView';
import { NotFoundPage } from './components/NotFoundPage';
import { Smartphone, Monitor, Globe, ChevronRight, Sparkles, CheckCircle2, Info, AlertTriangle, X, Activity, LogIn } from 'lucide-react';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
type ViewType = 'landing' | 'app' | 'admin' | '404';

interface ToastState {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}

const getInitialRouteInfo = (): { view: ViewType; path: string } => {
  if (typeof window !== 'undefined') {
    const pathname = window.location.pathname.toLowerCase();
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      return { view: 'admin', path: '/admin' };
    }
    if (pathname === '/app' || pathname === '/dashboard') {
      return { view: 'app', path: '/dashboard' };
    }
    const publicPaths = [
      '/',
      '/fitur',
      '/qris',
      '/pembayaran-digital',
      '/top-up',
      '/transfer',
      '/bantuan',
      '/faq',
      '/tentang',
      '/syarat-ketentuan',
      '/kebijakan-privasi',
    ];
    if (publicPaths.includes(pathname)) {
      return { view: 'landing', path: pathname };
    }
    if (pathname !== '/' && !pathname.startsWith('/api/')) {
      return { view: '404', path: pathname };
    }
  }
  return { view: 'landing', path: '/' };
};

export default function App() {
  // Routing & View State
  const initialRoute = getInitialRouteInfo();
  const [currentView, setCurrentView] = useState<ViewType>(initialRoute.view);
  const [seoPath, setSeoPath] = useState<string>(initialRoute.path);

  // App State
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [phoneFrameMode, setPhoneFrameMode] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);


  // Business Data State (Initialized from persistent storage / local cache)
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('topay_user_profile');
      if (saved) {
        return { ...initialUser, ...JSON.parse(saved) };
      }
    } catch {
      // fallback
    }
    return initialUser;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  // Helper: Show Floating Toast
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3800);
  };

  // Modals state
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showQRISModal, setShowQRISModal] = useState(false);
  const [showEWalletModal, setShowEWalletModal] = useState(false);
  const [showSecurityCenter, setShowSecurityCenter] = useState(false);
  const [showCashFlowModal, setShowCashFlowModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [showConnectedDevicesModal, setShowConnectedDevicesModal] = useState(false);
  const [showHelpCenterModal, setShowHelpCenterModal] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'terms' | 'privacy' | null>(null);

  const [activeServiceModal, setActiveServiceModal] = useState<ServiceItem | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  // Mandatory PIN Verification Modal state
  const [pendingTransaction, setPendingTransaction] = useState<TransactionSummaryData | null>(null);
  const [showPinModal, setShowPinModal] = useState<boolean>(false);

  // Helper to re-fetch profile and transactions from server
  const refreshAppData = () => {
    fetch('/api/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && data.user) {
          setUser((prev) => {
            const updated = { ...prev, ...data.user };
            localStorage.setItem('topay_user_profile', JSON.stringify(updated));
            return updated;
          });
        }
      })
      .catch((err) => console.warn('Profile refresh error:', err));

    fetch('/api/transactions')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && Array.isArray(data.transactions)) {
          setTransactions(data.transactions);
        }
      })
      .catch((err) => console.warn('Transactions refresh error:', err));
  };

  // Check Auth Session and Synchronize with backend API on mount
  useEffect(() => {
    const token = localStorage.getItem('topay_auth_token') || sessionStorage.getItem('topay_auth_token');

    // 1. Session verification
    if (token) {
      fetch('/api/auth/session', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => {
          const contentType = res.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            return res.json();
          }
          return null;
        })
        .then((data) => {
          if (data && data.success && data.authenticated && data.user) {
            setUser((prev) => {
              const updated = { ...prev, ...data.user };
              localStorage.setItem('topay_user_profile', JSON.stringify(updated));
              return updated;
            });
            setAuthStatus('authenticated');
          } else if (data && !data.authenticated) {
            // Session expired or invalid
            localStorage.removeItem('topay_auth_token');
            sessionStorage.removeItem('topay_auth_token');
            setAuthStatus('unauthenticated');
          }
        })
        .catch((err) => {
          console.warn('Session verification fallback to cached state:', err);
          // If server temporarily unreachable, keep user logged in if token exists
          setAuthStatus('authenticated');
        });
    } else {
      setAuthStatus('unauthenticated');
    }

    // 2. Fetch Profile from server to ensure latest photo/balance
    fetch('/api/profile')
      .then((res) => {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return res.json();
        }
        return null;
      })
      .then((data) => {
        if (data && data.success && data.user) {
          setUser((prev) => {
            const updated = { ...prev, ...data.user };
            localStorage.setItem('topay_user_profile', JSON.stringify(updated));
            return updated;
          });
        }
      })
      .catch((err) => console.warn('Using cached profile data:', err));

    // 3. Fetch Transactions
    fetch('/api/transactions')
      .then((res) => {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return res.json();
        }
        return null;
      })
      .then((data) => {
        if (data && data.success && Array.isArray(data.transactions) && data.transactions.length > 0) {
          setTransactions(data.transactions);
        }
      })
      .catch((err) => console.warn('Using cached transaction data:', err));
  }, []);

  // Fire eco green confetti helper
  const triggerGreenConfetti = () => {
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#143D28', '#6BCB37', '#74C642', '#A3E635', '#FFFFFF'],
    });
  };

  // Profile Update Handler (Persistent)
  const handleProfileUpdated = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    try {
      localStorage.setItem('topay_user_profile', JSON.stringify(updatedUser));
    } catch (err) {
      console.warn('LocalStorage error:', err);
    }
  };

  // Login Handler (Real Session Creation)
  const handleLoginSuccess = (userData?: any, token?: string) => {
    if (token) {
      localStorage.setItem('topay_auth_token', token);
      sessionStorage.setItem('topay_auth_token', token);
    }
    if (userData) {
      setUser((prev) => {
        const updated = { ...prev, ...userData };
        localStorage.setItem('topay_user_profile', JSON.stringify(updated));
        return updated;
      });
    } else {
      // Re-read latest cached profile
      try {
        const saved = localStorage.getItem('topay_user_profile');
        if (saved) {
          setUser((prev) => ({ ...prev, ...JSON.parse(saved) }));
        }
      } catch {
        // ignore
      }
    }
    setAuthStatus('authenticated');
    showToast('Berhasil masuk kembali.', 'success');
  };

  // Logout Handler (Real Session Teardown)
  const handleLogout = async () => {
    const token = localStorage.getItem('topay_auth_token') || sessionStorage.getItem('topay_auth_token');
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ token }),
      });
    } catch (err) {
      console.warn('Logout API error:', err);
    }

    // Clean active authentication tokens only
    localStorage.removeItem('topay_auth_token');
    sessionStorage.removeItem('topay_auth_token');

    // Close all open modals
    setShowTopUpModal(false);
    setShowTransferModal(false);
    setShowQRISModal(false);
    setShowEWalletModal(false);
    setShowSecurityCenter(false);
    setShowEditProfileModal(false);
    setShowChangePinModal(false);
    setShowConnectedDevicesModal(false);
    setShowHelpCenterModal(false);
    setLegalModalType(null);
    setActiveServiceModal(null);
    setActiveReceipt(null);

    // Reset views and set unauthenticated
    setAuthStatus('unauthenticated');
    setActiveTab('home');
    setCurrentView('app');

    // Notify user with requested message
    showToast('Anda berhasil keluar dari akun.', 'info');
  };

  // Top Up Handler - Step 1: Open PIN Modal
  const handleTopUpSuccess = (amount: number, method: string) => {
    setPendingTransaction({
      title: `Top Up Saldo via ${method}`,
      category: 'Top Up Saldo',
      type: 'topup',
      amount,
      fee: 0,
      direction: 'in',
      recipientOrSender: method,
      note: 'Top Up Saldo TO PAY',
    });
    setShowTopUpModal(false);
    setShowPinModal(true);
  };

  // Transfer Handler - Step 1: Open PIN Modal
  const handleTransferComplete = (txData: {
    type: 'topay' | 'bank';
    recipient: string;
    accountNumber: string;
    bankName?: string;
    amount: number;
    note: string;
    fee: number;
  }) => {
    setPendingTransaction({
      title: txData.type === 'topay' ? 'Transfer ke TO PAY' : `Transfer ke ${txData.bankName || 'Bank'}`,
      category: txData.type === 'topay' ? 'Transfer TO PAY' : 'Transfer Bank',
      type: 'transfer',
      amount: txData.amount,
      fee: txData.fee,
      recipientOrSender: txData.recipient,
      accountNumber: txData.accountNumber,
      note: txData.note,
    });
    setShowTransferModal(false);
    setShowPinModal(true);
  };

  // QRIS Payment Complete Handler (from QRISModal which has internal PIN verification)
  const handleQRISPayment = (completedTx: Transaction) => {
    setUser((prev) => {
      const newBal = prev.balance - completedTx.amount - (completedTx.fee || 0);
      const newPoints = prev.ecoPoints + (completedTx.ecoImpact?.ecoPoints || 15);
      const newCo2 = Number((prev.co2SavedKg + (completedTx.ecoImpact?.co2SavedKg || 0.5)).toFixed(1));
      const updated = {
        ...prev,
        balance: Math.max(0, newBal),
        ecoPoints: newPoints,
        co2SavedKg: newCo2,
      };
      localStorage.setItem('topay_user_profile', JSON.stringify(updated));
      return updated;
    });

    setTransactions((prev) => [completedTx, ...prev]);
    setShowQRISModal(false);
    setActiveReceipt(completedTx);
    triggerGreenConfetti();
  };

  // Top Up E-Wallet Handler - Step 1: Open PIN Modal
  const handleEWalletTopUp = (data: {
    provider: EWalletProvider;
    amount: number;
    phone: string;
    adminFee: number;
  }) => {
    setPendingTransaction({
      title: `Top Up E-Wallet ${data.provider.name}`,
      category: 'E-Wallet',
      type: 'ewallet',
      amount: data.amount,
      fee: data.adminFee,
      recipientOrSender: `${data.provider.name} - ${data.phone}`,
      accountNumber: data.phone,
      note: `Top Up Saldo ${data.provider.name}`,
    });
    setShowEWalletModal(false);
    setShowPinModal(true);
  };

  // Bill / Service Payment Handler - Step 1: Open PIN Modal
  const handleServicePayment = (data: {
    serviceName: string;
    amount: number;
    accountOrNumber: string;
    category: string;
  }) => {
    setPendingTransaction({
      title: data.serviceName,
      category: data.category,
      type: 'bill',
      amount: data.amount,
      fee: 0,
      recipientOrSender: `No: ${data.accountOrNumber}`,
      accountNumber: data.accountOrNumber,
      note: `Pembayaran ${data.serviceName}`,
    });
    setActiveServiceModal(null);
    setShowPinModal(true);
  };

  // Universal Handler after PIN is cryptographically verified on Backend
  const handlePinTransactionSuccess = (result: { transaction: Transaction; newBalance: number }) => {
    setUser((prev) => {
      const updated = {
        ...prev,
        balance: result.newBalance,
        ecoPoints: prev.ecoPoints + (result.transaction.ecoImpact?.ecoPoints || 10),
        co2SavedKg: Number((prev.co2SavedKg + (result.transaction.ecoImpact?.co2SavedKg || 0.3)).toFixed(1)),
      };
      localStorage.setItem('topay_user_profile', JSON.stringify(updated));
      return updated;
    });
    setTransactions((prev) => [result.transaction, ...prev]);
    setShowPinModal(false);
    setPendingTransaction(null);
    setActiveReceipt(result.transaction);
    triggerGreenConfetti();
    showToast(`Transaksi ${result.transaction.title} berhasil diautentikasi dengan PIN!`, 'success');
  };

  // Quick Action Selector
  const handleQuickAction = (action: 'topup' | 'transfer' | 'qris' | 'pay') => {
    if (action === 'topup') setShowTopUpModal(true);
    else if (action === 'transfer') setShowTransferModal(true);
    else if (action === 'qris') setShowQRISModal(true);
    else if (action === 'pay') {
      const plnService = serviceItems.find((s) => s.id === 'pln') || serviceItems[0];
      setActiveServiceModal(plnService);
    }
  };

  // Services Grid Selector
  const handleSelectService = (service: ServiceItem) => {
    if (service.id === 'ewallet') {
      setShowEWalletModal(true);
    } else {
      setActiveServiceModal(service);
    }
  };

  // Dynamic SEO metadata calculation based on view, tab, path & modals
  const seoMeta = (() => {
    if (currentView === '404') {
      return {
        title: '404 — Halaman Tidak Ditemukan | TO PAY',
        description: 'Halaman yang Anda cari tidak dapat ditemukan. Kembali ke beranda TO PAY.',
        canonicalPath: '/404',
        isPrivate: true,
      };
    }
    if (currentView === 'admin') {
      return {
        title: 'TO PAY — Admin Dashboard & Security Command',
        description: 'Portal administrasi sistem, mitigasi insiden keamanan, dan monitoring transaksi TO PAY.',
        canonicalPath: '/admin',
        isPrivate: true,
      };
    }
    if (currentView === 'landing') {
      if (seoPath === '/fitur' || seoPath === '/pembayaran-digital') {
        return {
          title: 'TO PAY — Fitur & Layanan Pembayaran Digital',
          description: 'Jelajahi fitur lengkap TO PAY: transfer instan gratis, pembayaran QRIS nasional, top up e-wallet, dan bayar tagihan.',
          canonicalPath: '/fitur',
          isPrivate: false,
        };
      }
      if (seoPath === '/qris') {
        return {
          title: 'TO PAY — Pembayaran QRIS Cepat & Praktis',
          description: 'Scan dan bayar dengan standar QRIS nasional di jutaan merchant di seluruh Indonesia secara instan dengan TO PAY.',
          canonicalPath: '/qris',
          isPrivate: false,
        };
      }
      if (seoPath === '/transfer') {
        return {
          title: 'TO PAY — Transfer Saldo & Kirim Uang Cepat',
          description: 'Kirim uang dan transfer saldo sesama akun TO PAY gratis tanpa biaya serta transfer antar bank instan 24 jam.',
          canonicalPath: '/transfer',
          isPrivate: false,
        };
      }
      if (seoPath === '/top-up') {
        return {
          title: 'TO PAY — Top Up Saldo Dompet Digital',
          description: 'Isi ulang saldo dompet digital TO PAY mudah melalui transfer bank, virtual account, minimarket, dan e-wallet.',
          canonicalPath: '/top-up',
          isPrivate: false,
        };
      }
      if (seoPath === '/tentang') {
        return {
          title: 'TO PAY — Tentang TO PAY Indonesia',
          description: 'Mengenal TO PAY, platform pembayaran digital ramah lingkungan terdepan untuk transaksi cepat, aman, dan mudah.',
          canonicalPath: '/tentang',
          isPrivate: false,
        };
      }
      if (seoPath === '/bantuan' || seoPath === '/faq') {
        return {
          title: 'TO PAY — Pusat Bantuan & Layanan CS 24/7',
          description: 'Pusat bantuan resmi TO PAY dengan dukungan CS 24 jam via WhatsApp 08567348139, email, dan FAQ lengkap.',
          canonicalPath: '/faq',
          isPrivate: false,
        };
      }
      if (seoPath === '/syarat-ketentuan') {
        return {
          title: 'TO PAY — Syarat & Ketentuan Layanan',
          description: 'Syarat dan ketentuan resmi penggunaan layanan platform pembayaran digital TO PAY.',
          canonicalPath: '/syarat-ketentuan',
          isPrivate: false,
        };
      }
      if (seoPath === '/kebijakan-privasi') {
        return {
          title: 'TO PAY — Kebijakan Privasi & Perlindungan Data',
          description: 'Kebijakan privasi dan komitmen perlindungan data pribadi pengguna platform TO PAY sesuai regulasi PDP.',
          canonicalPath: '/kebijakan-privasi',
          isPrivate: false,
        };
      }
      return {
        title: 'TO PAY — Pembayaran Digital Cepat, Aman & Mudah',
        description: 'TO PAY adalah platform pembayaran digital untuk transaksi, transfer, top up, QRIS, dan kebutuhan pembayaran online dengan pengalaman yang cepat, aman, dan mudah.',
        canonicalPath: '/',
        isPrivate: false,
      };
    }
    // Authenticated / App subviews:
    if (authStatus === 'unauthenticated') {
      return {
        title: 'TO PAY — Masuk ke Akun Pembayaran Digital',
        description: 'Masuk ke akun TO PAY Anda untuk melakukan transfer, cek saldo, transaksi QRIS, dan top up aman.',
        canonicalPath: '/login',
        isPrivate: true,
      };
    }
    if (showQRISModal) {
      return {
        title: 'TO PAY — Pembayaran QRIS Cepat & Praktis',
        description: 'Pindai dan bayar merchant menggunakan kode QRIS.',
        canonicalPath: '/qris',
        isPrivate: true,
      };
    }
    if (showTransferModal) {
      return {
        title: 'TO PAY — Transfer Saldo & Kirim Uang Cepat',
        description: 'Kirim uang ke sesama pengguna atau rekening bank tujuan.',
        canonicalPath: '/transfer',
        isPrivate: true,
      };
    }
    if (showTopUpModal || showEWalletModal) {
      return {
        title: 'TO PAY — Top Up Saldo Dompet Digital',
        description: 'Isi ulang saldo akun TO PAY Anda dengan mudah.',
        canonicalPath: '/top-up',
        isPrivate: true,
      };
    }
    if (showHelpCenterModal) {
      return {
        title: 'TO PAY — Pusat Bantuan & Layanan CS 24/7',
        description: 'Layanan pelanggan 24/7 dan tiket bantuan pengaduan.',
        canonicalPath: '/bantuan',
        isPrivate: true,
      };
    }
    if (legalModalType === 'terms') {
      return {
        title: 'TO PAY — Syarat & Ketentuan Layanan',
        description: 'Syarat dan ketentuan layanan resmi TO PAY.',
        canonicalPath: '/syarat-ketentuan',
        isPrivate: false,
      };
    }
    if (legalModalType === 'privacy') {
      return {
        title: 'TO PAY — Kebijakan Privasi & Perlindungan Data',
        description: 'Kebijakan privasi dan perlindungan data TO PAY.',
        canonicalPath: '/kebijakan-privasi',
        isPrivate: false,
      };
    }
    if (activeTab === 'riwayat') {
      return {
        title: 'TO PAY — Riwayat & Mutasi Transaksi Digital',
        description: 'Cek riwayat transaksi, mutasi keluar masuk saldo, dan bukti transfer.',
        canonicalPath: '/riwayat',
        isPrivate: true,
      };
    }
    if (activeTab === 'promo') {
      return {
        title: 'TO PAY — Promo & Penawaran Menarik',
        description: 'Kumpulan promo hemat, diskon tagihan, dan cashback pembayaran TO PAY.',
        canonicalPath: '/promo',
        isPrivate: true,
      };
    }
    if (activeTab === 'profile') {
      return {
        title: 'TO PAY — Pengaturan Akun & Keamanan',
        description: 'Kelola profil akun, PIN 6-digit, perangkat terhubung, dan pengaturan keamanan.',
        canonicalPath: '/profile',
        isPrivate: true,
      };
    }
    return {
      title: 'TO PAY — Dashboard Pembayaran Digital',
      description: 'Dashboard akun TO PAY Anda untuk transaksi, cek saldo, dan transfer instan.',
      canonicalPath: '/dashboard',
      isPrivate: true,
    };
  })();

  // 1. 404 Not Found Page View
  if (currentView === '404') {
    return (
      <NotFoundPage
        onGoHome={() => {
          setCurrentView('landing');
          setSeoPath('/');
          if (typeof window !== 'undefined') window.history.pushState({}, '', '/');
        }}
        onOpenHelp={() => {
          setCurrentView('landing');
          setSeoPath('/bantuan');
          setShowHelpCenterModal(true);
        }}
      />
    );
  }

  // 2. Public SEO Landing Page View
  if (currentView === 'landing') {
    return (
      <div className="relative min-h-screen">
        <SEOHead
          title={seoMeta.title}
          description={seoMeta.description}
          canonicalPath={seoMeta.canonicalPath}
          isPrivate={seoMeta.isPrivate}
        />

        {/* Global Floating Toast */}
        {toast && (
          <div className="fixed top-4 inset-x-0 mx-auto max-w-sm z-[100] px-4 pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-300">
            <div
              className={`p-3.5 rounded-2xl shadow-xl border flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold transition-all ${
                toast.type === 'success'
                  ? 'bg-[#143D28] text-white border-[#2A6546]'
                  : toast.type === 'info'
                    ? 'bg-[#0F2D1F] text-emerald-50 border-[#1E4E36]'
                    : 'bg-rose-900 text-white border-rose-700'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#6BCB37] shrink-0" />}
                {toast.type === 'info' && <Info className="w-5 h-5 text-[#6BCB37] shrink-0" />}
                {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0" />}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-gray-300 hover:text-white cursor-pointer p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <PublicLandingView
          onOpenApp={() => setCurrentView('app')}
          onOpenLogin={() => {
            if (authStatus === 'authenticated') {
              setCurrentView('app');
            } else {
              setAuthStatus('unauthenticated');
              setCurrentView('app');
            }
          }}
          onOpenHelpModal={() => setShowHelpCenterModal(true)}
          onOpenLegalDoc={(type) => setLegalModalType(type)}
          activeSeoPath={seoPath}
          onNavigatePath={(path) => {
            setSeoPath(path);
            if (typeof window !== 'undefined') window.history.pushState({}, '', path);
          }}
        />

        {/* Pusat Bantuan Modal */}
        {showHelpCenterModal && (
          <HelpCenterModal
            isOpen={showHelpCenterModal}
            onClose={() => setShowHelpCenterModal(false)}
            isDarkMode={false}
          />
        )}

        {/* Syarat & Ketentuan / Kebijakan Privasi Modal */}
        {legalModalType && (
          <LegalDocModal
            type={legalModalType}
            isOpen={!!legalModalType}
            onClose={() => setLegalModalType(null)}
            isDarkMode={false}
          />
        )}
      </div>
    );
  }

  // 3. Splash Screen & Loading for App
  if (showSplash || authStatus === 'loading') {
    return (
      <div className={isDarkMode ? 'dark bg-[#0A1610]' : 'bg-[#FAFCFA]'}>
        <SEOHead
          title="TO PAY — Memuat Aplikasi..."
          description="Memuat aplikasi pembayaran digital TO PAY."
          canonicalPath="/app"
          isPrivate={true}
        />
        <SplashScreen onFinish={() => setShowSplash(false)} isDarkMode={isDarkMode} />
      </div>
    );
  }

  // 4. Login Screen (Unauthenticated)
  if (authStatus === 'unauthenticated') {
    return (
      <div className={`relative min-h-screen ${isDarkMode ? 'dark bg-[#0A1610]' : 'bg-[#FAFCFA]'}`}>
        <SEOHead
          title="TO PAY — Masuk ke Akun Pembayaran Digital"
          description="Masuk ke akun TO PAY Anda untuk melakukan transfer, cek saldo, transaksi QRIS, dan top up aman."
          canonicalPath="/login"
          isPrivate={true}
        />

        {/* Floating Toast on Login Screen */}
        {toast && (
          <div className="fixed top-4 inset-x-0 mx-auto max-w-sm z-[100] px-4 pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-300">
            <div
              className={`p-3.5 rounded-2xl shadow-xl border flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold transition-all ${
                toast.type === 'success'
                  ? 'bg-[#143D28] text-white border-[#2A6546]'
                  : toast.type === 'info'
                    ? 'bg-[#0F2D1F] text-emerald-50 border-[#1E4E36]'
                    : 'bg-rose-900 text-white border-rose-700'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#6BCB37] shrink-0" />}
                {toast.type === 'info' && <Info className="w-5 h-5 text-[#6BCB37] shrink-0" />}
                {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0" />}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-gray-300 hover:text-white cursor-pointer p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="absolute top-4 left-4 z-40">
          <button
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-[#143D28]/90 border border-gray-200 dark:border-[#225438] text-xs font-bold text-[#143D28] dark:text-emerald-300 shadow-sm cursor-pointer hover:bg-white transition-all"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Ke Halaman Utama</span>
          </button>
        </div>

        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          isDarkMode={isDarkMode}
        />
      </div>
    );
  }

  // 5. Web Admin Dashboard View
  if (currentView === 'admin') {
    return (
      <div className={isDarkMode ? 'dark bg-[#0A1610]' : 'bg-[#FAFCFA]'}>
        <SEOHead
          title="TO PAY — Admin Dashboard & Security Command"
          description="Portal administrasi sistem, mitigasi insiden keamanan, dan monitoring transaksi TO PAY."
          canonicalPath="/admin"
          isPrivate={true}
        />

        {/* Floating Toast on Admin */}
        {toast && (
          <div className="fixed top-4 inset-x-0 mx-auto max-w-sm z-[100] px-4 pointer-events-auto">
            <div className="p-3.5 rounded-2xl bg-[#143D28] text-white border border-[#2A6546] shadow-xl flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#6BCB37] shrink-0" />
                <span>{toast.message}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} className="text-gray-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        <AdminDashboard
          transactions={transactions}
          onBackToApp={() => setCurrentView('app')}
          isDarkMode={isDarkMode}
        />
      </div>
    );
  }

  // 6. Mobile / Web Application View
  return (
    <div
      className={`min-h-screen transition-colors ${
        isDarkMode ? 'dark bg-[#0A1610] text-white' : 'bg-[#F4F7F4] text-[#0F2D1F]'
      }`}
    >
      <SEOHead
        title={seoMeta.title}
        description={seoMeta.description}
        canonicalPath={seoMeta.canonicalPath}
        isPrivate={seoMeta.isPrivate}
      />

      {/* Top Floating App/Web Mode Bar */}
      <div className="w-full bg-[#143D28] text-white px-4 py-2 text-xs flex items-center justify-between shadow-xs sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#6BCB37] animate-pulse" />
          <span className="font-bold tracking-wide">TO PAY • Digital Eco Payment</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-white hover:bg-white/25 font-semibold transition-all cursor-pointer"
            title="Lihat Website Landing SEO"
          >
            <Globe className="w-3.5 h-3.5 text-[#7AE53F]" />
            <span>Landing Page</span>
          </button>

          <button
            type="button"
            onClick={() => setPhoneFrameMode(!phoneFrameMode)}
            className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
              phoneFrameMode ? 'bg-[#6BCB37] text-[#0F2D1F]' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{phoneFrameMode ? 'Full Layout' : 'Frame Ponsel'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('admin')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#6BCB37] text-[#0F2D1F] hover:bg-[#78d447] font-extrabold transition-all cursor-pointer shadow-xs"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Web Admin Dashboard</span>
          </button>
        </div>
      </div>


      {/* Floating Toast Notification Banner */}
      {toast && (
        <div className="fixed top-12 inset-x-0 mx-auto max-w-sm z-[100] px-4 pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-300">
          <div
            className={`p-3.5 rounded-2xl shadow-2xl border flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold transition-all ${
              toast.type === 'success'
                ? 'bg-[#143D28] text-white border-[#2A6546]'
                : toast.type === 'info'
                  ? 'bg-[#0F2D1F] text-emerald-50 border-[#1E4E36]'
                  : 'bg-rose-900 text-white border-rose-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#6BCB37] shrink-0" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-[#6BCB37] shrink-0" />}
              {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0" />}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-gray-300 hover:text-white cursor-pointer p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Container Wrapper */}
      <div className={`mx-auto ${phoneFrameMode ? 'max-w-md py-6 px-3' : 'max-w-md md:max-w-lg lg:max-w-xl py-4 px-4'}`}>
        <div
          className={`relative rounded-3xl transition-all ${
            phoneFrameMode
              ? isDarkMode
                ? 'bg-[#12281E] border-8 border-neutral-800 shadow-2xl p-4 min-h-[850px]'
                : 'bg-white border-8 border-neutral-800 shadow-2xl p-4 min-h-[850px]'
              : isDarkMode
                ? 'bg-[#12281E] border border-[#1E4330] p-4 sm:p-5 shadow-sm'
                : 'bg-white border border-[#E2ECE5] p-4 sm:p-5 shadow-sm'
          }`}
        >
          {/* Header */}
          <AppHeader
            user={user}
            onProfileClick={() => setActiveTab('profile')}
            onNotificationsClick={() => alert('Semua transaksi terlindungi dan berjalan normal')}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
            onSwitchToAdmin={() => setCurrentView('admin')}
            isDarkMode={isDarkMode}
          />

          {/* Active Tab Content */}
          <main className="pb-24 pt-2">
            {activeTab === 'home' && (
              <div className="space-y-5">
                {/* 6. BALANCE CARD */}
                <BalanceCard
                  balance={user.balance}
                  ecoPoints={user.ecoPoints}
                  treesPlanted={user.treesPlanted}
                  onTopUpClick={() => setShowTopUpModal(true)}
                  onTransferClick={() => setShowTransferModal(true)}
                  onSecurityClick={() => setShowSecurityCenter(true)}
                  onCashFlowClick={() => setShowCashFlowModal(true)}
                  isDarkMode={isDarkMode}
                />

                {/* 7. QUICK ACTION */}
                <QuickActions
                  onSelectAction={handleQuickAction}
                  isDarkMode={isDarkMode}
                />

                {/* 8. SERVICES (10 Services Grid) */}
                <ServicesGrid
                  services={serviceItems}
                  onSelectService={handleSelectService}
                  isDarkMode={isDarkMode}
                />

                {/* Promo Highlights in Home */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2.5">
                    <h2 className="text-sm font-bold text-[#143D28] dark:text-white flex items-center gap-1.5">
                      <span>Promo Spesial TO PAY</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF6EE] text-[#143D28] dark:bg-[#1B3A29] dark:text-[#6BCB37]">
                        Terbaru
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('promo')}
                      className="text-xs font-bold text-[#143D28] dark:text-[#6BCB37] hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Lihat Semua</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div
                    onClick={() => setActiveTab('promo')}
                    className="p-4 rounded-2xl bg-gradient-to-r from-[#143D28] to-[#1F543A] text-white relative overflow-hidden cursor-pointer shadow-md transition-transform hover:scale-[1.01]"
                  >
                    <div className="relative z-10">
                      <span className="text-[10px] font-bold bg-[#6BCB37] text-[#0F2D1F] px-2 py-0.5 rounded-full">
                        Cashback 30%
                      </span>
                      <h3 className="text-base font-extrabold mt-1 text-white">
                        Belanja Hijau & Tanam Bibit Mangrove
                      </h3>
                      <p className="text-xs text-emerald-100/90 mt-0.5">
                        Gunakan QRIS TO PAY di merchant ramah lingkungan.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent Transactions Preview in Home */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h2 className="text-sm font-bold text-[#143D28] dark:text-white">
                      Aktivitas Terkini
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('riwayat')}
                      className="text-xs font-bold text-[#143D28] dark:text-[#6BCB37] hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Selengkapnya</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {transactions.slice(0, 3).map((tx) => (
                      <div
                        key={tx.id}
                        onClick={() => setActiveReceipt(tx)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isDarkMode
                            ? 'bg-[#153222] border-[#1E4330] hover:bg-[#1A3D2A]'
                            : 'bg-white border-[#E6EFE8] hover:bg-[#F9FCFA]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#EAF6EE] dark:bg-[#1A3828] flex items-center justify-center text-[#143D28] dark:text-[#6BCB37]">
                            <Sparkles className="w-4 h-4 text-[#6BCB37]" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#143D28] dark:text-white truncate">
                              {tx.title}
                            </div>
                            <div className="text-[10px] text-gray-500 truncate">{tx.date}</div>
                          </div>
                        </div>

                        <div className="text-xs font-extrabold text-[#143D28] dark:text-white">
                          {tx.direction === 'in' ? '+' : '-'}Rp{tx.amount.toLocaleString('id-ID')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 12. RIWAYAT TRANSAKSI */}
            {activeTab === 'riwayat' && (
              <RiwayatScreen
                transactions={transactions}
                onSelectTransaction={(tx) => setActiveReceipt(tx)}
                isDarkMode={isDarkMode}
              />
            )}

            {/* 10. QRIS */}
            {activeTab === 'qris' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setShowQRISModal(true)}
                  className="w-full py-4 rounded-2xl bg-[#143D28] hover:bg-[#0E2C1D] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-[#6BCB37]" />
                  <span>Buka Scanner QRIS TO PAY</span>
                </button>
              </div>
            )}

            {/* 13. PROMO */}
            {activeTab === 'promo' && (
              <PromoScreen promos={promoItems} isDarkMode={isDarkMode} />
            )}

            {/* 14. PROFILE */}
            {activeTab === 'profile' && (
              <ProfileScreen
                user={user}
                onOpenSecurity={() => setShowSecurityCenter(true)}
                onOpenEditProfile={() => setShowEditProfileModal(true)}
                onOpenChangePin={() => setShowChangePinModal(true)}
                onOpenConnectedDevices={() => setShowConnectedDevicesModal(true)}
                onOpenHelpCenter={() => setShowHelpCenterModal(true)}
                onOpenLegalTerms={() => setLegalModalType('terms')}
                onOpenLegalPrivacy={() => setLegalModalType('privacy')}
                onLogout={handleLogout}
                onNotificationToggled={(val) => {
                  setUser((prev) => ({ ...prev, isNotificationActive: val }));
                }}
                onBiometricToggled={(val) => {
                  setUser((prev) => ({ ...prev, isBiometricActive: val }));
                }}
                onSwitchToAdmin={() => setCurrentView('admin')}
                isDarkMode={isDarkMode}
              />
            )}
          </main>

          {/* 17. BOTTOM NAVIGATION */}
          <BottomNavigation
            activeTab={activeTab}
            onTabChange={(tab) => {
              if (tab === 'qris') {
                setShowQRISModal(true);
              } else {
                setActiveTab(tab);
              }
            }}
            onQRISClick={() => setShowQRISModal(true)}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>

      {/* Interactive Flow Modals */}
      {/* Edit Profile Modal */}
      {showEditProfileModal && (
        <EditProfileModal
          isOpen={showEditProfileModal}
          onClose={() => setShowEditProfileModal(false)}
          user={user}
          onProfileUpdated={handleProfileUpdated}
        />
      )}

      {/* Ubah PIN Modal */}
      {showChangePinModal && (
        <ChangePinModal
          isOpen={showChangePinModal}
          onClose={() => setShowChangePinModal(false)}
          onPinChanged={() => {
            // Re-fetch profile to refresh security score if changed
            fetch('/api/profile')
              .then((res) => res.json())
              .then((data) => {
                if (data.success && data.user) {
                  setUser((prev) => ({ ...prev, ...data.user }));
                }
              })
              .catch((err) => console.warn(err));
          }}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Perangkat Terhubung Modal */}
      {showConnectedDevicesModal && (
        <ConnectedDevicesModal
          isOpen={showConnectedDevicesModal}
          onClose={() => setShowConnectedDevicesModal(false)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Pusat Bantuan Modal */}
      {showHelpCenterModal && (
        <HelpCenterModal
          isOpen={showHelpCenterModal}
          onClose={() => setShowHelpCenterModal(false)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Syarat & Ketentuan / Kebijakan Privasi Modal */}
      {legalModalType && (
        <LegalDocModal
          type={legalModalType}
          isOpen={!!legalModalType}
          onClose={() => setLegalModalType(null)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* 9. Top Up E-Wallet Modal */}
      {showEWalletModal && (
        <TopUpEWalletModal
          providers={ewalletProviders}
          userPhone={user.phone}
          onClose={() => setShowEWalletModal(false)}
          onSubmitTopUp={handleEWalletTopUp}
          isDarkMode={isDarkMode}
        />
      )}

      {/* 10. QRIS Scanner / My QR Modal */}
      {showQRISModal && (
        <QRISModal
          user={user}
          onClose={() => setShowQRISModal(false)}
          onPaymentComplete={handleQRISPayment}
          isDarkMode={isDarkMode}
        />
      )}

      {/* 11. Transfer Uang Modal */}
      {showTransferModal && (
        <TransferModal
          bankList={bankProviders}
          userBalance={user.balance}
          onClose={() => setShowTransferModal(false)}
          onTransferComplete={handleTransferComplete}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Top Up Saldo TO PAY Modal */}
      {showTopUpModal && (
        <TopUpModal
          onClose={() => setShowTopUpModal(false)}
          onTopUpSuccess={handleTopUpSuccess}
          isDarkMode={isDarkMode}
        />
      )}

      {/* 8. Service / Bill Checkout Modal */}
      {activeServiceModal && (
        <ServiceModal
          service={activeServiceModal}
          userBalance={user.balance}
          onClose={() => setActiveServiceModal(null)}
          onPaymentSuccess={handleServicePayment}
          isDarkMode={isDarkMode}
        />
      )}

      {/* 15. Security Center Modal (85/100 score + checklist) */}
      {showSecurityCenter && (
        <SecurityCenterModal
          user={user}
          onClose={() => setShowSecurityCenter(false)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Laporan Arus Kas Pribadi Pengguna Modal */}
      {showCashFlowModal && (
        <PersonalCashFlowModal
          onClose={() => setShowCashFlowModal(false)}
          onRefreshData={refreshAppData}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Digital Receipt Modal */}
      {activeReceipt && (
        <ReceiptModal
          transaction={activeReceipt}
          onClose={() => setActiveReceipt(null)}
          onRefundSuccess={(newBal) => {
            setUser((prev) => {
              const updated = { ...prev, balance: newBal };
              localStorage.setItem('topay_user_profile', JSON.stringify(updated));
              return updated;
            });
            refreshAppData();
          }}
          isDarkMode={isDarkMode}
        />
      )}

      {/* 16. Mandatory PIN Verification Modal for Transactions */}
      {showPinModal && pendingTransaction && (
        <TransactionPinModal
          isOpen={showPinModal}
          transactionData={pendingTransaction}
          onClose={() => {
            setShowPinModal(false);
            setPendingTransaction(null);
          }}
          onSuccess={handlePinTransactionSuccess}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}
