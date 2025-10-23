export const SERVICES = ['Scaling', 'Tambal Gigi', 'Cabut Gigi', 'Pembersihan Karang', 'Konsultasi']

// Selaraskan dengan .env: utamakan VITE_API_URL, fallback ke VITE_API_BASE, lalu localhost
const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:3001'

function reviveBooking(b) {
  return {
    ...b,
    // MySQL driver returns strings for DATETIME; convert to Date
    bookingDateTime: b.bookingDateTime ? new Date(b.bookingDateTime) : undefined,
    createdAt: b.createdAt ? new Date(b.createdAt) : undefined,
    dob: b.dob ? new Date(b.dob) : undefined,
    id: String(b.id)
  }
}

export async function getSampleBookings() {
  const res = await fetch(`${API_BASE}/api/bookings`)
  if (!res.ok) throw new Error('Gagal mengambil bookings dari server')
  const data = await res.json()
  return data.map(reviveBooking)
}

export async function updateBooking(id, changes) {
  const res = await fetch(`${API_BASE}/api/bookings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes)
  })
  if (!res.ok) throw new Error('Gagal memperbarui booking')
  // Kembalikan daftar terkini agar kompatibel dengan pemanggil yang meng-set state
  return await getSampleBookings()
}

export async function addBooking(payload) {
  const res = await fetch(`${API_BASE}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error('Gagal menambahkan booking')
  return await getSampleBookings()
}

export async function deleteBooking(id) {
  const res = await fetch(`${API_BASE}/api/bookings/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Gagal menghapus booking')
  return await getSampleBookings()
}