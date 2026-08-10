'use client';

import React, { useState } from 'react';
import { Kelas, Guru, Siswa } from '../../types';
import { School, Users, Plus, Edit, Trash2, X, Printer, FileText, FileSpreadsheet } from 'lucide-react';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import * as XLSX from 'xlsx';

interface DataKelasViewProps {
  kelasList: Kelas[];
  guruList: Guru[];
  siswaList: Siswa[];
  onSaveKelas: (newList: Kelas[]) => void;
  onNavigateToKartuSiswa: (kelasNama: string) => void;
}

export const DataKelasView: React.FC<DataKelasViewProps> = ({
  kelasList,
  guruList,
  siswaList,
  onSaveKelas,
  onNavigateToKartuSiswa,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);

  const [namaKelas, setNamaKelas] = useState('');
  const [waliKelasId, setWaliKelasId] = useState(guruList[0]?.id || '');
  const [ruangan, setRuangan] = useState('Ruang 01');

  const handleOpenAddModal = () => {
    setEditingKelas(null);
    setNamaKelas('');
    setWaliKelasId(guruList[0]?.id || '');
    setRuangan('Ruang Kelas');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (k: Kelas) => {
    setEditingKelas(k);
    setNamaKelas(k.namaKelas);
    setWaliKelasId(k.waliKelasId);
    setRuangan(k.ruangan);
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKelas) return;

    const selectedGuru = guruList.find((g) => g.id === waliKelasId);
    const waliKelasNama = selectedGuru ? selectedGuru.nama : 'Belum Ditentukan';

    if (editingKelas) {
      const updated = kelasList.map((k) =>
        k.id === editingKelas.id
          ? { ...k, namaKelas, waliKelasId, waliKelasNama, ruangan }
          : k
      );
      onSaveKelas(updated);
    } else {
      const newK: Kelas = {
        id: `k-${Date.now()}`,
        namaKelas,
        waliKelasId,
        waliKelasNama,
        ruangan,
        tahunPelajaran: '2026/2027',
      };
      onSaveKelas([...kelasList, newK]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteKelas = (id: string, nama: string) => {
    if (confirm(`Hapus data kelas ${nama}?`)) {
      onSaveKelas(kelasList.filter((k) => k.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Master Data Kelas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Daftar Rombongan Belajar (Rombel) & Wali Kelas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const data = kelasList.map((k, idx) => ({
                No: idx + 1,
                'Nama Kelas': k.namaKelas,
                Ruangan: k.ruangan,
                'Wali Kelas': k.waliKelasNama,
                'Jumlah Siswa': siswaList.filter((s) => s.kelas === k.namaKelas).length,
                'Tahun Pelajaran': k.tahunPelajaran,
              }));
              const ws = XLSX.utils.json_to_sheet(data);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, 'Data Kelas');
              XLSX.writeFile(wb, 'Data_Kelas_MTs_Al_Muhajirin.xlsx');
            }}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export Excel"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => exportToWord('Data_Kelas_Rombel', 'Master Data Kelas & Rombongan Belajar', 'printable-kelas-area', 'MTs Al Muhajirin Waihatu')}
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

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kelas</span>
          </button>
        </div>
      </div>

      <div id="printable-kelas-area">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kelasList.map((k) => {
          const totalSiswaKelas = siswaList.filter((s) => s.kelas === k.namaKelas).length;

          return (
            <div
              key={k.id}
              className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold text-base shadow-sm dark:bg-emerald-950/80 dark:text-emerald-300">
                    {k.namaKelas}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Kelas {k.namaKelas}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{k.ruangan}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(k)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:bg-slate-800"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteKelas(k.id, k.namaKelas)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 space-y-1.5 dark:border-slate-800 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Wali Kelas:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{k.waliKelasNama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Jumlah Siswa:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{totalSiswaKelas} Siswa</span>
                </div>
              </div>

              <button
                onClick={() => onNavigateToKartuSiswa(k.namaKelas)}
                className="mt-4 w-full rounded-2xl bg-slate-50 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:bg-slate-800 dark:text-emerald-400"
              >
                Cetak Kartu QR Kelas {k.namaKelas} →
              </button>
            </div>
          );
        })}
      </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingKelas ? 'Edit Data Kelas' : 'Tambah Kelas Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nama Kelas (misal: VII A)</label>
                <input
                  type="text"
                  value={namaKelas}
                  onChange={(e) => setNamaKelas(e.target.value)}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Pilih Wali Kelas</label>
                <select
                  value={waliKelasId}
                  onChange={(e) => setWaliKelasId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                >
                  {guruList.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama} ({g.mapelUtama})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Ruangan</label>
                <input
                  type="text"
                  value={ruangan}
                  onChange={(e) => setRuangan(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-800 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
