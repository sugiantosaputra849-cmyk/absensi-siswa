'use client';

import React from 'react';
import { Role } from '../types';
import {
  LayoutDashboard,
  QrCode,
  CreditCard,
  Users,
  School,
  GraduationCap,
  Calendar,
  BarChart3,
  MessageSquare,
  Settings,
  Shield,
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  userRole: Role;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  userRole,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Administrator', 'Guru', 'Wali Kelas', 'Kepala Madrasah', 'Operator'] },
    { id: 'scan-qr', label: 'Scan QR Siswa', icon: QrCode, roles: ['Administrator', 'Guru', 'Wali Kelas', 'Operator'], highlight: true },
    { id: 'kartu-siswa', label: 'Kartu QR Siswa', icon: CreditCard, roles: ['Administrator', 'Guru', 'Wali Kelas', 'Kepala Madrasah', 'Operator'] },
    { id: 'siswa', label: 'Data Siswa', icon: Users, roles: ['Administrator', 'Guru', 'Wali Kelas', 'Operator'] },
    { id: 'kelas', label: 'Data Kelas', icon: School, roles: ['Administrator', 'Wali Kelas', 'Operator'] },
    { id: 'guru-mapel', label: 'Guru & Mapel', icon: GraduationCap, roles: ['Administrator', 'Kepala Madrasah', 'Operator'] },
    { id: 'jadwal', label: 'Jadwal Pelajaran', icon: Calendar, roles: ['Administrator', 'Guru', 'Wali Kelas', 'Kepala Madrasah', 'Operator'] },
    { id: 'laporan', label: 'Laporan & Rekap', icon: BarChart3, roles: ['Administrator', 'Guru', 'Wali Kelas', 'Kepala Madrasah', 'Operator'] },
    { id: 'whatsapp', label: 'WhatsApp Gateway', icon: MessageSquare, roles: ['Administrator', 'Operator'] },
    { id: 'pengaturan', label: 'Pengaturan System', icon: Settings, roles: ['Administrator', 'Operator', 'Kepala Madrasah'] },
  ];

  return (
    <aside className="no-print flex w-full flex-col border-r border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60 md:w-64 lg:w-72 shrink-0">
      <div className="mb-3 px-3 py-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Menu Utama MTs
        </span>
      </div>

      <nav className="flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isAllowed = item.roles.includes(userRole);
          const isActive = activeView === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => isAllowed && onSelectView(item.id)}
              disabled={!isAllowed}
              className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all md:text-sm ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 dark:bg-emerald-600 dark:text-white'
                  : item.highlight
                  ? 'bg-emerald-100/60 text-emerald-800 hover:bg-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                  : isAllowed
                  ? 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                  : 'cursor-not-allowed opacity-40 text-slate-400 dark:text-slate-600'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : item.highlight ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {!isAllowed && (
                <span title="Akses dibatasi untuk role ini">
                  <Shield className="h-3 w-3 text-slate-400" />
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer info box */}
      <div className="mt-auto pt-4">
        <div className="rounded-2xl border border-emerald-200/60 bg-emerald-50/60 p-3.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Sistem Aktif & Terhubung
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Seram Bagian Barat
          </p>
        </div>
      </div>
    </aside>
  );
};
