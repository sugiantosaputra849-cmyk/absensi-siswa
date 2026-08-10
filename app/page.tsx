'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { DashboardView } from '../components/views/DashboardView';
import { ScanQRView } from '../components/views/ScanQRView';
import { KartuSiswaView } from '../components/views/KartuSiswaView';
import { DataSiswaView } from '../components/views/DataSiswaView';
import { DataKelasView } from '../components/views/DataKelasView';
import { DataGuruMapelView } from '../components/views/DataGuruMapelView';
import { JadwalPelajaranView } from '../components/views/JadwalPelajaranView';
import { LaporanView } from '../components/views/LaporanView';
import { WhatsAppView } from '../components/views/WhatsAppView';
import { PengaturanView } from '../components/views/PengaturanView';
import { LoginModal } from '../components/LoginModal';
import { QuickScanModal } from '../components/QuickScanModal';
import {
  getSettings,
  saveSettings,
  getUsers,
  saveUsers,
  getCurrentUser,
  setCurrentUser,
  getSiswa,
  saveSiswa,
  getKelas,
  saveKelas,
  getGuru,
  saveGuru,
  getMapel,
  saveMapel,
  getAbsensi,
  saveAbsensi,
  getJadwal,
  saveJadwal,
  getWALogs,
  saveWALogs,
  dispatchWhatsAppNotification,
} from '../lib/storage';
import { Siswa, AbsensiRecord, Kelas, Guru, Mapel, JadwalItem, UserAccount, WALog, AppSettings } from '../types';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedKartuKelasFilter, setSelectedKartuKelasFilter] = useState('Semua');

  // App Data State
  const [settings, setSettings] = useState<AppSettings>(getSettings());
  const [allUsers, setAllUsers] = useState<UserAccount[]>(getUsers());
  const [currentUser, setCurrentUserAccount] = useState<UserAccount>(getCurrentUser());
  const [siswaList, setSiswaList] = useState<Siswa[]>(getSiswa());
  const [kelasList, setKelasList] = useState<Kelas[]>(getKelas());
  const [guruList, setGuruList] = useState<Guru[]>(getGuru());
  const [mapelList, setMapelList] = useState<Mapel[]>(getMapel());
  const [absensiList, setAbsensiList] = useState<AbsensiRecord[]>(getAbsensi());
  const [jadwalList, setJadwalList] = useState<JadwalItem[]>(getJadwal());
  const [waLogs, setWaLogs] = useState<WALog[]>(getWALogs());

  // Modals state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isQuickScanOpen, setIsQuickScanOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check dark mode preference
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  const handleToggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleSelectUser = (user: UserAccount) => {
    setCurrentUserAccount(user);
    setCurrentUser(user);
  };

  const refreshAttendanceState = () => {
    setAbsensiList(getAbsensi());
    setWaLogs(getWALogs());
  };

  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleSaveSiswa = (newList: Siswa[]) => {
    setSiswaList(newList);
    saveSiswa(newList);
  };

  const handleSaveKelas = (newList: Kelas[]) => {
    setKelasList(newList);
    saveKelas(newList);
  };

  const handleSaveGuru = (newList: Guru[]) => {
    setGuruList(newList);
    saveGuru(newList);
  };

  const handleSaveMapel = (newList: Mapel[]) => {
    setMapelList(newList);
    saveMapel(newList);
  };

  const handleSaveJadwal = (newList: JadwalItem[]) => {
    setJadwalList(newList);
    saveJadwal(newList);
  };

  const handleSendTestNotification = (siswa: Siswa) => {
    const dummyRecord: AbsensiRecord = {
      id: `abs-test-${Date.now()}`,
      siswaId: siswa.id,
      nis: siswa.nis,
      nama: siswa.nama,
      kelas: siswa.kelas,
      tanggal: new Date().toISOString().split('T')[0],
      jam: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      status: 'Hadir',
      metode: 'Scan QR',
      waSent: true,
    };
    dispatchWhatsAppNotification(siswa, dummyRecord, settings);
    refreshAttendanceState();
    alert(`Pesan notifikasi berhasil dikirimkan ke ${siswa.namaOrtu} (${siswa.teleponOrtu})!`);
  };

  const handleNavigateToKartuSiswa = (kelasNama: string) => {
    setSelectedKartuKelasFilter(kelasNama);
    setActiveView('kartu-siswa');
  };

  if (!mounted) return null;

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100/70 text-slate-900'}`}>
      <div className="flex min-h-screen flex-col">
        {/* Top Navigation */}
        <Navbar
          settings={settings}
          currentUser={currentUser}
          allUsers={allUsers}
          onSelectUser={handleSelectUser}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onOpenQuickScan={() => setIsQuickScanOpen(true)}
          activeView={activeView}
          onSelectView={setActiveView}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />

        {/* Main Content Layout */}
        <div className="flex flex-1 flex-col md:flex-row">
          {/* Sidebar Navigation */}
          <Sidebar
            activeView={activeView}
            onSelectView={setActiveView}
            userRole={currentUser.role}
          />

          {/* View Container */}
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {activeView === 'dashboard' && (
              <DashboardView
                siswaList={siswaList}
                absensiList={absensiList}
                kelasList={kelasList}
                settings={settings}
                onNavigate={setActiveView}
                onOpenScanModal={() => setIsQuickScanOpen(true)}
              />
            )}

            {activeView === 'scan-qr' && (
              <ScanQRView
                siswaList={siswaList}
                onAttendanceRecorded={refreshAttendanceState}
              />
            )}

            {activeView === 'kartu-siswa' && (
              <KartuSiswaView
                siswaList={siswaList}
                settings={settings}
                selectedKelasFilter={selectedKartuKelasFilter}
              />
            )}

            {activeView === 'siswa' && (
              <DataSiswaView
                siswaList={siswaList}
                kelasList={kelasList}
                onSaveSiswa={handleSaveSiswa}
              />
            )}

            {activeView === 'kelas' && (
              <DataKelasView
                kelasList={kelasList}
                guruList={guruList}
                siswaList={siswaList}
                onSaveKelas={handleSaveKelas}
                onNavigateToKartuSiswa={handleNavigateToKartuSiswa}
              />
            )}

            {activeView === 'guru-mapel' && (
              <DataGuruMapelView
                guruList={guruList}
                mapelList={mapelList}
                onSaveGuru={handleSaveGuru}
                onSaveMapel={handleSaveMapel}
              />
            )}

            {activeView === 'jadwal' && (
              <JadwalPelajaranView
                jadwalList={jadwalList}
                kelasList={kelasList}
                mapelList={mapelList}
                guruList={guruList}
                onSaveJadwal={handleSaveJadwal}
              />
            )}

            {activeView === 'laporan' && (
              <LaporanView
                absensiList={absensiList}
                siswaList={siswaList}
                kelasList={kelasList}
                settings={settings}
              />
            )}

            {activeView === 'whatsapp' && (
              <WhatsAppView
                waLogs={waLogs}
                settings={settings}
                siswaList={siswaList}
                onSaveSettings={handleSaveSettings}
                onSendTestNotification={handleSendTestNotification}
              />
            )}

            {activeView === 'pengaturan' && (
              <PengaturanView
                settings={settings}
                users={allUsers}
                onSaveSettings={handleSaveSettings}
                onSaveUsers={(updatedUsers) => {
                  setAllUsers(updatedUsers);
                  saveUsers(updatedUsers);
                }}
                onReloadApp={() => {
                  setSiswaList(getSiswa());
                  setKelasList(getKelas());
                  setGuruList(getGuru());
                  setMapelList(getMapel());
                  setAbsensiList(getAbsensi());
                  setJadwalList(getJadwal());
                  setWaLogs(getWALogs());
                  setSettings(getSettings());
                  setAllUsers(getUsers());
                }}
              />
            )}
          </main>
        </div>
      </div>

      {/* Login Switcher Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        allUsers={allUsers}
        onLoginSuccess={handleSelectUser}
      />

      {/* Floating Quick Scan Camera Modal */}
      <QuickScanModal
        isOpen={isQuickScanOpen}
        onClose={() => setIsQuickScanOpen(false)}
        siswaList={siswaList}
        onAttendanceRecorded={refreshAttendanceState}
      />
    </div>
  );
}
