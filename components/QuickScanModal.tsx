'use client';

import React, { useState } from 'react';
import { Siswa, AbsensiRecord } from '../types';
import { recordAttendance, playBeep } from '../lib/storage';
import { QrCode, X, Camera, CheckCircle2, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuickScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  siswaList: Siswa[];
  onAttendanceRecorded: () => void;
}

export const QuickScanModal: React.FC<QuickScanModalProps> = ({
  isOpen,
  onClose,
  siswaList,
  onAttendanceRecorded,
}) => {
  const [lastScanned, setLastScanned] = useState<{ siswa: Siswa; msg: string } | null>(null);

  if (!isOpen) return null;

  const handleSimulateScan = (siswa: Siswa) => {
    const res = recordAttendance(siswa, 'Hadir', 'Scan QR');
    setLastScanned({ siswa, msg: res.message });
    playBeep('success');

    try {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore
    }

    onAttendanceRecorded();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Scan QR Presensi Siswa
            </h3>
            <p className="text-xs text-slate-500">MTs Al Muhajirin Waihatu</p>
          </div>
        </div>

        {lastScanned && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold">{lastScanned.msg}</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                Notifikasi WhatsApp terkirim ke {lastScanned.siswa.teleponOrtu}
              </p>
            </div>
          </div>
        )}

        {/* Camera Simulated Target Box */}
        <div className="mt-4 relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-slate-950 p-4 border-2 border-dashed border-emerald-500/50">
          <div className="relative h-32 w-32 rounded-2xl border-2 border-emerald-400 bg-emerald-500/10 flex items-center justify-center">
            <QrCode className="h-16 w-16 text-emerald-400 animate-pulse" />
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Pilih Siswa untuk Simulasi Pemindaian Kamera:
          </p>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {siswaList.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSimulateScan(s)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 text-left hover:border-emerald-500 hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <img src={s.foto} alt={s.nama} className="h-7 w-7 rounded-lg object-cover" />
                <div className="overflow-hidden">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{s.nama}</p>
                  <p className="text-[10px] font-mono text-slate-400">NIS: {s.nis} • {s.kelas}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 text-right">
          <button
            onClick={onClose}
            className="rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white dark:bg-slate-800"
          >
            Selesai Scanning
          </button>
        </div>
      </div>
    </div>
  );
};
