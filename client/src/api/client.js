const API_BASE = '/api';

let onServiceUnavailable = null;

export function registerServiceUnavailableHandler(handler) {
  onServiceUnavailable = handler;
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch (networkErr) {
    const err = new Error('Backend API server is unreachable (503 Service Unavailable)');
    err.status = 503;
    err.isBackendDown = true;
    onServiceUnavailable?.(err.message);
    throw err;
  }

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    // Non-JSON proxy error (e.g., Vite proxy ECONNREFUSED returning 500/502/503 HTML/text)
  }

  if (!res.ok) {
    const isProxyDown = res.status === 502 || res.status === 503 || res.status === 504 || (res.status === 500 && !data.error);
    const err = new Error(data.error || (isProxyDown ? 'Backend API server is offline (503)' : `Request failed (${res.status})`));
    err.status = isProxyDown ? 503 : res.status;
    err.isBackendDown = isProxyDown;
    if (isProxyDown) {
      onServiceUnavailable?.(err.message);
    }
    throw err;
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  bootstrap: () => request('/bootstrap'),
  resetDemo: () => request('/reset', { method: 'POST' }),
  updateProfile: (body) => request('/profile', { method: 'PUT', body: JSON.stringify(body) }),
  askAi: (query) => request('/ai/ask', { method: 'POST', body: JSON.stringify({ query }) }),
  reportAi: (query, reason) => request('/ai/report', { method: 'POST', body: JSON.stringify({ query, reason }) }),
  reviewSop: (text, targetCountry) => request('/ai/sop-review', { method: 'POST', body: JSON.stringify({ text, targetCountry }) }),
  recommend: (body) => request('/recommender', { method: 'POST', body: JSON.stringify(body) }),
  toggleChecklist: (id, done) => request(`/checklist/${id}`, { method: 'PATCH', body: JSON.stringify({ done }) }),
  addChecklist: (body) => request('/checklist', { method: 'POST', body: JSON.stringify(body) }),
  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  transitionBooking: (id, state, reason) => request(`/bookings/${id}/transition`, { method: 'POST', body: JSON.stringify({ state, reason }) }),
  sendMessage: (threadId, text) => request(`/messages/${threadId}`, { method: 'POST', body: JSON.stringify({ text }) }),
  createPost: (body) => request('/community', { method: 'POST', body: JSON.stringify(body) }),
  likePost: (id) => request(`/community/${id}/like`, { method: 'POST' }),
  decideMentorApp: (appId, decision) => request(`/admin/mentors/${appId}/decide`, { method: 'POST', body: JSON.stringify({ decision }) }),
  gigCategories: () => request('/gig-categories'),
  createGig: (mentorId, body) => request(`/mentors/${mentorId}/gigs`, { method: 'POST', body: JSON.stringify(body) }),
  updateGig: (mentorId, gigId, body) => request(`/mentors/${mentorId}/gigs/${gigId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteGig: (mentorId, gigId) => request(`/mentors/${mentorId}/gigs/${gigId}`, { method: 'DELETE' }),
  setMentorAvatar: (mentorId, image) => request(`/mentors/${mentorId}/avatar`, { method: 'PUT', body: JSON.stringify({ image }) }),
  applyMentor: (body) => request('/mentors/apply', { method: 'POST', body: JSON.stringify(body) }),
  verifyFactCard: (factId) => request(`/admin/facts/${factId}/verify`, { method: 'POST' }),
  resolveDispute: (id, resolution) => request(`/admin/disputes/${id}/resolve`, { method: 'POST', body: JSON.stringify({ resolution }) }),
};
