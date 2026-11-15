import { useState, useEffect } from 'react'
import Header from './components/Header'
import Ringkasan from './components/Ringkasan'
import FormTambah from './components/FormTambah'
import DaftarPengeluaran from './components/DaftarPengeluaran'
import TipsHemat from './components/TipsHemat'

const API_URL = 'http://localhost:3000/pengeluaran'

export default function App() {
  const [daftarPengeluaran, setDaftarPengeluaran] = useState([])
  const [dataEdit, setDataEdit] = useState(null)

  // Ambil semua data dari backend saat halaman pertama kali dibuka
  useEffect(() => {
    const ambilData = async () => {
      try {
        const res = await fetch(API_URL)
        const hasil = await res.json()
        setDaftarPengeluaran(hasil)
      } catch (err) {
        alert('Gagal terhubung ke backend. Pastikan server NestJS sudah jalan!')
      }
    }
    ambilData()
  }, [])

  // Pesan error validasi dari NestJS bisa berupa array, jadi digabung dulu
  const tampilkanError = (hasil) => {
    const pesan = Array.isArray(hasil.message) ? hasil.message.join('\n') : hasil.message
    alert(pesan)
  }

  // CREATE -> POST
  const tambahData = async (dataBaru) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataBaru),
      })
      const hasil = await res.json()
      if (!res.ok) {
        tampilkanError(hasil)
        return false
      }
      setDaftarPengeluaran([...daftarPengeluaran, hasil])
      return true
    } catch (err) {
      alert('Gagal terhubung ke backend')
      return false
    }
  }

  // UPDATE -> PATCH
  const ubahData = async (id, dataUbah) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataUbah),
      })
      const hasil = await res.json()
      if (!res.ok) {
        tampilkanError(hasil)
        return false
      }
      setDaftarPengeluaran(daftarPengeluaran.map((item) => (item.id === id ? hasil : item)))
      setDataEdit(null)
      return true
    } catch (err) {
      alert('Gagal terhubung ke backend')
      return false
    }
  }

  // DELETE -> DELETE
  const hapusData = async (id) => {
    if (!confirm('Yakin mau hapus data ini?')) return
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        tampilkanError(await res.json())
        return
      }
      setDaftarPengeluaran(daftarPengeluaran.filter((item) => item.id !== id))
    } catch (err) {
      alert('Gagal terhubung ke backend')
    }
  }

  // Kalau lagi mode edit -> PATCH, kalau tidak -> POST
  const simpanData = (data) => {
    if (dataEdit) {
      return ubahData(dataEdit.id, data)
    }
    return tambahData(data)
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif', padding: '20px' }}>
      <Header />

      <Ringkasan totalItem={daftarPengeluaran.length} />

      <FormTambah
        onSimpan={simpanData}
        dataEdit={dataEdit}
        onBatal={() => setDataEdit(null)}
      />

      <DaftarPengeluaran
        riwayat={daftarPengeluaran}
        onEdit={(item) => setDataEdit(item)}
        onHapus={hapusData}
      />
      <TipsHemat />
    </div>
  )
}