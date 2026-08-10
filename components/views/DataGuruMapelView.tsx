'use client';

import React, { useState } from 'react';
import { Guru, Mapel } from '../../types';
import { GraduationCap, BookOpen, Plus, Edit, Trash2, Phone, Mail, Printer, FileText, FileSpreadsheet } from 'lucide-react';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import * as XLSX from 'xlsx';

interface DataGuruMapelViewProps {
  guruList: Guru[];
  mapelList: Mapel[];
  onSaveGuru: (list: Guru[]) => void;
  onSaveMapel: (list: Mapel[]) => void;
}

export const DataGuruMapelView: React.FC<DataGuruMapelViewProps> = ({
  guruList,
  mapelList,
  onSaveGuru,
  onSaveMapel,
}) => {
  const [activeTab, setActiveTab] = useState<'guru' | 'mapel'>('guru');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Data Guru & Mata Pelajaran
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Pengajar & Kurikulum
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (activeTab === 'guru') {
                const data = guruList.map((g, idx) => ({
                  No: idx + 1,
                  NIP: g.nip,
                  Nama: g.nama,
                  'Mapel Utama': g.mapelUtama,
                  Jabatan: g.jabatan,
                  Telepon: g.telepon,
                  Email: g.email,
                }));
                const ws = XLSX.utils.json_to_sheet(data);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Data Guru');
                XLSX.writeFile(wb, 'Data_Guru_MTs_Al_Muhajirin.xlsx');
              } else {
                const data = mapelList.map((m, idx) => ({
                  No: idx + 1,
                  Kode: m.kode,
                  'Nama Mapel': m.namaMapel,
                  Kategori: m.kategori,
                }));
                const ws = XLSX.utils.json_to_sheet(data);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Data Mapel');
                XLSX.writeFile(wb, 'Data_Mata_Pelajaran_MTs_Al_Muhajirin.xlsx');
              }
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
                activeTab === 'guru' ? 'Data_Guru' : 'Data_Mata_Pelajaran',
                activeTab === 'guru' ? 'Data Guru MTs Al Muhajirin' : 'Data Mata Pelajaran MTs Al Muhajirin',
                'printable-gurumapel-area',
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
            title="Cetak atau Simpan PDF"
          >
            <Printer className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            <span>Cetak / PDF</span>
          </button>

          <div className="flex gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setActiveTab('guru')}
              className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                activeTab === 'guru'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Guru ({guruList.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('mapel')}
              className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                activeTab === 'mapel'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Mapel ({mapelList.length})</span>
            </button>
          </div>
        </div>
      </div>

      <div id="printable-gurumapel-area">

      {activeTab === 'guru' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guruList.map((g) => (
            <div
              key={g.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-lg shadow-md">
                  {g.nama.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{g.nama}</h3>
                  <p className="text-[11px] font-mono text-slate-400">NIP: {g.nip}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50/60 p-3 text-xs dark:bg-emerald-950/30">
                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                  MAPEL UTAMA / JABATAN
                </span>
                <p className="mt-0.5 font-extrabold text-emerald-900 dark:text-emerald-200">{g.mapelUtama}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{g.jabatan}</p>
              </div>

              <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400 pt-1">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{g.telepon}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{g.email}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 dark:bg-slate-800/50 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Kode Mapel</th>
                <th className="py-3 px-4">Nama Mata Pelajaran</th>
                <th className="py-3 px-4">Kategori Kurikulum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {mapelList.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">{m.kode}</td>
                  <td className="py-3 px-4 font-extrabold text-slate-900 dark:text-slate-100">{m.namaMapel}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        m.kategori === 'Agama'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : m.kategori === 'Umum'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                      }`}
                    >
                      {m.kategori}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </div>
  );
};
