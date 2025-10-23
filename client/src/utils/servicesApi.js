// Selaraskan dengan .env: utamakan VITE_API_URL, fallback ke VITE_API_BASE, lalu localhost
const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:3001'

export async function listServices() {
  const res = await fetch(`${API_BASE}/api/services`)
  if (!res.ok) throw new Error('Gagal mengambil daftar layanan')
  return await res.json()
}

export async function createService(payload) {
  const res = await fetch(`${API_BASE}/api/services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error('Gagal membuat layanan')
  return await res.json()
}

export async function updateService(id, changes) {
  const res = await fetch(`${API_BASE}/api/services/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes)
  })
  if (!res.ok) throw new Error('Gagal memperbarui layanan')
  return await res.json()
}

export async function deleteService(id) {
  const res = await fetch(`${API_BASE}/api/services/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Gagal menghapus layanan')
  return await res.json()
}