// src/components/ProtectedRoute.js
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        const checkAuth = async () => {
            const auth = localStorage.getItem('auth');
            if (!auth) {
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get('http://localhost:8081/api/auth/me', {
                    headers: {
                        Authorization: `Basic ${auth}`
                    }
                });

                if (response.status === 200) {
                    const user = response.data;
                    setUserRole(user.role);

                    // ✅ Vérifier si le rôle est autorisé
                    if (allowedRoles.length === 0 || allowedRoles.includes(user.role)) {
                        setIsAuthenticated(true);
                    } else {
                        // Rôle non autorisé, rediriger vers login
                        localStorage.removeItem('auth');
                        localStorage.removeItem('user');
                    }
                }
            } catch (error) {
                console.error('Erreur d\'authentification:', error);
                localStorage.removeItem('auth');
                localStorage.removeItem('user');
            }
            setLoading(false);
        };

        checkAuth();
    }, [allowedRoles]);

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
            ⏳ Chargement...
        </div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;