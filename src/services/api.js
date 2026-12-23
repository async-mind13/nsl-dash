import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' })
let token = null
export const setToken = t => { token = t }
api.interceptors.request.use(c => { if (token) c.headers.Authorization = `Bearer ${token}`; return c })
export default api
