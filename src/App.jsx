import { useState, useEffect, useMemo } from 'react'
import Header from './components/Header'
import Ringkasan from './components/Ringkasan'
import FormAuth from './components/FormAuth'
import FormTambah from './components/FormTambah'
import DaftarPengeluaran from './components/DaftarPengeluaran'
import TipsHemat from './components/TipsHemat'
import { hitungTotal, filterPengeluaran } from './utils/pengeluaran'

const API_URL = 'http://localhost:3000'
const JUMLAH_PER_HALAMAN = 10

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [namaUser, setNamaUser] = useState(localStorage.getItem('namaUser') || '')
  const [daftarPengeluaran, setDaftarPengeluaran] = useState([])
  const [dataEdit, setDataEdit] = useState(null)
  const [kataCari, setKataCari] = useState('') 
  const [kataCariTunda, setKataCariTunda] = useState('')
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_HALAMAN)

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

  const kirimRequest = async (path, options = {}) => {
    const res = await fetch(API_URL + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
    })
    if (res.status === 401) {
      logout()
    }
    return res
  }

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

  useEffect(() => {
    const timer = setTimeout(() => {
      setKataCariTunda(kataCari)
      setJumlahTampil(JUMLAH_PER_HALAMAN) 
    }, 400)
    return () => clearTimeout(timer)
  }, [kataCari])

  const tampilkanError = (hasil) => {
    const pesan = Array.isArray(hasil.message) ? hasil.message.join('\n') : hasil.message
    alert(pesan)
  }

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

  const hasilFilter = useMemo(
    () => filterPengeluaran(daftarPengeluaran, kataCariTunda),
    [daftarPengeluaran, kataCariTunda],
  )
  const totalUang = useMemo(() => hitungTotal(daftarPengeluaran), [daftarPengeluaran])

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

      <Ringkasan totalItem={daftarPengeluaran.length} totalUang={totalUang} />

      <FormTambah
        onSimpan={simpanData}
        dataEdit={dataEdit}
        onBatal={() => setDataEdit(null)}
      />

      <input
        type="text"
        placeholder="Cari keperluan..."
        value={kataCari}
        onChange={(e) => setKataCari(e.target.value)}
        style={{ width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box' }}
      />

      <DaftarPengeluaran
        riwayat={hasilFilter.slice(0, jumlahTampil)}
        totalHasil={hasilFilter.length}
        onTampilLagi={() => setJumlahTampil(jumlahTampil + JUMLAH_PER_HALAMAN)}
        onEdit={(item) => setDataEdit(item)}
        onHapus={hapusData}
      />
      <TipsHemat />
    </div>
  )
}