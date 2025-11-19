// Simple auth helpers: store token in localStorage
export function saveToken(token) {
  localStorage.setItem('aibook_token', token);
}
export function getToken() {
  return localStorage.getItem('aibook_token');
}
export function clearToken() {
  localStorage.removeItem('aibook_token');
}
