import { useState } from 'react'

const API_URL = 'http://localhost:3000'

export default function FormAuth({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    const path = mode === 'login' ? '/auth/login' : '/auth/register'
    const body = mode === 'login' ? { email, password } : { nama, email, password }

    try {
      const res = await fetch(API_URL + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const hasil = await res.json()

      if (!res.ok) {
        const pesan = Array.isArray(hasil.message) ? hasil.message.join('\n') : hasil.message
        alert(pesan)
        return
      }

      if (mode === 'login') {
        onLogin(hasil) 
      } else {
        alert('Registrasi berhasil, silakan login')
        setMode('login')
        setPassword('')
      }
    } catch (err) {
      alert('Gagal terhubung ke backend')
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ border: '1px dashed black', padding: '15px', marginBottom: '20px' }}>
      <h3>{mode === 'login' ? 'Login' : 'Daftar Akun Baru'}</h3>

      {mode === 'register' && (
        <div>
          <label>Nama: </label>
          <input type="text" value={nama} onChange={(e) => setNama(e.target.value)} />
          <br />
          <br />
        </div>
      )}

      <div>
        <label>Email: </label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <br />

      <div>
        <label>Password: </label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <br />

      <button type="submit">{mode === 'login' ? 'Login' : 'Daftar'}</button>

      <p style={{ marginBottom: 0 }}>
        {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
        <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Daftar di sini' : 'Login di sini'}
        </button>
      </p>
    </form>
  )
}