import { useState, useEffect } from 'react'
import Header from './components/Header'
import Ringkasan from './components/Ringkasan'
import FormAuth from './components/FormAuth'
import FormTambah from './components/FormTambah'
import DaftarPengeluaran from './components/DaftarPengeluaran'
import TipsHemat from './components/TipsHemat'

const API_URL = 'http://localhost:3000'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [namaUser, setNamaUser] = useState(localStorage.getItem('namaUser') || '')
  const [daftarPengeluaran, setDaftarPengeluaran] = useState([])
  const [dataEdit, setDataEdit] = useState(null)

  // Dipanggil FormAuth setelah login berhasil
  const handleLogin = (hasil) => {
    localStorage.setItem('token', hasil.accessToken)
    localStorage.setItem('namaUser', hasil.user.nama)
    setToken(hasil.accessToken)
    setNamaUser(hasil.user.nama)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('namaUser')
    setToken(null)
    setNamaUser('')
    setDaftarPengeluaran([])
    setDataEdit(null)
  }

  // Semua request ke endpoint privat lewat fungsi ini (otomatis bawa token)
  const kirimRequest = async (path, options = {}) => {
    const res = await fetch(API_URL + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
    })
    // Token ditolak backend (tidak valid atau kadaluarsa) -> paksa logout
    if (res.status === 401) {
      logout()
    }
    return res
  }

  // Ambil data dari backend setiap kali token ada (setelah login)
  useEffect(() => {
    if (!token) return
    const ambilData = async () => {
      try {
        const res = await kirimRequest('/pengeluaran')
        if (res.ok) {
          setDaftarPengeluaran(await res.json())
        }
      } catch (err) {
        alert('Gagal terhubung ke backend. Pastikan server NestJS sudah jalan!')
      }
    }
    ambilData()
  }, [token])

  const tampilkanError = (hasil) => {
    const pesan = Array.isArray(hasil.message) ? hasil.message.join('\n') : hasil.message
    alert(pesan)
  }

  // CREATE -> POST
  const tambahData = async (dataBaru) => {
    try {
      const res = await kirimRequest('/pengeluaran', {
        method: 'POST',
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
      const res = await kirimRequest(`/pengeluaran/${id}`, {
        method: 'PATCH',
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
      const res = await kirimRequest(`/pengeluaran/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        tampilkanError(await res.json())
        return
      }
      setDaftarPengeluaran(daftarPengeluaran.filter((item) => item.id !== id))
    } catch (err) {
      alert('Gagal terhubung ke backend')
    }
  }

  const simpanData = (data) => {
    if (dataEdit) {
      return ubahData(dataEdit.id, data)
    }
    return tambahData(data)
  }

  // Belum login -> tampilkan form login saja
  if (!token) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif', padding: '20px' }}>
        <Header />
        <FormAuth onLogin={handleLogin} />
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif', padding: '20px' }}>
      <Header />

      <p>
        Halo, <b>{namaUser}</b>{' '}
        <button onClick={logout} style={{ marginLeft: '10px' }}>
          Logout
        </button>
      </p>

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