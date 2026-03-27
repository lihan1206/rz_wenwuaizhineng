const KEY = "wenwu-admin-session";

export function saveAdminSession(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function readAdminSession() {
  const text = localStorage.getItem(KEY);
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    localStorage.removeItem(KEY);
    return null;
  }
}

export function clearAdminSession() {
  localStorage.removeItem(KEY);
}
