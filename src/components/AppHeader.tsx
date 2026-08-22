import React from 'react';
import { Bell, Moon, Sun, Monitor, ShieldCheck } from 'lucide-react';
import { ToPayLogo } from './ToPayLogo';
import { UserProfile } from '../types';

interface AppHeaderProps {
  user: UserProfile;
  onProfileClick: () => void;
  onNotificationsClick: () => void;
  onToggleDarkMode: () => void;
  onSwitchToAdmin: () => void;
  isDarkMode?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  user,
  onProfileClick,
  onNotificationsClick,
  onToggleDarkMode,
  onSwitchToAdmin,
  isDarkMode = false,
}) => {
  return (
    <header className="w-full flex items-center justify-between pb-3 pt-1">
      {/* Left side: Logo + Greeting */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <ToPayLogo
              size="sm"
              showText={true}
              showTagline={false}
              variant={isDarkMode ? 'white' : 'default'}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-base sm:text-lg font-extrabold text-[#143D28] dark:text-white leading-tight">
              Halo, {user.name} 👋
            </h1>
          </div>
          <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
            Selamat datang kembali.
          </p>
        </div>
      </div>

      {/* Right side: Dark mode toggle, Notifications, Avatar */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl bg-[#F0FAF3] hover:bg-[#E2F4E7] dark:bg-[#12281E] dark:hover:bg-[#1A3828] text-[#143D28] dark:text-[#6BCB37] transition-colors cursor-pointer border border-[#D7EFE0] dark:border-[#1E4330]"
          title={isDarkMode ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <button
          type="button"
          onClick={onNotificationsClick}
          className="relative p-2 rounded-xl bg-[#F0FAF3] hover:bg-[#E2F4E7] dark:bg-[#12281E] dark:hover:bg-[#1A3828] text-[#143D28] dark:text-[#6BCB37] transition-colors cursor-pointer border border-[#D7EFE0] dark:border-[#1E4330]"
          title="Notifikasi"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6BCB37] ring-2 ring-white dark:ring-[#12281E]" />
        </button>

        {/* Avatar */}
        <button
          type="button"
          onClick={onProfileClick}
          className="relative rounded-full ring-2 ring-[#6BCB37] p-0.5 transition-transform hover:scale-105 cursor-pointer"
        >
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-9 h-9 rounded-full object-cover"
          />
        </button>
      </div>
    </header>
  );
};
