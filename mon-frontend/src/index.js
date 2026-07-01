// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import axios from 'axios';

// ✅ Configuration globale d'axios
axios.defaults.baseURL = 'http://localhost:8081';
axios.defaults.withCredentials = true;

// ✅ Intercepteur pour ajouter l'authentification
axios.interceptors.request.use(
    (config) => {
        // Récupérer les credentials
        const auth = localStorage.getItem('auth');
        if (auth) {
            config.headers.Authorization = `Basic ${auth}`;
        }

        // ✅ SUPPRIMER les headers qui posent problème CORS
        delete config.headers['Cache-Control'];
        delete config.headers['Pragma'];
        delete config.headers['Expires'];

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ✅ Intercepteur pour gérer les erreurs 401
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);