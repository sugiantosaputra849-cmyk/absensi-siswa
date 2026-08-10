'use client';

import React, { useState } from 'react';
import { AbsensiRecord, Siswa, Kelas, AppSettings } from '../../types';
import { exportAbsensiToExcel } from '../../lib/storage';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  Calendar,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  FileText,
} from 'lucide-react';

interface LaporanViewProps {
  absensiList: AbsensiRecord[];
  siswaList: Siswa[];
  kelasList: Kelas[];
  settings: AppSettings;
}

export const LaporanView: React.FC<LaporanViewProps> = ({
  absensiList,
  siswaList,
  kelasList,
  settings,
}) => {
  const [modeFilter, setModeFilter] = useState<'Harian' | 'Bulanan' | 'Semester' | 'Tahunan'>('Harian');
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-08-10');

  const filteredAbsensi = absensiList.filter((r) => {
    const matchKelas = filterKelas === 'Semua' || r.kelas === filterKelas;
    const matchSearch = r.nama.toLowerCase().includes(searchQuery.toLowerCase()) || r.nis.includes(searchQuery);
    const matchDate = modeFilter === 'Harian' ? r.tanggal === selectedDate : true;
    return matchKelas && matchSearch && matchDate;
  });

  const totalFiltered = filteredAbsensi.length;
  const hadirCount = filteredAbsensi.filter((r) => r.status === 'Hadir').length;
  const sakitCount = filteredAbsensi.filter((r) => r.status === 'Sakit').length;
  const izinCount = filteredAbsensi.filter((r) => r.status === 'Izin').length;
  const alfaCount = filteredAbsensi.filter((r) => r.status === 'Alfa').length;

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Laporan & Rekap Kehadiran
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Rekap Presensi Siswa PDF & Excel
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportAbsensiToExcel(filteredAbsensi)}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export Excel"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() =>
              exportToWord(
                `Laporan_Absensi_${modeFilter}_${selectedDate}`,
                `Laporan Presensi Kehadiran Siswa (${modeFilter})`,
                'printable-area',
                settings.namaMadrasah
              )
            }
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export Word (.doc)"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            <span>Word (.doc)</span>
          </button>

          <button
            onClick={handlePrintReport}
            className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak / PDF Laporan</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar (Hidden on Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          {(['Harian', 'Bulanan', 'Semester', 'Tahunan'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setModeFilter(m)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                modeFilter === m
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Rekap {m}
            </button>
          ))}

          {modeFilter === 'Harian' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
            />
          )}

          <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-400">Kelas:</span>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Semua">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.namaKelas}>
                  Kelas {k.namaKelas}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau NIS..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Printable Area */}
      <div id="printable-area" className="space-y-6">
        {/* Printable Header */}
        <div className="hidden print:block text-center border-b-2 border-emerald-800 pb-4 mb-6">
          <h1 className="text-xl font-black text-slate-900">{settings.namaMadrasah.toUpperCase()}</h1>
          <p className="text-xs font-bold text-slate-700">LAPORAN REKAPITULASI PRESENSI KEHADIRAN SISWA</p>
          <p className="text-xs text-slate-500">
            Tahun Pelajaran {settings.tahunPelajaranAktif} • Semester {settings.semesterAktif} • Periode: {modeFilter} ({selectedDate})
          </p>
          <p className="text-[10px] text-slate-400 mt-1">{settings.alamat}</p>
        </div>

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-4 gap-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
            <span className="text-[10px] font-bold uppercase">Hadir</span>
            <p className="text-xl font-black">{hadirCount}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
            <span className="text-[10px] font-bold uppercase">Sakit</span>
            <p className="text-xl font-black">{sakitCount}</p>
          </div>
          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3 text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300">
            <span className="text-[10px] font-bold uppercase">Izin</span>
            <p className="text-xl font-black">{izinCount}</p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <span className="text-[10px] font-bold uppercase">Alfa</span>
            <p className="text-xl font-black">{alfaCount}</p>
          </div>
        </div>

        {/* Report Table */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 dark:bg-slate-800/50 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Jam</th>
                <th className="py-3 px-4">NIS</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Metode</th>
                <th className="py-3 px-4">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredAbsensi.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Tidak ada catatan absensi untuk kriteria yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredAbsensi.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700 dark:text-slate-300">{r.tanggal}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400">{r.jam}</td>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">{r.nis}</td>
                    <td className="py-2.5 px-4 font-extrabold text-slate-900 dark:text-slate-100">{r.nama}</td>
                    <td className="py-2.5 px-4 font-bold">{r.kelas}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          r.status === 'Hadir'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : r.status === 'Sakit'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : r.status === 'Izin'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">{r.metode}</td>
                    <td className="py-2.5 px-4 text-slate-500 italic">{r.keterangan || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Printable Signature Footer */}
        <div className="hidden print:flex justify-between items-end pt-12 text-xs">
          <div>
            <p>Mengetahui,</p>
            <p className="font-bold">Kepala MTs Al Muhajirin Waihatu</p>
            <div className="h-16" />
            <p className="font-bold underline">{settings.kepalaMadrasah}</p>
            <p className="text-[10px]">NIP. {settings.nipKepala}</p>
          </div>

          <div className="text-right">
            <p>Waihatu, {selectedDate}</p>
            <p className="font-bold">Operator Presensi</p>
            <div className="h-16" />
            <p className="font-bold underline">Ahmad Faisal, S.Kom</p>
          </div>
        </div>
      </div>
    </div>
  );
};
