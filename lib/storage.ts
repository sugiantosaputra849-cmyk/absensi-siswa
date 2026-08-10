import { Siswa, Kelas, Guru, Mapel, AbsensiRecord, JadwalItem, UserAccount, WALog, AppSettings } from '../types';
import {
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_KELAS,
  INITIAL_GURU,
  INITIAL_MAPEL,
  INITIAL_SISWA,
  getInitialAbsensi,
  INITIAL_JADWAL,
  INITIAL_WA_LOGS,
} from './initialData';
import * as XLSX from 'xlsx';

const KEYS = {
  SETTINGS: 'mts_almuhajirin_settings',
  USERS: 'mts_almuhajirin_users',
  CURRENT_USER: 'mts_almuhajirin_current_user',
  SISWA: 'mts_almuhajirin_siswa',
  KELAS: 'mts_almuhajirin_kelas',
  GURU: 'mts_almuhajirin_guru',
  MAPEL: 'mts_almuhajirin_mapel',
  ABSENSI: 'mts_almuhajirin_absensi',
  JADWAL: 'mts_almuhajirin_jadwal',
  WA_LOGS: 'mts_almuhajirin_walogs',
  THEME: 'mts_almuhajirin_theme',
};

// Safe localStorage access
const getItem = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading key ${key} from localStorage`, e);
    return defaultValue;
  }
};

const setItem = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error setting key ${key} in localStorage`, e);
  }
};

// Audio Beep generator using Web Audio API
export const playBeep = (type: 'success' | 'error' | 'warning' = 'success') => {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch (e) {
    console.warn('Audio feedback not initialized or supported', e);
  }
};

// Initialize or get App State
export const getSettings = (): AppSettings => getItem(KEYS.SETTINGS, INITIAL_SETTINGS);
export const saveSettings = (settings: AppSettings): void => setItem(KEYS.SETTINGS, settings);

export const getUsers = (): UserAccount[] => getItem(KEYS.USERS, INITIAL_USERS);
export const saveUsers = (users: UserAccount[]): void => setItem(KEYS.USERS, users);
export const getCurrentUser = (): UserAccount => getItem(KEYS.CURRENT_USER, INITIAL_USERS[0]);
export const setCurrentUser = (user: UserAccount): void => setItem(KEYS.CURRENT_USER, user);

export const getSiswa = (): Siswa[] => getItem(KEYS.SISWA, INITIAL_SISWA);
export const saveSiswa = (siswaList: Siswa[]): void => setItem(KEYS.SISWA, siswaList);

export const getKelas = (): Kelas[] => getItem(KEYS.KELAS, INITIAL_KELAS);
export const saveKelas = (kelasList: Kelas[]): void => setItem(KEYS.KELAS, kelasList);

export const getGuru = (): Guru[] => getItem(KEYS.GURU, INITIAL_GURU);
export const saveGuru = (guruList: Guru[]): void => setItem(KEYS.GURU, guruList);

export const getMapel = (): Mapel[] => getItem(KEYS.MAPEL, INITIAL_MAPEL);
export const saveMapel = (mapelList: Mapel[]): void => setItem(KEYS.MAPEL, mapelList);

export const getAbsensi = (): AbsensiRecord[] => getItem(KEYS.ABSENSI, getInitialAbsensi());
export const saveAbsensi = (absensiList: AbsensiRecord[]): void => setItem(KEYS.ABSENSI, absensiList);

export const getJadwal = (): JadwalItem[] => getItem(KEYS.JADWAL, INITIAL_JADWAL);
export const saveJadwal = (jadwalList: JadwalItem[]): void => setItem(KEYS.JADWAL, jadwalList);

export const getWALogs = (): WALog[] => getItem(KEYS.WA_LOGS, INITIAL_WA_LOGS);
export const saveWALogs = (logs: WALog[]): void => setItem(KEYS.WA_LOGS, logs);

