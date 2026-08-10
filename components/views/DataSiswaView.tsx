'use client';

import React, { useState } from 'react';
import { Siswa, Kelas } from '../../types';
import { exportSiswaToExcel } from '../../lib/storage';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import {
  UserPlus,
  Search,
  Filter,
  Download,
  Upload,
  QrCode,
  Edit,
  Trash2,
  X,
  Check,
  FileSpreadsheet,
  Printer,
  FileText,
} from 'lucide-react';
import QRCode from 'qrcode';

interface DataSiswaViewProps {
  siswaList: Siswa[];
  kelasList: Kelas[];
  onSaveSiswa: (newList: Siswa[]) => void;
}

export const DataSiswaView: React.FC<DataSiswaViewProps> = ({
  siswaList,
  kelasList,
  onSaveSiswa,
}) => {
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSiswa, setEditingSiswa] = useState<Siswa | null>(null);

  // Form states
  const [nis, setNis] = useState('');
  const [nisn, setNisn] = useState('');
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState(kelasList[0]?.namaKelas || 'VII A');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [teleponOrtu, setTeleponOrtu] = useState('');
  const [namaOrtu, setNamaOrtu] = useState('');
  const [alamat, setAlamat] = useState('');
  const [foto, setFoto] = useState('');

  // Selected QR Preview
  const [selectedQrSiswa, setSelectedQrSiswa] = useState<{ siswa: Siswa; qrUrl: string } | null>(null);

  const filteredSiswa = siswaList.filter((s) => {
    const matchKelas = filterKelas === 'Semua' || s.kelas === filterKelas;
    const matchSearch =
      s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nis.includes(searchQuery) ||
      s.nisn.includes(searchQuery);
    return matchKelas && matchSearch;
  });

  const handleOpenAddModal = () => {
    setEditingSiswa(null);
    setNis(String(siswaList.length + 1).padStart(3, '0'));
    setNisn(`0089123${String(siswaList.length + 1).padStart(3, '0')}`);
    setNama('');
    setKelas(kelasList[0]?.namaKelas || 'VII A');
    setJenisKelamin('L');
    setTeleponOrtu('081398765400');
    setNamaOrtu('Bpk. ');
    setAlamat('Desa Waihatu, Kairatu Barat');
    setFoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (s: Siswa) => {
    setEditingSiswa(s);
    setNis(s.nis);
    setNisn(s.nisn);
    setNama(s.nama);
    setKelas(s.kelas);
    setJenisKelamin(s.jenisKelamin);
    setTeleponOrtu(s.teleponOrtu);
    setNamaOrtu(s.namaOrtu);
    setAlamat(s.alamat);
    setFoto(s.foto);
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !nis) return;

    if (editingSiswa) {
      const updated = siswaList.map((s) =>
        s.id === editingSiswa.id
          ? {
              ...s,
              nis,
              nisn,
              nama,
              kelas,
              jenisKelamin,
              teleponOrtu,
              namaOrtu,
              alamat,
              foto: foto || s.foto,
            }
          : s
      );
      onSaveSiswa(updated);
    } else {
      const newStudent: Siswa = {
        id: `s-${Date.now()}`,
        nis,
        nisn,
        nama,
        kelas,
        jenisKelamin,
        teleponOrtu,
        namaOrtu,
        alamat,
        foto: foto || 'https://picsum.photos/seed/student-avatar/200/200',
      };
      onSaveSiswa([newStudent, ...siswaList]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteSiswa = (id: string, namaSiswa: string) => {
    if (confirm(`Yakin ingin menghapus data siswa ${namaSiswa}?`)) {
      onSaveSiswa(siswaList.filter((s) => s.id !== id));
    }
  };

  const handleShowQr = async (s: Siswa) => {
    try {
      const url = await QRCode.toDataURL(s.nis, { width: 300, margin: 1 });
      setSelectedQrSiswa({ siswa: s, qrUrl: url });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Master Data Siswa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Total {siswaList.length} Siswa Terdaftar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportSiswaToExcel(filteredSiswa)}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export ke Microsoft Excel"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => exportToWord('Data_Siswa_MTs_Al_Muhajirin', 'Master Data Siswa', 'printable-siswa-area', 'MTs Al Muhajirin Waihatu')}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Export ke Microsoft Word"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            <span>Word (.doc)</span>
          </button>

          <button
            onClick={triggerPrint}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            title="Cetak atau Simpan sebagai PDF"
          >
            <Printer className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            <span>Cetak / PDF</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-500"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tambah Siswa Baru</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Filter Kelas:</span>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="Semua">Semua Kelas</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.namaKelas}>
                Kelas {k.namaKelas}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, NIS, atau NISN..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Student Table */}
      <div id="printable-siswa-area" className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 dark:bg-slate-800/50 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Foto</th>
                <th className="py-3 px-4">NIS / NISN</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4">L/P</th>
                <th className="py-3 px-4">Orang Tua / Wali</th>
                <th className="py-3 px-4">No. HP Ortu</th>
                <th className="py-3 px-4 text-center">QR Code</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredSiswa.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredSiswa.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <img src={s.foto} alt={s.nama} className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200" />
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                      {s.nis} <span className="text-[10px] text-slate-400 font-normal">/ {s.nisn}</span>
                    </td>
                    <td className="py-3 px-4 font-extrabold text-slate-900 dark:text-slate-100">{s.nama}</td>
                    <td className="py-3 px-4">
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                        {s.kelas}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold">{s.jenisKelamin}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{s.namaOrtu}</td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">{s.teleponOrtu}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleShowQr(s)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-slate-800 dark:text-emerald-400"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        <span>Lihat QR</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEditModal(s)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSiswa(s.id, s.nama)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingSiswa ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">NIS</label>
                  <input
                    type="text"
                    value={nis}
                    onChange={(e) => setNis(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">NISN</label>
                  <input
                    type="text"
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nama Lengkap Siswa</label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Kelas</label>
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.namaKelas}>
                        Kelas {k.namaKelas}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Jenis Kelamin</label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) => setJenisKelamin(e.target.value as 'L' | 'P')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="L">Laki-Laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nama Orang Tua / Wali</label>
                  <input
                    type="text"
                    value={namaOrtu}
                    onChange={(e) => setNamaOrtu(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">No. HP WA Ortu</label>
                  <input
                    type="text"
                    value={teleponOrtu}
                    onChange={(e) => setTeleponOrtu(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Alamat Rumah</label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">URL Foto Siswa</label>
                <input
                  type="text"
                  value={foto}
                  onChange={(e) => setFoto(e.target.value)}
                  placeholder="https://..."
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

      {/* QR Code Modal Preview */}
      {selectedQrSiswa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              QR Code Siswa
            </h3>
            <p className="text-xs text-slate-500">{selectedQrSiswa.siswa.nama} ({selectedQrSiswa.siswa.kelas})</p>

            <div className="my-4 mx-auto w-48 rounded-2xl border-2 border-emerald-500 bg-white p-3 shadow-md">
              <img src={selectedQrSiswa.qrUrl} alt="QR Code" className="mx-auto h-40 w-40" />
            </div>

            <p className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
              NIS: {selectedQrSiswa.siswa.nis}
            </p>

            <button
              onClick={() => setSelectedQrSiswa(null)}
              className="mt-4 w-full rounded-2xl bg-slate-900 py-2.5 text-xs font-bold text-white dark:bg-slate-800"
            >
              Tutup Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
