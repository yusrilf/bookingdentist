const BASE = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:3001');

export async function listDoctors() {
  const res = await fetch(`${BASE}/api/doctors`);
  if (!res.ok) throw new Error('Gagal mengambil data dokter');
  return await res.json();
}

export async function getDoctor(id) {
  const res = await fetch(`${BASE}/api/doctors/${id}`);
  if (!res.ok) throw new Error('Dokter tidak ditemukan');
  return await res.json();
}

export async function createDoctor(payload) {
  const res = await fetch(`${BASE}/api/doctors`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Gagal membuat dokter');
  return await res.json();
}

export async function updateDoctor(id, changes) {
  const res = await fetch(`${BASE}/api/doctors/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes) });
  if (!res.ok) throw new Error('Gagal memperbarui dokter');
  return await res.json();
}

export async function deleteDoctor(id) {
  const res = await fetch(`${BASE}/api/doctors/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Gagal menghapus dokter');
  return await res.json();
}

export async function getDoctorServices(id) {
  const res = await fetch(`${BASE}/api/doctors/${id}/services`);
  if (!res.ok) throw new Error('Gagal mengambil layanan dokter');
  return await res.json();
}

export async function setDoctorServices(id, serviceIds) {
  const res = await fetch(`${BASE}/api/doctors/${id}/services`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceIds }) });
  if (!res.ok) throw new Error('Gagal mengatur layanan dokter');
  return await res.json();
}

export async function getDoctorWorkHours(id) {
  const res = await fetch(`${BASE}/api/doctors/${id}/work-hours`);
  if (!res.ok) throw new Error('Gagal mengambil jam kerja dokter');
  return await res.json();
}

export async function setDoctorWorkHours(id, workHours) {
  const res = await fetch(`${BASE}/api/doctors/${id}/work-hours`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workHours }) });
  if (!res.ok) throw new Error('Gagal mengatur jam kerja dokter');
  return await res.json();
}