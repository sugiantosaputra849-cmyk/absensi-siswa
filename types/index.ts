export type Role = 'Administrator' | 'Guru' | 'Wali Kelas' | 'Kepala Madrasah' | 'Operator';

export type AttendanceStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alfa';

export interface Siswa {
  id: string;
  nis: string;
  nisn: string;
  nama: string;
  kelas: string;
  jenisKelamin: 'L' | 'P';
  foto: string;
  teleponOrtu: string;
  namaOrtu: string;
  alamat: string;
  qrCodeUrl?: string;
}

export interface Kelas {
  id: string;
  namaKelas: string;
  waliKelasId: string;
  waliKelasNama: string;
  ruangan: string;
  tahunPelajaran: string;
}

export interface Guru {
  id: string;
  nip: string;
  nama: string;
  mapelUtama: string;
  telepon: string;
  email: string;
  jabatan: string;
}

export interface Mapel {
  id: string;
  kode: string;
  namaMapel: string;
  kategori: 'Agama' | 'Umum' | 'Muatan Lokal';
}

export interface AbsensiRecord {
  id: string;
  siswaId: string;
  nis: string;
  nama: string;
  kelas: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:mm
  status: AttendanceStatus;
  metode: 'Scan QR' | 'Scan Barcode' | 'Manual' | 'NFC' | 'Fingerprint';
  keterangan?: string;
  waSent: boolean;
  waTimestamp?: string;
}

export interface JadwalItem {
  id: string;
  kelas: string;
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  jamKe: number;
  waktu: string;
  mapelId: string;
  mapelNama: string;
  guruId: string;
  guruNama: string;
}

export interface UserAccount {
  id: string;
  username: string;
  nama: string;
  role: Role;
  email: string;
  avatar: string;
}

export interface WALog {
  id: string;
  nis: string;
  namaSiswa: string;
  teleponOrtu: string;
  pesan: string;
  waktu: string;
  status: 'Terkirim' | 'Gagal' | 'Pending';
}

export interface AppSettings {
  namaMadrasah: string;
  nsm: string;
  npsn: string;
  alamat: string;
  kepalaMadrasah: string;
  nipKepala: string;
  tahunPelajaranAktif: string;
  semesterAktif: 'Ganjil' | 'Genap';
  jamMasuk: string;
  jamBatasTerlambat: string;
  waGatewayActive: boolean;
  waApiToken: string;
  waTemplateHadir: string;
  waTemplateIzin: string;
  waTemplateSakit: string;
  waTemplateAlfa: string;
  googleSheetsUrl?: string;
  googleSheetsAutoSync: boolean;
}
