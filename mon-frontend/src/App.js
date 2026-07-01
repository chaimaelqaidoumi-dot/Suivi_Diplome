import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import ResponsableDashboard from './components/ResponsableDashboard';
import DashboardVP from './components/DashboardVP';
import DashboardBO from './components/DashboardBO';
import DashboardPresidence from './components/DashboardPresidence';
import './styles/global.css';
import './styles/dashboard.css';
import './styles/login.css';
import './styles/landing.css';

function AppContent() {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                return JSON.parse(savedUser);
            } catch (e) {
                return null;
            }
        }
        return null;
    });

    const navigate = useNavigate();

    const handleLoginSuccess = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('auth');
        setUser(null);
        navigate('/login');
    };

    // ✅ Fonction pour obtenir la route du dashboard
    const getDashboardRoute = (role) => {
        const roleRoutes = {
            'ADMIN': '/admin/dashboard',
            'RESPONSABLE_PRESIDENCE': '/responsable/dashboard',
            'SERVICE_PRESIDENCE': '/responsable/dashboard',
            'VICE_PRESIDENT': '/vp/dashboard',
            'VP': '/vp/dashboard',
            'BO_ETABLISSEMENT': '/bo/dashboard',
            'BO_PRESIDENCE': '/presidence/dashboard'
        };
        const normalizedRole = role ? role.toUpperCase() : '';
        return roleRoutes[normalizedRole] || '/dashboard';
    };

    // ✅ Fonction pour rendre le bon dashboard
    const renderDashboard = () => {
        if (!user) return null;

        const role = user.role || user.roleType;
        const normalizedRole = role ? role.toUpperCase() : '';

        switch (normalizedRole) {
            case 'ADMIN':
                return <AdminDashboard user={user} onLogout={handleLogout} />;
            case 'RESPONSABLE_PRESIDENCE':
            case 'SERVICE_PRESIDENCE':
                return <ResponsableDashboard user={user} onLogout={handleLogout} />;
            case 'VICE_PRESIDENT':
            case 'VP':
                return <DashboardVP user={user} onLogout={handleLogout} />;
            case 'BO_ETABLISSEMENT':
                return <DashboardBO user={user} onLogout={handleLogout} />;
            case 'BO_PRESIDENCE':
                return <DashboardPresidence user={user} onLogout={handleLogout} />;
            default:
                return <Navigate to="/login" replace />;
        }
    };

    // ✅ Si pas d'utilisateur, afficher les pages publiques
    if (!user) {
        return (
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    // ✅ Utilisateur connecté
    const userRole = user.role || user.roleType;
    const normalizedRole = userRole ? userRole.toUpperCase() : '';
    const dashboardRoute = getDashboardRoute(normalizedRole);

    return (
        <Routes>
            <Route path="/" element={<Navigate to={dashboardRoute} replace />} />
            <Route path="/login" element={<Navigate to={dashboardRoute} replace />} />
            <Route path={dashboardRoute} element={renderDashboard()} />
            <Route path="*" element={<Navigate to={dashboardRoute} replace />} />
        </Routes>
    );
}

function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

export default App;