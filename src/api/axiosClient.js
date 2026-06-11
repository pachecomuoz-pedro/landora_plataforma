import axios from 'axios'
import { useAuthStore } from '@store/authStore'

const apiLandora = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    transitional: {
        silentJSONParsing: true,
        forcedJSONParsing: true,
        clarifyTimeoutError: false
    },
})

// Request Interceptor
apiLandora.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token
        if (token) {
            config.headers['x-access-token'] = token
        }
        return config
    },
    (error) => Promise.reject(error)
)

// Response Interceptor
apiLandora.interceptors.response.use(
    (response) => response.data,
    async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true
            useAuthStore.getState().logout()
            window.location.href = '/login'
        }

        return Promise.reject({
            status: error.response?.status,
            message:
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message,
            data: error.response?.data
        })
    }
)

export default apiLandora