// Helper for Record Attendance
export const recordAttendance = (
  siswa: Siswa,
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alfa' = 'Hadir',
  metode: 'Scan QR' | 'Scan Barcode' | 'Manual' | 'NFC' | 'Fingerprint' = 'Scan QR',
  keterangan?: string
): { success: boolean; message: string; record: AbsensiRecord } => {
  const absensiList = getAbsensi();
  const settings = getSettings();
  const today = new Date().toISOString().split('T')[0];
  const nowHours = new Date().getHours().toString().padStart(2, '0');
  const nowMins = new Date().getMinutes().toString().padStart(2, '0');
  const jamNow = `${nowHours}:${nowMins}`;

  // Check if student already recorded today
  const existingIdx = absensiList.findIndex(
    (a) => (a.siswaId === siswa.id || a.nis === siswa.nis) && a.tanggal === today
  );

  let newRecord: AbsensiRecord;
  let isUpdate = false;

  if (existingIdx >= 0) {
    isUpdate = true;
    newRecord = {
      ...absensiList[existingIdx],
      jam: jamNow,
      status,
      metode,
      keterangan: keterangan || absensiList[existingIdx].keterangan,
    };
    absensiList[existingIdx] = newRecord;
  } else {
    newRecord = {
      id: `abs-${Date.now()}`,
      siswaId: siswa.id,
      nis: siswa.nis,
      nama: siswa.nama,
      kelas: siswa.kelas,
      tanggal: today,
      jam: jamNow,
      status,
      metode,
      keterangan,
      waSent: false,
    };
    absensiList.unshift(newRecord);
  }

  saveAbsensi(absensiList);

  // Send WhatsApp notification simulator if enabled
  if (settings.waGatewayActive) {
    dispatchWhatsAppNotification(siswa, newRecord, settings);
    newRecord.waSent = true;
    newRecord.waTimestamp = `${jamNow}:${new Date().getSeconds().toString().padStart(2, '0')}`;
  }

  playBeep(status === 'Hadir' ? 'success' : 'warning');

  return {
    success: true,
    message: isUpdate
      ? `Absensi ${siswa.nama} (${siswa.kelas}) diperbarui menjadi ${status}`
      : `Absensi ${siswa.nama} (${siswa.kelas}) berhasil dicatat: ${status}`,
    record: newRecord,
  };
};

// Dispatch WhatsApp Notification Simulator
export const dispatchWhatsAppNotification = (
  siswa: Siswa,
  record: AbsensiRecord,
  settings: AppSettings
) => {
  const logs = getWALogs();
  let template = settings.waTemplateHadir;
  if (record.status === 'Izin') template = settings.waTemplateIzin;
  if (record.status === 'Sakit') template = settings.waTemplateSakit;
  if (record.status === 'Alfa') template = settings.waTemplateAlfa;

  const pesan = template
    .replace(/\[Nama\]/g, siswa.nama)
    .replace(/\[Kelas\]/g, siswa.kelas)
    .replace(/\[Jam\]/g, record.jam)
    .replace(/\[Tanggal\]/g, record.tanggal)
    .replace(/\[OrangTua\]/g, siswa.namaOrtu || 'Orang Tua / Wali');

  const newLog: WALog = {
    id: `wal-${Date.now()}`,
    nis: siswa.nis,
    namaSiswa: siswa.nama,
    teleponOrtu: siswa.teleponOrtu,
    pesan,
    waktu: `${record.tanggal} ${record.jam}:${new Date().getSeconds().toString().padStart(2, '0')}`,
    status: 'Terkirim',
  };

  logs.unshift(newLog);
  saveWALogs(logs);
};

// Excel Export Utility
export const exportAbsensiToExcel = (records: AbsensiRecord[], filename = 'Laporan_Absensi_MTs_Al_Muhajirin.xlsx') => {
  const data = records.map((r, idx) => ({
    No: idx + 1,
    Tanggal: r.tanggal,
    Jam: r.jam,
    NIS: r.nis,
    Nama: r.nama,
    Kelas: r.kelas,
    Status: r.status,
    Metode: r.metode,
    Keterangan: r.keterangan || '-',
    'WA Terkirim': r.waSent ? 'Ya' : 'Tidak',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Absensi Siswa');
  XLSX.writeFile(workbook, filename);
};

export const exportSiswaToExcel = (siswaList: Siswa[], filename = 'Data_Siswa_MTs_Al_Muhajirin.xlsx') => {
  const data = siswaList.map((s, idx) => ({
    No: idx + 1,
    NIS: s.nis,
    NISN: s.nisn,
    Nama: s.nama,
    Kelas: s.kelas,
    'L/P': s.jenisKelamin,
    'Nama Orang Tua': s.namaOrtu,
    'No. HP Ortu': s.teleponOrtu,
    Alamat: s.alamat,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');
  XLSX.writeFile(workbook, filename);
};

// JSON Backup & Restore
export const exportDatabaseBackup = () => {
  const backup = {
    timestamp: new Date().toISOString(),
    settings: getSettings(),
    siswa: getSiswa(),
    kelas: getKelas(),
    guru: getGuru(),
    mapel: getMapel(),
    absensi: getAbsensi(),
    jadwal: getJadwal(),
    waLogs: getWALogs(),
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `Backup_Absensi_MTs_Al_Muhajirin_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};

export const importDatabaseBackup = (jsonContent: string): boolean => {
  try {
    const data = JSON.parse(jsonContent);
    if (data.settings) saveSettings(data.settings);
    if (data.siswa) saveSiswa(data.siswa);
    if (data.kelas) saveKelas(data.kelas);
    if (data.guru) saveGuru(data.guru);
    if (data.mapel) saveMapel(data.mapel);
    if (data.absensi) saveAbsensi(data.absensi);
    if (data.jadwal) saveJadwal(data.jadwal);
    if (data.waLogs) saveWALogs(data.waLogs);
    return true;
  } catch (e) {
    console.error('Failed to import backup JSON', e);
    return false;
  }
};
