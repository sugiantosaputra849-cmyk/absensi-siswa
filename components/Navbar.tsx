'use client';

import React from 'react';
import { UserAccount, Role, AppSettings } from '../types';
import {
  Sun,
  Moon,
  QrCode,
  User,
  ShieldCheck,
  ChevronDown,
  Bell,
  LogOut,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  settings: AppSettings;
  currentUser: UserAccount;
  allUsers: UserAccount[];
  onSelectUser: (user: UserAccount) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenQuickScan: () => void;
  activeView: string;
  onSelectView: (view: string) => void;
  onOpenLoginModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  currentUser,
  allUsers,
  onSelectUser,
  isDarkMode,
  onToggleDarkMode,
  onOpenQuickScan,
  activeView,
  onSelectView,
  onOpenLoginModal,
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-emerald-100 bg-white/95 px-4 backdrop-blur-md transition-colors dark:border-emerald-900/40 dark:bg-slate-900/95 md:px-6">
      {/* Left Branding / Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
          <span className="font-serif text-lg font-bold tracking-wider">MTs</span>
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 dark:text-slate-100 md:text-lg">
            {settings.namaMadrasah}
          </h1>
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Tahun Ajaran {settings.tahunPelajaranAktif} • Semester {settings.semesterAktif}
          </p>
        </div>
      </div>

      {/* Right Controls & Role Switcher */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Quick QR Scan Action Button */}
        <button
          onClick={onOpenQuickScan}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02] hover:from-emerald-500 hover:to-teal-500 active:scale-95 md:text-sm"
        >
          <QrCode className="h-4 w-4" />
          <span className="hidden sm:inline">Scan QR Siswa</span>
        </button>

        {/* Dark/Light Mode Toggle */}
        <button
          onClick={onToggleDarkMode}
          title="Beralih Tema (Gelap/Terang)"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
        </button>

        {/* User Role Quick Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700/80"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.nama}
              className="h-7 w-7 rounded-lg object-cover ring-2 ring-emerald-500/30"
            />
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{currentUser.nama}</p>
              <div className="flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                  {currentUser.role}
                </span>
              </div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {/* Role Dropdown Menu */}
          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl backdrop-blur-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pilih Hak Akses / User</p>
              </div>
              <div className="space-y-1">
                {allUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      onSelectUser(u);
                      setShowRoleDropdown(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs transition-colors ${
                      currentUser.id === u.id
                        ? 'bg-emerald-50 text-emerald-700 font-semibold dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <img src={u.avatar} alt={u.nama} className="h-6 w-6 rounded-lg object-cover" />
                    <div className="text-left">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{u.nama}</p>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">{u.role}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                <button
                  onClick={() => {
                    setShowRoleDropdown(false);
                    onOpenLoginModal();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Ganti Akun / Form Login
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
