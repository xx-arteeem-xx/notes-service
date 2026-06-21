function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);

  const csrfToken = getCookie('csrf_token');
  const res = await fetch('/api/uploads/images', {
    method: 'POST',
    credentials: 'include',
    headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : {},
    body: formData,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.error) || `Upload failed: ${res.status}`);
  }
  return data;
}

export default { uploadImage };
