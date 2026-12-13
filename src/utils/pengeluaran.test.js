import { describe, it, expect } from 'vitest'
import { validasiForm, hitungTotal, filterPengeluaran } from './pengeluaran'

describe('validasiForm', () => {
  it('mengembalikan null kalau semua isian benar (happy path)', () => {
    const data = { tanggal: '2026-12-13', keperluan: 'Makan siang', jumlah: '15000' }
    const hasil = validasiForm(data)
    expect(hasil).toBeNull()
  })

  it('menolak kalau ada isian yang kosong (edge case)', () => {
    const data = { tanggal: '', keperluan: 'Makan siang', jumlah: '15000' }

    const hasil = validasiForm(data)

    expect(hasil).toBe('Data Tidak Bisa Kosong')
  })

  it('menolak jumlah nol, negatif, atau bukan angka (input tidak valid)', () => {
    const dasar = { tanggal: '2026-12-13', keperluan: 'Makan siang' }

    const hasilNol = validasiForm({ ...dasar, jumlah: '0' })
    const hasilMinus = validasiForm({ ...dasar, jumlah: '-500' })
    const hasilHuruf = validasiForm({ ...dasar, jumlah: 'abc' })

    expect(hasilNol).toBe('Jumlah harus berupa angka lebih dari 0')
    expect(hasilMinus).toBe('Jumlah harus berupa angka lebih dari 0')
    expect(hasilHuruf).toBe('Jumlah harus berupa angka lebih dari 0')
  })

  it('menolak keperluan yang kurang dari 3 karakter (edge case)', () => {
    const data = { tanggal: '2026-12-13', keperluan: 'ab', jumlah: '5000' }

    const hasil = validasiForm(data)

    expect(hasil).toBe('Keperluan minimal 3 karakter')
  })
})

describe('hitungTotal', () => {
  it('menjumlahkan semua pengeluaran (happy path)', () => {
    const daftar = [{ jumlah: 15000 }, { jumlah: 20000 }, { jumlah: 5000 }]

    const hasil = hitungTotal(daftar)

    expect(hasil).toBe(40000)
  })

  it('mengembalikan 0 kalau daftar kosong (edge case)', () => {
    const daftar = []

    const hasil = hitungTotal(daftar)

    expect(hasil).toBe(0)
  })

  it('tetap menghitung jumlah berbentuk string angka', () => {
    const daftar = [{ jumlah: '5000' }, { jumlah: 10000 }]

    const hasil = hitungTotal(daftar)

    expect(hasil).toBe(15000)
  })

  it('menganggap 0 untuk item tidak valid dan tidak error kalau bukan array (input tidak valid)', () => {
    const daftarRusak = [{ jumlah: 'abc' }, { jumlah: 7000 }]

    const hasilRusak = hitungTotal(daftarRusak)
    const hasilBukanArray = hitungTotal(null)

    expect(hasilRusak).toBe(7000)
    expect(hasilBukanArray).toBe(0)
  })
})

describe('filterPengeluaran', () => {
  const daftar = [
    { id: 1, keperluan: 'Makan siang' },
    { id: 2, keperluan: 'Ojek online' },
    { id: 3, keperluan: 'Makan malam' },
  ]

  it('mengembalikan data yang mengandung kata kunci tanpa peduli huruf besar-kecil (happy path)', () => {
    const hasil = filterPengeluaran(daftar, 'MAKAN')

    expect(hasil).toHaveLength(2)
    expect(hasil.map((item) => item.id)).toEqual([1, 3])
  })

  it('mengembalikan semua data kalau kata kunci kosong (edge case)', () => {
    const hasil = filterPengeluaran(daftar, '')

    expect(hasil).toHaveLength(3)
  })

  it('mengembalikan array kosong kalau tidak ada yang cocok (edge case)', () => {
    const hasil = filterPengeluaran(daftar, 'bensin')

    expect(hasil).toEqual([])
  })

  it('tidak mengubah array aslinya', () => {
    filterPengeluaran(daftar, 'makan')

    expect(daftar).toHaveLength(3)
  })
})