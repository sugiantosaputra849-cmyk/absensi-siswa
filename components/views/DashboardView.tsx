'use client';

import React from 'react';
import { Siswa, AbsensiRecord, Kelas, AppSettings } from '../../types';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import * as XLSX from 'xlsx';
import {
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  QrCode,
  FileText,
  BarChart3,
  Settings as SettingsIcon,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  Printer,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

interface DashboardViewProps {
  siswaList: Siswa[];
  absensiList: AbsensiRecord[];
  kelasList: Kelas[];
  settings: AppSettings;
  onNavigate: (view: string) => void;
  onOpenScanModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  siswaList,
  absensiList,
  kelasList,
  settings,
  onNavigate,
  onOpenScanModal,
}) => {
  const today = new Date().toISOString().split('T')[0];

  // Today's attendance filter
  const todayRecords = absensiList.filter((r) => r.tanggal === today);

  const totalSiswaCount = siswaList.length;
  const hadirCount = todayRecords.filter((r) => r.status === 'Hadir').length;
  const sakitCount = todayRecords.filter((r) => r.status === 'Sakit').length;
  const izinCount = todayRecords.filter((r) => r.status === 'Izin').length;
  const alfaCount = todayRecords.filter((r) => r.status === 'Alfa').length;
  const belumAbsenCount = Math.max(0, totalSiswaCount - (hadirCount + sakitCount + izinCount + alfaCount));

  const hadirPercentage = totalSiswaCount > 0 ? Math.round((hadirCount / totalSiswaCount) * 100) : 0;

  // Chart data preparation - last 6 days
  const chartData = React.useMemo(() => {
    const dates: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    return dates.map((dateStr) => {
      const dayRecs = absensiList.filter((r) => r.tanggal === dateStr);
      const h = dayRecs.filter((r) => r.status === 'Hadir').length;
      const s = dayRecs.filter((r) => r.status === 'Sakit').length;
      const iz = dayRecs.filter((r) => r.status === 'Izin').length;
      const a = dayRecs.filter((r) => r.status === 'Alfa').length;

      // Format date label e.g., "Sen 10/08"
      const dateObj = new Date(dateStr);
      const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const dayLabel = `${days[dateObj.getDay()]} ${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

      return {
        tanggal: dayLabel,
        Hadir: h,
        Sakit: s,
        Izin: iz,
        Alfa: a,
      };
    });
  }, [absensiList]);

  // Class breakdown
  const classBreakdown = kelasList.map((k) => {
    const classSiswa = siswaList.filter((s) => s.kelas === k.namaKelas);
    const classRecords = todayRecords.filter((r) => r.kelas === k.namaKelas);
    const classHadir = classRecords.filter((r) => r.status === 'Hadir').length;
    const totalInClass = classSiswa.length;
    const pct = totalInClass > 0 ? Math.round((classHadir / totalInClass) * 100) : 0;

    return {
      namaKelas: k.namaKelas,
      total: totalInClass,
      hadir: classHadir,
      pct,
    };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 p-6 text-white shadow-xl md:p-8">
        <div className="absolute right-0 top-0 -mr-10 -mt-10 h-64 w-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Presensi Digital MTs Al Muhajirin Waihatu</span>
            </div>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white md:text-3xl">
              Dashboard Kehadiran Siswa
            </h2>
            <p className="mt-1 max-w-xl text-xs text-emerald-100/90 md:text-sm">
              Sistem absensi otomatis terintegrasi QR Code & WhatsApp Notification untuk wali murid MTs Al Muhajirin.
            </p>
          </div>

          <button
            onClick={onOpenScanModal}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-lg shadow-black/10 transition-all hover:bg-emerald-50 active:scale-95 shrink-0"
          >
            <QrCode className="h-5 w-5 text-emerald-600" />
            <span>Mulai Scan QR Siswa</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid matching user design */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {/* Total Siswa */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Siswa</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-slate-100">{totalSiswaCount}</p>
          <span className="text-[11px] font-medium text-slate-400">Terdaftar di Sistem</span>
        </div>

        {/* Hadir Hari Ini */}
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Hadir Hari Ini</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/30">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">{hadirCount}</p>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            <span>{hadirPercentage}% Tingkat Kehadiran</span>
          </div>
        </div>

        {/* Sakit */}
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">Sakit</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700 dark:text-amber-300">{sakitCount}</p>
          <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">Surat Izin Dokter</span>
        </div>

        {/* Izin */}
        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/50 p-4 shadow-sm dark:border-sky-900/50 dark:bg-sky-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-800 dark:text-sky-300">Izin</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sky-700 dark:text-sky-300">{izinCount}</p>
          <span className="text-[11px] font-medium text-sky-600 dark:text-sky-400">Pemberitahuan Ortu</span>
        </div>

        {/* Alfa */}
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 shadow-sm dark:border-rose-900/50 dark:bg-rose-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-800 dark:text-rose-300">Alfa</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
              <XCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-700 dark:text-rose-300">{alfaCount}</p>
          <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">Tanpa Keterangan</span>
        </div>
      </div>

      {/* Main Content Grid: Attendance Chart & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recharts Attendance Chart */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Grafik Kehadiran Siswa
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Statistik presensi harian MTs Al Muhajirin
              </p>
            </div>
            <button
              onClick={() => onNavigate('laporan')}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
            >
              <span>Lihat Detail Laporan</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="tanggal" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#1E293B',
                    borderRadius: '16px',
                    color: '#FFF',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Bar dataKey="Hadir" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Sakit" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Izin" fill="#0284C7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Alfa" fill="#E11D48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Shortcuts Matching User Design */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Menu Pintas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Akses cepat modul utama</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={onOpenScanModal}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-800 transition-all hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <QrCode className="h-6 w-6 text-emerald-600" />
                <span className="text-xs font-bold">Scan QR Siswa</span>
              </button>

              <button
                onClick={() => onNavigate('siswa')}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-800 transition-all hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
              >
                <Users className="h-6 w-6 text-blue-600" />
                <span className="text-xs font-bold">Data Siswa</span>
              </button>

              <button
                onClick={() => onNavigate('laporan')}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-800 transition-all hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
              >
                <BarChart3 className="h-6 w-6 text-purple-600" />
                <span className="text-xs font-bold">Laporan</span>
              </button>

              <button
                onClick={() => onNavigate('pengaturan')}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-800 transition-all hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
              >
                <SettingsIcon className="h-6 w-6 text-slate-600" />
                <span className="text-xs font-bold">Pengaturan</span>
              </button>
            </div>
          </div>

          {/* Class Attendance Summary Progress */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Prosentase Kehadiran per Kelas
            </h4>
            <div className="mt-3 space-y-2.5">
              {classBreakdown.map((cb) => (
                <div key={cb.namaKelas} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>Kelas {cb.namaKelas}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {cb.hadir} / {cb.total} ({cb.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                      style={{ width: `${cb.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Recent Scans Log Table */}
      <div id="printable-dashboard-area" className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Log Absensi Terakhir Hari Ini
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Catatan masuk siswa secara real-time ({todayRecords.length} Record)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                const data = todayRecords.map((r, idx) => ({
                  No: idx + 1,
                  Jam: r.jam,
                  NIS: r.nis,
                  Nama: r.nama,
                  Kelas: r.kelas,
                  Status: r.status,
                  Metode: r.metode,
                  'WA Terkirim': r.waSent ? 'Ya' : 'Tidak',
                }));
                const ws = XLSX.utils.json_to_sheet(data);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Presensi Hari Ini');
                XLSX.writeFile(wb, `Presensi_Hari_Ini_${today}.xlsx`);
              }}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              title="Export Excel"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <span>Excel</span>
            </button>

            <button
              onClick={() =>
                exportToWord(
                  `Presensi_Hari_Ini_${today}`,
                  `Log Ringkasan Presensi Hari Ini (${today})`,
                  'printable-dashboard-area',
                  settings.namaMadrasah
                )
              }
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              title="Export Word (.doc)"
            >
              <FileText className="h-4 w-4 text-blue-600" />
              <span>Word (.doc)</span>
            </button>

            <button
              onClick={triggerPrint}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              title="Cetak / Simpan PDF"
            >
              <Printer className="h-4 w-4 text-slate-700 dark:text-slate-200" />
              <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
                <th className="py-2.5 px-3">Jam</th>
                <th className="py-2.5 px-3">NIS</th>
                <th className="py-2.5 px-3">Nama Siswa</th>
                <th className="py-2.5 px-3">Kelas</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Metode</th>
                <th className="py-2.5 px-3">Notifikasi WA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {todayRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Belum ada data absensi tercatat hari ini. Silakan mulai Scan QR Siswa.
                  </td>
                </tr>
              ) : (
                todayRecords.slice(0, 8).map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">{r.jam}</td>
                    <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400">{r.nis}</td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">{r.nama}</td>
                    <td className="py-3 px-3">
                      <span className="rounded-lg bg-slate-100 px-2 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {r.kelas}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          r.status === 'Hadir'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : r.status === 'Sakit'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                            : r.status === 'Izin'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{r.metode}</td>
                    <td className="py-3 px-3">
                      {r.waSent ? (
                        <span className="text-emerald-600 font-semibold dark:text-emerald-400">✓ Terkirim</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
