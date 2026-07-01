// src/services/AuthService.js
import axios from 'axios';

const API_URL = 'http://localhost:8081/api';

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// ✅ Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ✅ Intercepteur pour gérer les erreurs 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

class AuthService {
    async login(email, password) {
        try {
            const response = await api.post('/auth/login', {
                email: email,
                password: password
            });

            if (response.status === 200 && response.data) {
                const userData = response.data;
                // ✅ Stocker le token
                if (userData.token) {
                    localStorage.setItem('token', userData.token);
                }
                localStorage.setItem('user', JSON.stringify(userData));
                return { success: true, user: userData };
            } else {
                return {
                    success: false,
                    error: 'Erreur lors de la connexion'
                };
            }
        } catch (error) {
            console.error('❌ Erreur de connexion:', error);
            let errorMessage = 'Email ou mot de passe incorrect';
            if (error.response?.data?.error) {
                errorMessage = error.response.data.error;
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }
            return {
                success: false,
                error: errorMessage
            };
        }
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    }

    isAuthenticated() {
        const token = localStorage.getItem('token');
        return token !== null;
    }

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    hasRole(role) {
        const user = this.getUser();
        return user && user.role === role;
    }

    isVicePresident() {
        return this.hasRole('VICE_PRESIDENT');
    }

    isBOEtablissement() {
        return this.hasRole('BO_ETABLISSEMENT');
    }

    isResponsablePresidence() {
        return this.hasRole('RESPONSABLE_PRESIDENCE');
    }

    isBOPresidence() {
        return this.hasRole('BO_PRESIDENCE');
    }

    isAdmin() {
        return this.hasRole('ADMIN');
    }
}

export default new AuthService();
export { api };