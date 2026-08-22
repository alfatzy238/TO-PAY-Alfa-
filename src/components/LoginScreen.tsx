import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ToPayLogo } from './ToPayLogo';
import {
  Eye,
  EyeOff,
  Lock,
  Phone,
  Mail,
  User,
  AtSign,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (userData?: any, token?: string) => void;
  isDarkMode?: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, isDarkMode = false }) => {
  // Common state
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login Form State (Cleaned - No hardcoded demo credentials)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register Form State (6 Distinct Fields)
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Field error tracking for instant inline feedback
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  // Multi-layer security challenge state
  const [requiresChallenge, setRequiresChallenge] = useState(false);
  const [challengeData, setChallengeData] = useState<{ id: string; question: string } | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [lockoutSeconds, setLockoutSeconds] = useState<number | null>(null);

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutSeconds === null || lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev === null || prev <= 1) return null;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const fetchNewChallenge = async () => {
    try {
      const res = await fetch('/api/auth/challenge');
      const data = await res.json();
      if (data.success && data.challenge) {
        setChallengeData(data.challenge);
        setChallengeAnswer('');
      }
    } catch (err) {
      console.error('Failed to load challenge:', err);
    }
  };

  // Validate single registration field
  const validateField = (field: string, value: string) => {
    const errors = { ...fieldErrors };

    switch (field) {
      case 'name':
        if (!value.trim() || value.trim().length < 3) {
          errors.name = 'Nama lengkap wajib diisi (minimal 3 karakter)';
        } else {
          delete errors.name;
        }
        break;
      case 'phone': {
        const digits = value.replace(/\D/g, '');
        if (!digits) {
          errors.phone = 'Nomor HP wajib diisi';
        } else if (!/^(08|628)[0-9]{8,13}$/.test(digits) && !(digits.startsWith('8') && digits.length >= 9)) {
          errors.phone = 'Nomor HP harus valid (contoh: 08xxxxxxxxxx)';
        } else {
          delete errors.phone;
        }
        break;
      }
      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value.trim()) {
          errors.email = 'Email wajib diisi';
        } else if (!emailRegex.test(value.trim())) {
          errors.email = 'Format email tidak valid';
        } else {
          delete errors.email;
        }
        break;
      }
      case 'username': {
        const cleanUser = value.replace(/^@/, '').trim();
        if (!cleanUser) {
          errors.username = 'Username wajib diisi';
        } else if (cleanUser.length < 4) {
          errors.username = 'Username minimal 4 karakter';
        } else if (!/^[a-zA-Z0-9._]+$/.test(cleanUser)) {
          errors.username = 'Username hanya boleh huruf, angka, titik, atau underscore';
        } else {
          delete errors.username;
        }
        break;
      }
      case 'password':
        if (!value) {
          errors.password = 'Password wajib diisi';
        } else if (value.length < 8) {
          errors.password = 'Password minimal 8 karakter';
        } else if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(value)) {
          errors.password = 'Password harus kombinasi huruf dan angka';
        } else {
          delete errors.password;
        }
        // Also recheck confirm password if already entered
        if (regConfirmPassword && value !== regConfirmPassword) {
          errors.confirmPassword = 'Konfirmasi password tidak cocok';
        } else if (regConfirmPassword && value === regConfirmPassword) {
          delete errors.confirmPassword;
        }
        break;
      case 'confirmPassword':
        if (!value) {
          errors.confirmPassword = 'Ulangi password wajib diisi';
        } else if (value !== regPassword) {
          errors.confirmPassword = 'Konfirmasi password tidak cocok';
        } else {
          delete errors.confirmPassword;
        }
        break;
    }

    setFieldErrors(errors);
  };

  const handlePhoneChange = (val: string) => {
    // Only allow numbers and optional plus sign at start
    const cleaned = val.replace(/[^\d+]/g, '');
    setRegPhone(cleaned);
    validateField('phone', cleaned);
    setErrorMsg(null);
  };

  const handleUsernameChange = (val: string) => {
    // No spaces allowed
    const cleaned = val.replace(/\s+/g, '');
    setRegUsername(cleaned);
    validateField('username', cleaned);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds && lockoutSeconds > 0) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    // If Registration Mode: Validate all 6 fields on client side
    if (isRegisterMode) {
      const errors: { [key: string]: string } = {};

      if (!regName.trim() || regName.trim().length < 3) {
        errors.name = 'Nama lengkap wajib diisi (minimal 3 karakter)';
      }

      const phoneDigits = regPhone.replace(/\D/g, '');
      if (!phoneDigits || (!/^(08|628)[0-9]{8,13}$/.test(phoneDigits) && !(phoneDigits.startsWith('8') && phoneDigits.length >= 9))) {
        errors.phone = 'Nomor HP harus valid (contoh: 08xxxxxxxxxx)';
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!regEmail.trim() || !emailRegex.test(regEmail.trim())) {
        errors.email = 'Format email tidak valid';
      }

      const cleanUser = regUsername.replace(/^@/, '').trim();
      if (!cleanUser || cleanUser.length < 4 || !/^[a-zA-Z0-9._]+$/.test(cleanUser)) {
        errors.username = 'Username minimal 4 karakter (hanya huruf, angka, titik, underscore)';
      }

      if (!regPassword || regPassword.length < 8 || !/(?=.*[a-zA-Z])(?=.*[0-9])/.test(regPassword)) {
        errors.password = 'Password minimal 8 karakter dan kombinasi huruf & angka';
      }

      if (!regConfirmPassword || regPassword !== regConfirmPassword) {
        errors.confirmPassword = 'Konfirmasi password tidak cocok';
      }

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        setErrorMsg('Silakan lengkapi dan periksa kembali data pendaftaran Anda.');
        return;
      }
    } else {
      if (!loginIdentifier.trim()) {
        setErrorMsg('Nomor HP, Email, atau Username wajib diisi.');
        return;
      }
      if (!loginPassword) {
        setErrorMsg('Password wajib diisi.');
        return;
      }
    }

    setIsLoading(true);

    try {
      const endpoint = isRegisterMode ? '/api/auth/register' : '/api/auth/login';
      const bodyPayload = isRegisterMode
        ? {
            name: regName.trim(),
            phone: regPhone.trim(),
            email: regEmail.trim().toLowerCase(),
            username: regUsername.trim(),
            password: regPassword,
            confirmPassword: regConfirmPassword,
          }
        : {
            identifier: loginIdentifier.trim(),
            password: loginPassword,
            rememberMe,
            challengeId: challengeData?.id,
            challengeAnswer: challengeAnswer.trim(),
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(rawText);
      } catch (parseErr) {
        console.warn('Non-JSON response from auth endpoint:', rawText.slice(0, 80));
        data = { success: false, error: 'Terjadi gangguan server. Silakan coba beberapa saat lagi.' };
      }

      if (res.ok && data.success) {
        if (isRegisterMode) {
          // Registration Success: Show notification & switch to Login mode
          setSuccessMsg('Akun berhasil dibuat! Silakan masuk dengan akun baru Anda.');
          // Pre-fill username/email in login form
          setLoginIdentifier(regUsername.trim() || regEmail.trim());
          setLoginPassword('');
          // Clear registration form
          setRegName('');
          setRegPhone('');
          setRegEmail('');
          setRegUsername('');
          setRegPassword('');
          setRegConfirmPassword('');
          setFieldErrors({});

          // Switch to Login screen after short delay
          setTimeout(() => {
            setIsRegisterMode(false);
          }, 1500);
        } else {
          // Login Success
          if (data.token) {
            localStorage.setItem('topay_auth_token', data.token);
            sessionStorage.setItem('topay_auth_token', data.token);
          }
          if (data.user) {
            localStorage.setItem('topay_user_profile', JSON.stringify(data.user));
          }
          onLoginSuccess(data.user, data.token);
        }
      } else {
        if (data.isLocked) {
          setLockoutSeconds(data.remainingSeconds || 900);
        }
        if (data.remainingAttempts !== undefined) {
          setRemainingAttempts(data.remainingAttempts);
        }
        if (data.requireChallenge && data.challenge) {
          setRequiresChallenge(true);
          setChallengeData(data.challenge);
        }
        setErrorMsg(data.error || 'Autentikasi gagal. Silakan periksa kembali data Anda.');
      }
    } catch (err: any) {
      console.error('API auth error:', err);
      setErrorMsg('Gagal terhubung ke server. Periksa koneksi internet Anda dan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 sm:p-6 transition-colors ${
        isDarkMode ? 'bg-[#0A1610] text-white' : 'bg-[#FAFCFA] text-[#0F2D1F]'
      }`}
    >
      {/* Background eco-glow subtle circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-[#6BCB37]/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-[#143D28]/15 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-xl border my-6 ${
          isDarkMode ? 'bg-[#12281E] border-[#1E4330]' : 'bg-white border-[#E2ECE5]'
        }`}
      >
        {/* Top Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-3 rounded-2xl bg-[#EAF6EE] dark:bg-[#1A3828] mb-3 border border-[#D7EFE0] dark:border-[#224E38]">
            <ToPayLogo size="lg" showText={false} variant={isDarkMode ? 'white' : 'default'} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#143D28] dark:text-white">
            {isRegisterMode ? 'Daftar Akun Baru' : 'Selamat Datang di TO PAY'}
          </h1>
          <p className="text-xs sm:text-sm text-[#456954] dark:text-gray-300 mt-1 max-w-sm">
            {isRegisterMode
              ? 'Lengkapi seluruh data di bawah untuk membuat akun dompet digital TO PAY Anda.'
              : 'Dompet digital ramah lingkungan berstandar keamanan tinggi Bank Indonesia.'}
          </p>
        </div>

        {/* Lockout Warning Banner */}
        {lockoutSeconds !== null && lockoutSeconds > 0 && (
          <div className="mb-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Akses Login Ditangguhkan Sementara</p>
              <p className="mt-0.5">
                Terlalu banyak percobaan gagal. Silakan tunggu{' '}
                <span className="font-mono font-bold text-amber-700 dark:text-amber-200">
                  {Math.floor(lockoutSeconds / 60)}:{(lockoutSeconds % 60).toString().padStart(2, '0')}
                </span>{' '}
                sebelum mencoba kembali.
              </p>
            </div>
          </div>
        )}

        {/* Success Alert */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-[#1A3828] border border-emerald-300 dark:border-[#224E38] text-xs text-emerald-800 dark:text-[#6BCB37] flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-[#6BCB37]" />
              <span className="font-bold">{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Notification */}
        {errorMsg && (!lockoutSeconds || lockoutSeconds <= 0) && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            {remainingAttempts !== null && remainingAttempts > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-rose-200 dark:bg-rose-900 font-bold whitespace-nowrap text-[10px]">
                Sisa {remainingAttempts}x
              </span>
            )}
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* ================= REGISTER FIELDS (6 DISTINCT FIELDS) ================= */}
          {isRegisterMode ? (
            <>
              {/* 1. Nama Lengkap */}
              <div>
                <label className="block text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => {
                      setRegName(e.target.value);
                      validateField('name', e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Masukkan nama lengkap"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      fieldErrors.name
                        ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                        : isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.name}</p>
                )}
              </div>

              {/* 2. Nomor HP */}
              <div>
                <label className="block text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1">
                  Nomor HP <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Phone className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      fieldErrors.phone
                        ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                        : isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.phone}</p>
                )}
              </div>

              {/* 3. Email */}
              <div>
                <label className="block text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1">
                  Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      validateField('email', e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="contoh@email.com"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      fieldErrors.email
                        ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                        : isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.email}</p>
                )}
              </div>

              {/* 4. Username */}
              <div>
                <label className="block text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1">
                  Username <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <AtSign className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="Masukkan username"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      fieldErrors.username
                        ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                        : isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                </div>
                {fieldErrors.username ? (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.username}</p>
                ) : (
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                    Minimal 4 karakter (huruf, angka, titik, atau underscore tanpa spasi).
                  </p>
                )}
              </div>

              {/* 5. Password */}
              <div>
                <label className="block text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => {
                      setRegPassword(e.target.value);
                      validateField('password', e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Masukkan password"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      fieldErrors.password
                        ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                        : isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.password}</p>
                ) : (
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                    Minimal 8 karakter dan mengandung kombinasi huruf dan angka.
                  </p>
                )}
              </div>

              {/* 6. Konfirmasi Password */}
              <div>
                <label className="block text-xs font-bold text-[#143D28] dark:text-gray-200 mb-1">
                  Konfirmasi Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    value={regConfirmPassword}
                    onChange={(e) => {
                      setRegConfirmPassword(e.target.value);
                      validateField('confirmPassword', e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Ulangi password"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      fieldErrors.confirmPassword
                        ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                        : isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {showRegConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </>
          ) : (
            /* ================= LOGIN FIELDS ================= */
            <>
              <div>
                <label className="block text-xs font-semibold text-[#143D28] dark:text-gray-200 mb-1.5">
                  Nomor HP, Email, atau Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => {
                      setLoginIdentifier(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Nomor HP, Email, atau Username"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-[#143D28] dark:text-gray-200">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setErrorMsg('Silakan hubungi customer service untuk reset password atau gunakan akun terdaftar Anda.')}
                    className="text-xs font-medium text-[#2D5A40] dark:text-[#6BCB37] hover:underline cursor-pointer"
                  >
                    Lupa Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4 text-[#143D28] dark:text-[#6BCB37]" />
                  </div>
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Masukkan password"
                    required
                    disabled={isLoading}
                    className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                      isDarkMode
                        ? 'bg-[#0A1610] border-[#1E4330] text-white placeholder-gray-500'
                        : 'bg-[#F4FAF6] border-[#D7EFE0] text-[#0F2D1F] placeholder-gray-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* CAPTCHA / Security Challenge Section if triggered */}
              {requiresChallenge && challengeData && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#6BCB37]" />
                      Verifikasi Keamanan (Challenge)
                    </label>
                    <button
                      type="button"
                      onClick={fetchNewChallenge}
                      className="text-[11px] text-[#143D28] dark:text-[#6BCB37] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Ganti Soal
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-black/40 border border-emerald-200 dark:emerald-700 font-mono font-bold text-sm tracking-wider text-[#143D28] dark:text-white">
                      {challengeData.question}
                    </div>
                    <input
                      type="number"
                      value={challengeAnswer}
                      onChange={(e) => setChallengeAnswer(e.target.value)}
                      placeholder="Jawaban"
                      required
                      className={`w-full px-3 py-2 rounded-lg border text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#6BCB37] ${
                        isDarkMode
                          ? 'bg-[#0A1610] border-[#1E4330] text-white'
                          : 'bg-white border-[#D7EFE0] text-[#0F2D1F]'
                      }`}
                    />
                  </div>
                </motion.div>
              )}

              {/* Remember Me */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-[#2D5A40] dark:text-gray-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#D7EFE0] text-[#143D28] focus:ring-[#6BCB37] accent-[#143D28] w-4 h-4 cursor-pointer"
                  />
                  <span>Ingat akun saya di perangkat ini</span>
                </label>
              </div>
            </>
          )}

          {/* Primary Action Button */}
          <button
            type="submit"
            disabled={isLoading || (lockoutSeconds !== null && lockoutSeconds > 0)}
            className="w-full mt-3 py-3 px-4 rounded-xl bg-[#143D28] hover:bg-[#0E2C1D] disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : lockoutSeconds && lockoutSeconds > 0 ? (
              <span>Terkunci ({lockoutSeconds}s)</span>
            ) : (
              <>
                <span>{isRegisterMode ? 'Daftar Akun' : 'Masuk ke Akun'}</span>
                <ArrowRight className="w-4 h-4 text-[#6BCB37]" />
              </>
            )}
          </button>
        </form>

        {/* Toggle Register / Login */}
        <div className="mt-5 text-center pt-3 border-t border-gray-100 dark:border-gray-800">
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {isRegisterMode ? 'Sudah memiliki akun?' : 'Belum memiliki akun TO PAY?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setErrorMsg(null);
                setSuccessMsg(null);
                setFieldErrors({});
                setRequiresChallenge(false);
              }}
              className="font-bold text-[#143D28] dark:text-[#6BCB37] hover:underline cursor-pointer ml-1"
            >
              {isRegisterMode ? 'Masuk di sini' : 'Daftar Akun Baru'}
            </button>
          </p>
        </div>

        {/* Security badge */}
        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-gray-400 dark:text-gray-500">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6BCB37]" />
          <span>Enkripsi Salted PBKDF2 & SHA-256 • Terdaftar Bank Indonesia</span>
        </div>
      </motion.div>
    </div>
  );
};

