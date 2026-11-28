const API = 'https://apistudents.sainikschoolcadet.com/api';

const ROLE_IDS = { admin: 1, teacher: 3, counselor: 4 };

// Everything the login screen saves. Clear all of it on logout so the next
// person to log in on this browser never inherits the previous user_id.
export const clearSession = () => {
  ['role', 'name', 'email', 'token', 'user_id'].forEach((k) => localStorage.removeItem(k));
};

export const logoutAndReload = () => {
  clearSession();
  window.location.href = '/';
};

// The panel stays logged in for as long as localStorage lasts, so a browser can
// still be logged in as an account that was later deactivated, deleted or
// changed to another role. Returns false only when the server says the saved
// session is no longer valid; network errors keep the person logged in.
export const isSessionStillValid = async () => {
  const role = localStorage.getItem('role');
  const userId = localStorage.getItem('user_id');
  if (!role) return true;
  if (!userId) return false;

  try {
    const res = await fetch(`${API}/users/user/${encodeURIComponent(userId)}`);
    if (res.status === 404) return false;
    if (!res.ok) return true;
    const data = await res.json();
    const user = data?.user || data;
    if (!user || user.status === undefined || user.role_id === undefined) return true;
    return user.status === 'active' && Number(user.role_id) === ROLE_IDS[role];
  } catch {
    return true;
  }
};
