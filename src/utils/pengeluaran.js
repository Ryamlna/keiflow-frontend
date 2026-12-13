// ============================================================
// validasiForm
// Seharusnya : mengembalikan teks pesan error kalau ada isian yang
//              kosong, jumlah bukan angka > 0, atau keperluan < 3 karakter.
//              Mengembalikan null kalau semua isian sudah benar.
// Tidak seharusnya: mengubah data yang diberikan atau melempar error.
// ============================================================
export function validasiForm({ tanggal, keperluan, jumlah }) {
  const kosong = (nilai) =>
    nilai === undefined || nilai === null || String(nilai).trim() === ''

  if (kosong(tanggal) || kosong(keperluan) || kosong(jumlah)) {
    return 'Data Tidak Bisa Kosong'
  }
  if (isNaN(Number(jumlah)) || Number(jumlah) <= 0) {
    return 'Jumlah harus berupa angka lebih dari 0'
  }
  if (String(keperluan).trim().length < 3) {
    return 'Keperluan minimal 3 karakter'
  }
  return null
}

// ============================================================
// hitungTotal
// Seharusnya : menjumlahkan semua nilai "jumlah" dari daftar pengeluaran.
//              Jumlah berbentuk string angka ("5000") tetap dihitung.
// Tidak seharusnya: error kalau daftar kosong, bukan array, atau ada
//              item yang jumlahnya tidak valid (item itu dianggap 0).
// ============================================================
export function hitungTotal(daftar) {
  if (!Array.isArray(daftar)) {
    return 0
  }
  return daftar.reduce((total, item) => total + (Number(item.jumlah) || 0), 0)
}

// ============================================================
// filterPengeluaran
// Seharusnya : mengembalikan pengeluaran yang "keperluan"-nya mengandung
//              kata kunci, tanpa membedakan huruf besar/kecil.
//              Kata kunci kosong -> semua data dikembalikan.
// Tidak seharusnya: mengubah array aslinya, atau error kalau tidak ada
//              yang cocok (hasilnya array kosong).
// ============================================================
export function filterPengeluaran(daftar, kataKunci = '') {
  const kunci = kataKunci.trim().toLowerCase()
  return daftar.filter((item) => item.keperluan.toLowerCase().includes(kunci))
}