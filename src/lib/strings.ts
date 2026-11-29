export const strings = {
  appName: "Life OS",
  loading: "Memuat...",
  retry: "Coba lagi",
  save: "Simpan",
  saving: "Menyimpan...",
  saved: "Tersimpan",
  cancel: "Batal",
  close: "Tutup",
  add: "Tambah",
  edit: "Ubah",
  delete: "Hapus",
  undo: "Batalkan",
  confirmDelete: "Hapus item",
  noData: "Belum ada data",
  dataStillSmall: "Data masih sedikit",
  today: "Hari ini",
  tomorrow: "Besok",
  yesterday: "Kemarin",
  signOut: "Keluar",
  signOutConfirm: "Keluar dari sesi Life OS?",
  healthPageTitle: "Kesehatan & Kebugaran",
  financePageTitle: "Keuangan",
  spotsAvailable: (count: number) =>
    `${count} slot tersedia`,
  taskCount: (count: number) =>
    `${count} tugas`,
  dayCount: (count: number) =>
    `${count} hari`,
  streak: (count: number) =>
    `${count} hari beruntun`,
  progressFraction: (done: number, total: number) =>
    `${done} dari ${total} selesai`,
} as const;

