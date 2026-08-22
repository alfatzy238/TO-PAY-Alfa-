import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ToPayLogo } from './ToPayLogo';

interface SplashScreenProps {
  onFinish: () => void;
  isDarkMode?: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish, isDarkMode = false }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 400);
          return 100;
        }
        return prev + 20;
      });
    }, 280);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-8 ${
        isDarkMode ? 'bg-[#0A1610] text-white' : 'bg-white text-[#0F2D1F]'
      }`}
    >
      {/* Top subtle badge */}
      <div className="w-full flex justify-end">
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EAF6EE] text-[#143D28] dark:bg-[#12281E] dark:text-[#6BCB37]">
          v3.4 Eco Fintech
        </span>
      </div>

      {/* Center Logo & Tagline */}
      <div className="flex flex-col items-center text-center space-y-6 max-w-sm">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative p-6 rounded-3xl bg-[#F0FAF3] dark:bg-[#12281E] shadow-sm border border-[#D7EFE0] dark:border-[#1E4330]"
        >
          <ToPayLogo
            size="xl"
            showText={false}
            variant={isDarkMode ? 'white' : 'default'}
          />
        </motion.div>

        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="space-y-2"
        >
          <h1 className="text-3xl font-extrabold tracking-tight text-[#143D28] dark:text-white">
            TO PAY
          </h1>
          <p className="text-sm md:text-base font-medium text-[#2D5A40] dark:text-[#A3E635]">
            Pay Simple. Live Green.
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs">
            Aplikasi pembayaran digital cerdas, cepat, dan ramah lingkungan.
          </p>
        </motion.div>

        {/* Minimalist Loading Dots & Bar */}
        <div className="w-48 space-y-3 pt-4">
          <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#6BCB37] rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'easeInOut' }}
            />
          </div>
          <div className="flex justify-center items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#143D28] dark:bg-[#6BCB37] animate-ping" />
            <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              Memuat sistem aman... {progress}%
            </span>
          </div>
        </div>
      </div>

      {/* Footer info */}
      <div className="text-center">
        <button
          onClick={onFinish}
          className="text-xs font-semibold text-[#143D28] dark:text-[#6BCB37] hover:underline cursor-pointer py-2 px-4"
        >
          Lewati Intro →
        </button>
        <p className="text-[10px] text-gray-400 dark:text-gray-500">
          Berlisensi & diawasi Bank Indonesia & OJK • Standar Keamanan ISO 27001
        </p>
      </div>
    </motion.div>
  );
};
