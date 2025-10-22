const BASE = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:3001');

export async function listDoctors() {
  const res = await fetch(`${BASE}/doctors`);
  if (!res.ok) throw new Error('Gagal mengambil data dokter');
  return await res.json();
}

export async function getDoctor(id) {
  const res = await fetch(`${BASE}/doctors/${id}`);
  if (!res.ok) throw new Error('Dokter tidak ditemukan');
  return await res.json();
}

export async function createDoctor(payload) {
  const res = await fetch(`${BASE}/doctors`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Gagal membuat dokter');
  return await res.json();
}

export async function updateDoctor(id, payload) {
  const res = await fetch(`${BASE}/doctors/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Gagal memperbarui dokter');
  return await res.json();
}

export async function deleteDoctor(id) {
  const res = await fetch(`${BASE}/doctors/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Gagal menghapus dokter');
  return await res.json();
}

export async function getDoctorServices(id) {
  const res = await fetch(`${BASE}/doctors/${id}/services`);
  if (!res.ok) throw new Error('Gagal mengambil layanan dokter');
  return await res.json();
}

export async function setDoctorServices(id, serviceIds) {
  const res = await fetch(`${BASE}/doctors/${id}/services`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceIds }) });
  if (!res.ok) throw new Error('Gagal mengatur layanan dokter');
  return await res.json();
}

export async function getDoctorWorkHours(id) {
  const res = await fetch(`${BASE}/doctors/${id}/work-hours`);
  if (!res.ok) throw new Error('Gagal mengambil jadwal kerja dokter');
  return await res.json();
}

export async function setDoctorWorkHours(id, entries) {
  const res = await fetch(`${BASE}/doctors/${id}/work-hours`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }) });
  if (!res.ok) throw new Error('Gagal menyimpan jadwal kerja dokter');
  return await res.json();
}