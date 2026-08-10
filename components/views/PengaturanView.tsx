'use client';

import React, { useState } from 'react';
import { AppSettings, UserAccount, Role } from '../../types';
import { exportDatabaseBackup, importDatabaseBackup } from '../../lib/storage';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import {
  Settings,
  ShieldCheck,
  Download,
  Upload,
  Database,
  RefreshCw,
  CheckCircle2,
  FileSpreadsheet,
  Printer,
  FileText,
  UserPlus,
  Edit,
  Trash2,
  User,
  X,
  Check,
  Lock,
} from 'lucide-react';

interface PengaturanViewProps {
  settings: AppSettings;
  users: UserAccount[];
  onSaveSettings: (settings: AppSettings) => void;
  onSaveUsers?: (users: UserAccount[]) => void;
  onReloadApp: () => void;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  settings,
  users,
  onSaveSettings,
  onSaveUsers,
  onReloadApp,
}) => {
  const [namaMadrasah, setNamaMadrasah] = useState(settings.namaMadrasah);
  const [nsm, setNsm] = useState(settings.nsm);
  const [npsn, setNpsn] = useState(settings.npsn);
  const [alamat, setAlamat] = useState(settings.alamat);
  const [kepalaMadrasah, setKepalaMadrasah] = useState(settings.kepalaMadrasah);
  const [nipKepala, setNipKepala] = useState(settings.nipKepala);
  const [tahunPelajaranAktif, setTahunPelajaranAktif] = useState(settings.tahunPelajaranAktif);
  const [semesterAktif, setSemesterAktif] = useState<'Ganjil' | 'Genap'>(settings.semesterAktif);
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState(settings.googleSheetsUrl || '');

  // User accounts management state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [userNama, setUserNama] = useState('');
  const [userUsername, setUserUsername] = useState('');
  const [userRole, setUserRole] = useState<Role>('Operator');
  const [userEmail, setUserEmail] = useState('');
  const [userAvatar, setUserAvatar] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...settings,
      namaMadrasah,
      nsm,
      npsn,
      alamat,
      kepalaMadrasah,
      nipKepala,
      tahunPelajaranAktif,
      semesterAktif,
      googleSheetsUrl,
    });
    alert('Pengaturan identitas MTs Al Muhajirin berhasil diperbarui!');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && importDatabaseBackup(content)) {
        alert('Database berhasil di-restore!');
        onReloadApp();
      } else {
        alert('Gagal membaca berkas backup JSON.');
      }
    };
    reader.readAsText(file);
  };

  // Open modal for adding a new user
  const handleOpenAddUser = () => {
    setEditingUser(null);
    setUserNama('');
    setUserUsername('');
    setUserRole('Operator');
    setUserEmail('');
    setUserAvatar(`https://picsum.photos/seed/user-${Date.now()}/200/200`);
    setIsUserModalOpen(true);
  };

  // Open modal for editing existing user
  const handleOpenEditUser = (user: UserAccount) => {
    setEditingUser(user);
    setUserNama(user.nama);
    setUserUsername(user.username);
    setUserRole(user.role);
    setUserEmail(user.email);
    setUserAvatar(user.avatar || `https://picsum.photos/seed/${user.username}/200/200`);
    setIsUserModalOpen(true);
  };

  // Save user changes or add new user
  const handleSaveUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userNama.trim() || !userUsername.trim()) {
      alert('Nama dan Username wajib diisi!');
      return;
    }

    if (editingUser) {
      // Edit existing user
      const updated = users.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              nama: userNama,
              username: userUsername.toLowerCase().trim(),
              role: userRole,
              email: userEmail,
              avatar: userAvatar,
            }
          : u
      );
      onSaveUsers?.(updated);
      alert(`Akun @${userUsername} (${userRole}) berhasil diperbarui!`);
    } else {
      // Create new user
      const exists = users.some((u) => u.username.toLowerCase() === userUsername.toLowerCase().trim());
      if (exists) {
        alert(`Username @${userUsername} sudah digunakan! Silakan gunakan username lain.`);
        return;
      }
      const newUser: UserAccount = {
        id: `u-${Date.now()}`,
        nama: userNama,
        username: userUsername.toLowerCase().trim(),
        role: userRole,
        email: userEmail || `${userUsername}@mtsalmuhajirin.sch.id`,
        avatar: userAvatar || `https://picsum.photos/seed/${userUsername}/200/200`,
      };
      onSaveUsers?.([...users, newUser]);
      alert(`Akun baru @${userUsername} (${userRole}) berhasil ditambahkan!`);
    }

    setIsUserModalOpen(false);
  };

  // Delete user
  const handleDeleteUser = (userId: string, username: string) => {
    if (users.length <= 1) {
      alert('Tidak dapat menghapus satu-satunya akun yang tersisa.');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus akun @${username}?`)) {
      const updated = users.filter((u) => u.id !== userId);
      onSaveUsers?.(updated);
      alert(`Akun @${username} berhasil dihapus.`);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Pengaturan Sistem & Database
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Profil Madrasah, Kelola Akun (Admin, Operator, Guru, Wali Kelas), Backup & Sync
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() =>
              exportToWord(
                'Profil_Identitas_MTs_Al_Muhajirin',
                'Profil Identitas & Pengaturan Sistem Madrasah',
                'printable-pengaturan-area',
                settings.namaMadrasah
              )
            }
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export Word (.doc)"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            <span>Word (.doc)</span>
          </button>

          <button
            onClick={triggerPrint}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Cetak / Simpan PDF"
          >
            <Printer className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      <div id="printable-pengaturan-area" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Madrasah Profile Form */}
        <div className="lg:col-span-7 space-y-4">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 pb-3 dark:border-slate-800">
              Identitas & Tahun Ajaran
            </h3>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nama Madrasah</label>
              <input
                type="text"
                value={namaMadrasah}
                onChange={(e) => setNamaMadrasah(e.target.value)}
                required
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">NSM</label>
                <input
                  type="text"
                  value={nsm}
                  onChange={(e) => setNsm(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">NPSN</label>
                <input
                  type="text"
                  value={npsn}
                  onChange={(e) => setNpsn(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Alamat Madrasah</label>
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Kepala Madrasah</label>
                <input
                  type="text"
                  value={kepalaMadrasah}
                  onChange={(e) => setKepalaMadrasah(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">NIP Kepala Madrasah</label>
                <input
                  type="text"
                  value={nipKepala}
                  onChange={(e) => setNipKepala(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tahun Pelajaran</label>
                <input
                  type="text"
                  value={tahunPelajaranAktif}
                  onChange={(e) => setTahunPelajaranAktif(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Semester</label>
                <select
                  value={semesterAktif}
                  onChange={(e) => setSemesterAktif(e.target.value as 'Ganjil' | 'Genap')}
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="Ganjil">Semester Ganjil</option>
                  <option value="Genap">Semester Genap</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tautan Google Spreadsheet (Database Backup / Sync)
              </label>
              <div className="relative mt-1">
                <FileSpreadsheet className="absolute left-3 top-3 h-4 w-4 text-emerald-600" />
                <input
                  type="text"
                  value={googleSheetsUrl}
                  onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                type="submit"
                className="rounded-2xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
              >
                Simpan Profil MTs
              </button>
            </div>
          </form>
        </div>

        {/* User Account Management & Database Tools */}
        <div className="lg:col-span-5 space-y-4">
          {/* User Role & Accounts Editor */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Kelola Akun Pengguna
                </h3>
                <p className="text-[11px] text-slate-500">
                  Edit Admin, Operator, Guru, Wali Kelas & Kepala Madrasah
                </p>
              </div>
              <button
                onClick={handleOpenAddUser}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Tambah Akun</span>
              </button>
            </div>

            <div className="space-y-2">
              {users.map((u) => {
                const getRoleColor = (r: Role) => {
                  switch (r) {
                    case 'Administrator':
                      return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300';
                    case 'Operator':
                      return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
                    case 'Guru':
                      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                    case 'Wali Kelas':
                      return 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300';
                    case 'Kepala Madrasah':
                      return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                    default:
                      return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
                  }
                };

                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs transition-all hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.nama} className="h-9 w-9 rounded-xl object-cover shadow-sm border border-slate-200 dark:border-slate-700" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-slate-900 dark:text-slate-100">{u.nama}</p>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getRoleColor(u.role)}`}>
                            {u.role}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-slate-500">@{u.username} • {u.email}</p>
                      </div>
                    </div>

                    <div className="no-print flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditUser(u)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-blue-600 dark:hover:bg-slate-700"
                        title="Edit Akun"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.username)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        title="Hapus Akun"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Backup & Restore JSON */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 pb-3 dark:border-slate-800">
              Database Backup & Restore
            </h3>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-xs dark:border-emerald-900/40 dark:bg-emerald-950/20">
              <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                <Database className="h-4 w-4" />
                <span>Unduh Cadangan JSON</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                Simpan seluruh data siswa, akun pengguna, absensi, jadwal, dan guru dalam format JSON cadangan aman.
              </p>
              <button
                type="button"
                onClick={exportDatabaseBackup}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-4 w-4" />
                <span>Download Backup JSON</span>
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                <Upload className="h-4 w-4 text-slate-600" />
                <span>Restore Cadangan JSON</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Unggah berkas backup JSON untuk memulihkan seluruh data.
              </p>

              <label className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-4 w-4 text-emerald-600" />
                <span>Pilih Berkas JSON...</span>
                <input type="file" accept=".json" onChange={handleRestoreFile} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Edit / Add User */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setIsUserModalOpen(false)}
              className="absolute right-4 top-4 rounded-xl p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
                </h3>
                <p className="text-xs text-slate-500">
                  Atur nama, username, email & hak akses peran
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveUserSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={userNama}
                  onChange={(e) => setUserNama(e.target.value)}
                  placeholder="Contoh: Ahmad Faisal, S.Kom"
                  required
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Username Login</label>
                  <input
                    type="text"
                    value={userUsername}
                    onChange={(e) => setUserUsername(e.target.value)}
                    placeholder="contoh: operator1"
                    required
                    className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 font-mono focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Peran / Hak Akses</label>
                  <select
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value as Role)}
                    className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Administrator">Administrator</option>
                    <option value="Operator">Operator</option>
                    <option value="Guru">Guru</option>
                    <option value="Wali Kelas">Wali Kelas</option>
                    <option value="Kepala Madrasah">Kepala Madrasah</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Alamat Email</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="email@mtsalmuhajirin.sch.id"
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Foto Profile Avatar URL</label>
                <input
                  type="text"
                  value={userAvatar}
                  onChange={(e) => setUserAvatar(e.target.value)}
                  placeholder="https://picsum.photos/seed/..."
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
                >
                  <Check className="h-4 w-4" />
                  <span>Simpan Akun</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

