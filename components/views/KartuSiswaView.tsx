'use client';

import React, { useState, useEffect } from 'react';
import { Siswa, AppSettings } from '../../types';
import { Printer, QrCode, Search, Filter, Download, Check, Sparkles, FileText } from 'lucide-react';
import QRCode from 'qrcode';
import { exportToWord } from '../../lib/exportUtils';

interface KartuSiswaViewProps {
  siswaList: Siswa[];
  settings: AppSettings;
  selectedKelasFilter: string;
}

export const KartuSiswaView: React.FC<KartuSiswaViewProps> = ({
  siswaList,
  settings,
  selectedKelasFilter,
}) => {
  const [filterKelas, setFilterKelas] = useState(selectedKelasFilter || 'Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [qrCodeDataUrls, setQrCodeDataUrls] = useState<{ [siswaId: string]: string }>({});

  const filteredSiswa = siswaList.filter((s) => {
    const matchKelas = filterKelas === 'Semua' || s.kelas === filterKelas;
    const matchSearch =
      s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nis.includes(searchQuery) ||
      s.nisn.includes(searchQuery);
    return matchKelas && matchSearch;
  });

  // Generate QR Code data URLs for each student dynamically
  useEffect(() => {
    const generateQRs = async () => {
      const urls: { [id: string]: string } = {};
      for (const s of siswaList) {
        try {
          const url = await QRCode.toDataURL(s.nis, {
            width: 200,
            margin: 1,
            color: {
              dark: '#064E3B',
              light: '#FFFFFF',
            },
          });
          urls[s.id] = url;
        } catch (err) {
          console.error('Error generating QR code for', s.nama, err);
        }
      }
      setQrCodeDataUrls(urls);
    };

    generateQRs();
  }, [siswaList]);

  const handlePrint = () => {
    window.print();
  };

  const kelases = Array.from(new Set(siswaList.map((s) => s.kelas))).sort();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header controls (Hidden during print) */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            Cetak Kartu QR Siswa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kartu Pelajar Resmi MTs Al Muhajirin Waihatu dengan QR Code & Barcode untuk Absensi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportToWord(`Kartu_Siswa_${filterKelas}`, `Daftar Kartu Siswa Kelas ${filterKelas}`, 'printable-area', settings.namaMadrasah)}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            <span>Simpan Word (.doc)</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/25 transition-all hover:scale-105 active:scale-95"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak / Simpan PDF ({filteredSiswa.length})</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar (Hidden during print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Kelas:</span>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="Semua">Semua Kelas</option>
            {kelases.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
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
            placeholder="Cari nama atau NIS..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Printable Area containing student cards */}
      <div id="printable-area">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSiswa.map((s) => {
            const qrUrl = qrCodeDataUrls[s.id];

            return (
              <div
                key={s.id}
                className="relative overflow-hidden rounded-3xl border border-emerald-800/30 bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white p-5 shadow-xl transition-all hover:scale-[1.01]"
                style={{ breakInside: 'avoid' }}
              >
                {/* Background Pattern */}
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />

                {/* Card Header Header Madrasah */}
                <div className="flex items-center gap-3 border-b border-emerald-700/50 pb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-900 font-serif font-black text-sm shadow-md">
                    MTs
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold tracking-wider text-emerald-200 uppercase">
                      KARTU TANDA SISWA
                    </h3>
                    <p className="text-[11px] font-bold text-white">{settings.namaMadrasah}</p>
                    <p className="text-[9px] text-emerald-300">TP. {settings.tahunPelajaranAktif}</p>
                  </div>
                </div>

                {/* Card Main Body */}
                <div className="mt-4 flex items-start gap-4">
                  {/* Photo */}
                  <img
                    src={s.foto}
                    alt={s.nama}
                    className="h-24 w-20 rounded-xl object-cover ring-2 ring-emerald-400/50 shadow-md shrink-0"
                  />

                  {/* Student Details */}
                  <div className="space-y-1 text-xs">
                    <div>
                      <span className="text-[9px] text-emerald-300 uppercase tracking-wider block">NAMA LENGKAP</span>
                      <span className="font-black text-sm text-white line-clamp-1">{s.nama}</span>
                    </div>

                    <div className="flex gap-4">
                      <div>
                        <span className="text-[9px] text-emerald-300 uppercase block">NIS / NISN</span>
                        <span className="font-mono font-bold text-amber-300">{s.nis} / {s.nisn}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-emerald-300 uppercase block">KELAS</span>
                        <span className="font-bold text-emerald-200">{s.kelas}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[9px] text-emerald-300 uppercase block">ALAMAT</span>
                      <span className="text-[10px] text-slate-300 line-clamp-1">{s.alamat}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer: QR Code & Simulated Barcode */}
                <div className="mt-4 flex items-center justify-between border-t border-emerald-700/50 pt-3">
                  <div className="flex flex-col">
                    {/* Simulated Barcode */}
                    <div className="flex h-6 items-center gap-[2px] bg-white px-2 py-0.5 rounded">
                      <div className="h-full w-1 bg-black" />
                      <div className="h-full w-[2px] bg-black" />
                      <div className="h-full w-1 bg-black" />
                      <div className="h-full w-[3px] bg-black" />
                      <div className="h-full w-1 bg-black" />
                      <div className="h-full w-[2px] bg-black" />
                      <div className="h-full w-[4px] bg-black" />
                      <div className="h-full w-1 bg-black" />
                    </div>
                    <span className="text-[8px] font-mono text-emerald-300 mt-0.5 tracking-widest text-center">
                      *{s.nis}*
                    </span>
                  </div>

                  {/* QR Code Container */}
                  {qrUrl && (
                    <div className="rounded-xl bg-white p-1 shadow-md">
                      <img src={qrUrl} alt={`QR ${s.nama}`} className="h-12 w-12" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
