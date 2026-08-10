'use client';

import React, { useState } from 'react';
import { WALog, AppSettings, Siswa } from '../../types';
import { MessageSquare, Send, CheckCircle2, Clock, Phone, Sparkles, Printer, FileText, FileSpreadsheet } from 'lucide-react';
import { exportToWord, triggerPrint } from '../../lib/exportUtils';
import * as XLSX from 'xlsx';

interface WhatsAppViewProps {
  waLogs: WALog[];
  settings: AppSettings;
  siswaList: Siswa[];
  onSaveSettings: (settings: AppSettings) => void;
  onSendTestNotification: (siswa: Siswa) => void;
}

export const WhatsAppView: React.FC<WhatsAppViewProps> = ({
  waLogs,
  settings,
  siswaList,
  onSaveSettings,
  onSendTestNotification,
}) => {
  const [selectedSiswaId, setSelectedSiswaId] = useState(siswaList[0]?.id || '');
  const [templateHadir, setTemplateHadir] = useState(settings.waTemplateHadir);
  const [templateSakit, setTemplateSakit] = useState(settings.waTemplateSakit);
  const [templateIzin, setTemplateIzin] = useState(settings.waTemplateIzin);
  const [templateAlfa, setTemplateAlfa] = useState(settings.waTemplateAlfa);
  const [waActive, setWaActive] = useState(settings.waGatewayActive);

  const handleSaveTemplates = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...settings,
      waGatewayActive: waActive,
      waTemplateHadir: templateHadir,
      waTemplateSakit: templateSakit,
      waTemplateIzin: templateIzin,
      waTemplateAlfa: templateAlfa,
    });
    alert('Pengaturan template WhatsApp berhasil disimpan!');
  };

  const handleTestSend = () => {
    const found = siswaList.find((s) => s.id === selectedSiswaId);
    if (found) {
      onSendTestNotification(found);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 md:text-2xl">
            WhatsApp Gateway & Log Notifikasi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MTs Al Muhajirin Waihatu • Pengiriman Pesan Otomatis ke Orang Tua / Wali Murid
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const data = waLogs.map((log, idx) => ({
                No: idx + 1,
                Waktu: log.waktu,
                Siswa: log.namaSiswa,
                'No. Ortu': log.teleponOrtu,
                Pesan: log.pesan,
                Status: log.status,
              }));
              const ws = XLSX.utils.json_to_sheet(data);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, 'Log WA');
              XLSX.writeFile(wb, 'Log_WhatsApp_Presensi.xlsx');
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
                'Log_WhatsApp_Notifikasi',
                'Log Riwayat Notifikasi WhatsApp Presensi',
                'printable-walog-area',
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

          <button
            onClick={() => {
              setWaActive(!waActive);
              onSaveSettings({ ...settings, waGatewayActive: !waActive });
            }}
            className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all ${
              waActive
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Gateway: {waActive ? 'AKTIF ✓' : 'NON-AKTIF ✗'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Templates Editor */}
        <div className="lg:col-span-7 space-y-4">
          <form
            onSubmit={handleSaveTemplates}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 pb-3 dark:border-slate-800">
              Pengaturan Format Pesan Otomatis
            </h3>

            <div>
              <label className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                Pesan Notifikasi Presensi HADIR
              </label>
              <textarea
                value={templateHadir}
                onChange={(e) => setTemplateHadir(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Pesan Notifikasi Presensi SAKIT
              </label>
              <textarea
                value={templateSakit}
                onChange={(e) => setTemplateSakit(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                Pesan Notifikasi Presensi IZIN
              </label>
              <textarea
                value={templateIzin}
                onChange={(e) => setTemplateIzin(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 font-mono"
              />
            </div>

            <div className="pt-2 flex justify-between items-center">
              <span className="text-[10px] text-slate-400">
                Variabel: [Nama], [Kelas], [Jam], [Tanggal], [OrangTua]
              </span>
              <button
                type="submit"
                className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
              >
                Simpan Format Pesan
              </button>
            </div>
          </form>

          {/* Test Send Simulator */}
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              ⚡ Uji Coba Simulasi Kirim WA
            </h4>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <select
                value={selectedSiswaId}
                onChange={(e) => setSelectedSiswaId(e.target.value)}
                className="flex-1 rounded-xl border border-emerald-200 bg-white p-2.5 text-xs font-semibold text-slate-800 dark:border-emerald-900 dark:bg-slate-800 dark:text-slate-100"
              >
                {siswaList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama} ({s.kelas}) - Ortu: {s.teleponOrtu}
                  </option>
                ))}
              </select>
              <button
                onClick={handleTestSend}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Send className="h-4 w-4" />
                <span>Kirim Uji Coba</span>
              </button>
            </div>
          </div>
        </div>

        {/* WhatsApp Activity Logs */}
        <div id="printable-walog-area" className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 pb-3 dark:border-slate-800">
              Log Riwayat Pengiriman WA ({waLogs.length})
            </h3>

            <div className="mt-4 space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {waLogs.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">Belum ada riwayat pengiriman WA</p>
              ) : (
                waLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs space-y-1.5 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-slate-900 dark:text-slate-100 font-extrabold">{log.namaSiswa}</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                        ✓ {log.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Phone className="h-3 w-3 text-emerald-600" />
                      <span className="font-mono">{log.teleponOrtu}</span>
                      <span>• {log.waktu}</span>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono bg-white p-2 rounded-xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                      "{log.pesan}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
