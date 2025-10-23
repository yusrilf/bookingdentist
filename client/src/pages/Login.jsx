import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setMessage(data.error || 'Login gagal')
        return
      }
      localStorage.setItem('kd_user', JSON.stringify(data.user))
      navigate('/')
    } catch (err) {
      setMessage('Tidak bisa terhubung ke server. Pastikan API berjalan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <h1 className="brand">KonsultaDentist</h1>
      <form className="login-form" onSubmit={handleLogin}>
        <label>
          Username
          <input
            type="text"
            placeholder="admin"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            placeholder="admin"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Masuk...' : 'Login'}
        </button>
        {message && <p className="message">{message}</p>}
      </form>
    </div>
  )
}