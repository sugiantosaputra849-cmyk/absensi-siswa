'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Siswa, AbsensiRecord, AttendanceStatus } from '../../types';
import { recordAttendance, playBeep } from '../../lib/storage';
import {
  Camera,
  QrCode,
  CheckCircle,
  Volume2,
  VolumeX,
  Send,
  User,
  Search,
  Sparkles,
  Smartphone,
  Fingerprint,
  Radio,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ScanQRViewProps {
  siswaList: Siswa[];
  onAttendanceRecorded: () => void;
}

export const ScanQRView: React.FC<ScanQRViewProps> = ({
  siswaList,
  onAttendanceRecorded,
}) => {
  const [methodTab, setMethodTab] = useState<'qr' | 'barcode' | 'manual' | 'nfc' | 'fingerprint'>('qr');
  const [inputNis, setInputNis] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus>('Hadir');
  const [manualNote, setManualNote] = useState('');
  const [cameraActive, setCameraActive] = useState(true);
  const [lastScannedResult, setLastScannedResult] = useState<{
    siswa: Siswa;
    record: AbsensiRecord;
    msg: string;
  } | null>(null);
  const [scanMessage, setScanMessage] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Setup camera stream if available
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (cameraActive && (methodTab === 'qr' || methodTab === 'barcode')) {
      navigator.mediaDevices
        ?.getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch((err) => {
          console.warn('Camera stream error or permission denied:', err);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraActive, methodTab]);

  const handleProcessScan = (siswa: Siswa, status: AttendanceStatus = selectedStatus, note?: string) => {
    const res = recordAttendance(
      siswa,
      status,
      methodTab === 'qr'
        ? 'Scan QR'
        : methodTab === 'barcode'
        ? 'Scan Barcode'
        : methodTab === 'nfc'
        ? 'NFC'
        : methodTab === 'fingerprint'
        ? 'Fingerprint'
        : 'Manual',
      note || manualNote
    );

    setLastScannedResult({
      siswa,
      record: res.record,
      msg: res.message,
    });

    setScanMessage(`✅ ${res.message}`);
    if (soundEnabled) playBeep(status === 'Hadir' ? 'success' : 'warning');

    if (status === 'Hadir') {
      try {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (e) {
        // ignore
      }
    }

    onAttendanceRecorded();
  };

  const handleManualNisSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputNis.trim()) return;

    const found = siswaList.find(
      (s) => s.nis === inputNis.trim() || s.nisn === inputNis.trim() || s.id === inputNis.trim()
    );

    if (found) {
      handleProcessScan(found);
      setInputNis('');
    } else {
      setScanMessage(`❌ NIS / Barcode "${inputNis}" tidak ditemukan!`);
      if (soundEnabled) playBeep('error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Scan Absensi Siswa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Pemindai QR Code, Barcode, Manual, NFC & Fingerprint
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-600" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            <span>{soundEnabled ? 'Suara Beep On' : 'Mute Audio'}</span>
          </button>
        </div>
      </div>

      {/* Method Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <button
          onClick={() => setMethodTab('qr')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            methodTab === 'qr'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <QrCode className="h-4 w-4" />
          <span>Scan QR Code</span>
        </button>

        <button
          onClick={() => setMethodTab('barcode')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            methodTab === 'barcode'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Camera className="h-4 w-4" />
          <span>Scan Barcode</span>
        </button>

        <button
          onClick={() => setMethodTab('manual')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            methodTab === 'manual'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>Manual NIS</span>
        </button>

        <button
          onClick={() => setMethodTab('nfc')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            methodTab === 'nfc'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Radio className="h-4 w-4" />
          <span>NFC (Opsional)</span>
        </button>

        <button
          onClick={() => setMethodTab('fingerprint')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            methodTab === 'fingerprint'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Fingerprint className="h-4 w-4" />
          <span>Fingerprint (Opsional)</span>
        </button>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Live Camera Box or Simulation Interface */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative overflow-hidden rounded-3xl border-2 border-dashed border-emerald-500/50 bg-slate-950 p-4 text-center shadow-xl">
            {/* Status Bar */}
            <div className="mb-3 flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  {methodTab === 'qr' ? 'Kamera Scan QR Aktif' : methodTab === 'barcode' ? 'Kamera Scan Barcode' : 'Mode Presensi'}
                </span>
              </div>
              <button
                onClick={() => setCameraActive(!cameraActive)}
                className="text-xs text-slate-400 hover:text-white"
              >
                {cameraActive ? 'Matikan Kamera' : 'Aktifkan Kamera'}
              </button>
            </div>

            {/* Camera Viewport or Interactive Frame */}
            <div className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-slate-800">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover opacity-80"
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-slate-500">
                  <Camera className="h-12 w-12 text-slate-600" />
                  <p className="mt-2 text-xs">Kamera dinonaktifkan</p>
                </div>
              )}

              {/* Animated QR Target Overlay Box */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8">
                <div className="relative h-48 w-48 rounded-2xl border-2 border-emerald-400 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  {/* Corners */}
                  <div className="absolute top-0 left-0 h-6 w-6 border-t-4 border-l-4 border-emerald-400" />
                  <div className="absolute top-0 right-0 h-6 w-6 border-t-4 border-r-4 border-emerald-400" />
                  <div className="absolute bottom-0 left-0 h-6 w-6 border-b-4 border-l-4 border-emerald-400" />
                  <div className="absolute bottom-0 right-0 h-6 w-6 border-b-4 border-r-4 border-emerald-400" />
                  {/* Laser Line */}
                  <div className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_10px_#10B981] animate-pulse top-1/2" />
                </div>
              </div>
            </div>

            {/* Status Type Selector */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Status Absen:</span>
              {(['Hadir', 'Sakit', 'Izin', 'Alfa'] as AttendanceStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                    selectedStatus === st
                      ? st === 'Hadir'
                        ? 'bg-emerald-600 text-white'
                        : st === 'Sakit'
                        ? 'bg-amber-500 text-white'
                        : st === 'Izin'
                        ? 'bg-sky-500 text-white'
                        : 'bg-rose-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Manual note if Sakit / Izin */}
            {(selectedStatus === 'Sakit' || selectedStatus === 'Izin') && (
              <div className="mt-3 text-left">
                <input
                  type="text"
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="Keterangan (misal: Demam / Surat Izin Ortu)..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Quick Click Simulator for Testing QR Scans */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                ⚡ Demo Quick-Scan (Klik Siswa untuk Simulasi Camera Scan)
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {siswaList.slice(0, 6).map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleProcessScan(s)}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-2 text-left transition-all hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-800"
                >
                  <img src={s.foto} alt={s.nama} className="h-8 w-8 rounded-xl object-cover" />
                  <div className="overflow-hidden">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{s.nama}</p>
                    <p className="text-[10px] text-slate-500 font-mono">NIS: {s.nis} • {s.kelas}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Scan Result Card matching user prompt */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 pb-3 dark:border-slate-800">
              Hasil Scan Terakhir
            </h3>

            {scanMessage && (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {scanMessage}
              </div>
            )}

            {lastScannedResult ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                  <img
                    src={lastScannedResult.siswa.foto}
                    alt={lastScannedResult.siswa.nama}
                    className="h-20 w-20 rounded-2xl object-cover ring-4 ring-emerald-500/20 shadow-md"
                  />
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                      {lastScannedResult.siswa.nama}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      NIS: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{lastScannedResult.siswa.nis}</span> • Kelas <span className="font-bold text-emerald-600">{lastScannedResult.siswa.kelas}</span>
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                          lastScannedResult.record.status === 'Hadir'
                            ? 'bg-emerald-600 text-white'
                            : lastScannedResult.record.status === 'Sakit'
                            ? 'bg-amber-500 text-white'
                            : lastScannedResult.record.status === 'Izin'
                            ? 'bg-sky-500 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {lastScannedResult.record.status}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        Jam: {lastScannedResult.record.jam}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3.5 text-xs text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300">
                  <div className="flex items-center gap-2 font-bold">
                    <Send className="h-4 w-4 text-emerald-600" />
                    <span>Notifikasi WA Orang Tua:</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 italic">
                    "Telah terkirim otomatis ke Bpk/Ibu ({lastScannedResult.siswa.teleponOrtu})"
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center py-8 text-center text-slate-400">
                <QrCode className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                <p className="mt-2 text-xs font-medium">Arahkan QR Code siswa ke kamera atau pilih nama siswa dari daftar di samping</p>
              </div>
            )}
          </div>

          {/* Form NIS / Manual Barcode Input */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Input Barcode / NIS Manual
            </h4>
            <form onSubmit={handleManualNisSubmit} className="mt-3 space-y-3">
              <div>
                <input
                  type="text"
                  value={inputNis}
                  onChange={(e) => setInputNis(e.target.value)}
                  placeholder="Ketik NIS atau Scan Barcode (misal: 001)..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
              >
                PROSES ABSENSI
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
