'use client';

import React, { useState } from 'react';
import { JadwalItem, Kelas, Mapel, Guru } from '../../types';
import { Calendar, Clock, CheckCircle2, AlertCircle, Plus, Filter, Printer, FileText, FileSpreadsheet } from 'lucide-react';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import * as XLSX from 'xlsx';

interface JadwalPelajaranViewProps {
  jadwalList: JadwalItem[];
  kelasList: Kelas[];
  mapelList: Mapel[];
  guruList: Guru[];
  onSaveJadwal: (list: JadwalItem[]) => void;
}

export const JadwalPelajaranView: React.FC<JadwalPelajaranViewProps> = ({
  jadwalList,
  kelasList,
  mapelList,
  guruList,
  onSaveJadwal,
}) => {
  const [selectedKelas, setSelectedKelas] = useState(kelasList[0]?.namaKelas || 'VII A');

  const days: ('Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu')[] = [
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
  ];

  const filteredJadwal = jadwalList.filter((j) => j.kelas === selectedKelas);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Jadwal Pelajaran
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Matriks Jadwal Pelajaran Terstruktur & Otomatis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const data = filteredJadwal.map((j, idx) => ({
                No: idx + 1,
                Hari: j.hari,
                'Jam Ke': j.jamKe,
                Waktu: j.waktu,
                Kelas: j.kelas,
                'Mata Pelajaran': j.mapelNama,
                Guru: j.guruNama,
              }));
              const ws = XLSX.utils.json_to_sheet(data);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, `Jadwal Kelas ${selectedKelas}`);
              XLSX.writeFile(wb, `Jadwal_Pelajaran_Kelas_${selectedKelas}.xlsx`);
            }}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export Excel"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() =>
              exportToWord(
                `Jadwal_Pelajaran_Kelas_${selectedKelas}`,
                `Jadwal Pelajaran Kelas ${selectedKelas}`,
                'printable-jadwal-area',
                'MTs Al Muhajirin Waihatu'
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

          <div className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Bebas Bentrok</span>
          </div>
        </div>
      </div>

      {/* Class Selector */}
      <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-bold text-slate-400 px-2">Pilih Kelas:</span>
        {kelasList.map((k) => (
          <button
            key={k.id}
            onClick={() => setSelectedKelas(k.namaKelas)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              selectedKelas === k.namaKelas
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Kelas {k.namaKelas}
          </button>
        ))}
      </div>

      {/* Timetable Days Grid */}
      <div id="printable-jadwal-area" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => {
          const dayItems = filteredJadwal.filter((j) => j.hari === day);

          return (
            <div
              key={day}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{day}</h3>
                </div>
                <span className="text-[11px] font-bold text-slate-400">{dayItems.length} Mapel</span>
              </div>

              <div className="space-y-2.5">
                {dayItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400 italic">Belum ada jadwal diisi</p>
                ) : (
                  dayItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3 text-emerald-600" />
                          {item.waktu}
                        </span>
                        <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          Jam ke-{item.jamKe}
                        </span>
                      </div>

                      <h4 className="mt-1 text-xs font-black text-slate-900 dark:text-slate-100">
                        {item.mapelNama}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {item.guruNama}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
