export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }

  return data;
}

// Helper for uploading match screenshots (/api/matches/<id>/submit-proof)
export async function uploadMatchProof(matchId, file, claimedOutcome = 'WON') {
  const formData = new FormData();
  formData.append('screenshot', file);
  formData.append('claimedOutcome', claimedOutcome);

  return apiRequest(`/api/matches/${matchId}/submit-proof`, {
    method: 'POST',
    body: formData,
  });
}

// Helper to resolve uploaded screenshot URLs from Flask (/uploads/...)
export function getProofImageUrl(proofPath) {
  if (!proofPath) return '';
  if (proofPath.startsWith('http')) return proofPath;
  return `${API_BASE_URL}${proofPath}`;
}