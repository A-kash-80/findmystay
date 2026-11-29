import axios from 'axios'
const axiosinstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://findmystay-server.onrender.com',
  timeout: 10000,
})

export default axiosinstance
