import axios from 'axios';
const base = (import.meta.env.VITE_API_URL || '') + '/api';
// The login token lives in an httpOnly cookie set by the server; JavaScript never sees it.
const api = axios.create({ baseURL: base, withCredentials: true, headers: { 'X-Requested-With': 'weblinux' } });
export const errMsg = e => e?.response?.data?.message || (e?.response ? 'Something went wrong' : 'Cannot reach the server');
export default api;
