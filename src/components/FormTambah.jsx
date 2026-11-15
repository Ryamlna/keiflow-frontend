import { useState, useEffect } from 'react'

export default function FormTambah({ onSimpan, dataEdit, onBatal }) {
  const [tanggal, setTanggal] = useState('')
  const [keperluan, setKeperluan] = useState('')
  const [jumlah, setJumlah] = useState('')
  const [kategori, setKategori] = useState('Makan')

  // Saat tombol Edit diklik, isi form dengan data yang mau diubah
  useEffect(() => {
    if (dataEdit) {
      setTanggal(dataEdit.tanggal.slice(0, 10))
      setKeperluan(dataEdit.keperluan)
      setJumlah(dataEdit.jumlah)
      setKategori(dataEdit.kategori)
    }
  }, [dataEdit])

  const kosongkanForm = () => {
    setTanggal('')
    setKeperluan('')
    setJumlah('')
    setKategori('Makan')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!tanggal || !keperluan || !jumlah) {
      alert('Data Tidak Bisa Kosong')
      return
    }

    const data = {
      tanggal: tanggal,
      keperluan: keperluan,
      jumlah: Number(jumlah), // backend minta angka, bukan string
      kategori: kategori,
    }

    // Form hanya dikosongkan kalau backend berhasil menyimpan
    const berhasil = await onSimpan(data)
    if (berhasil) {
      kosongkanForm()
    }
  }

  const handleBatal = () => {
    kosongkanForm()
    onBatal()
  }

  return (
    <form onSubmit={handleSubmit} style={{ border: '1px dashed black', padding: '15px', marginBottom: '20px' }}>
      <h3>{dataEdit ? 'Edit Pengeluaran' : 'Tambah Pengeluaran Baru'}</h3>

      <div>
        <label>Tanggal: </label>
        <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
      </div>
      <br />

      <div>
        <label>Keperluan: </label>
        <input type="text" value={keperluan} onChange={(e) => setKeperluan(e.target.value)} placeholder="Contoh: Makan siang" />
      </div>
      <br />

      <div>
        <label>Jumlah (Rp): </label>
        <input type="number" value={jumlah} onChange={(e) => setJumlah(e.target.value)} />
      </div>
      <br />

      <div>
        <label>Kategori: </label>
        <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
          <option value="Makan">Makan</option>
          <option value="Transport">Transport</option>
          <option value="Belanja">Belanja</option>
          <option value="Tagihan">Tagihan</option>
          <option value="Lainnya">Lainnya</option>
        </select>
      </div>
      <br />

      <button type="submit">{dataEdit ? 'Simpan Perubahan' : 'Tambah Data'}</button>
      {dataEdit && (
        <button type="button" onClick={handleBatal} style={{ marginLeft: '10px' }}>
          Batal
        </button>
      )}
    </form>
  )
}