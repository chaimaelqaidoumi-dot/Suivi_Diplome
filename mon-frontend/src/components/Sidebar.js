import React from 'react';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ user, onLogout }) => {
    const navigate = useNavigate();

    const menuItems = [
        { id: 'depot', label: 'Déposer un lot', icon: '📤', path: '/bo/depot', roles: ['BO_ETABLISSEMENT'] },
        { id: 'mes_depots', label: 'Mes dépôts', icon: '📋', path: '/bo/mes-depots', roles: ['BO_ETABLISSEMENT'] },
        { id: 'suivi', label: 'Suivi des diplômes', icon: '🔍', path: '/bo/suivi', roles: ['BO_ETABLISSEMENT'] },
        { id: 'notifications', label: 'Notifications', icon: '🔔', path: '/bo/notifications', roles: ['BO_ETABLISSEMENT'] },
        { id: 'verification', label: 'Vérification', icon: '✅', path: '/responsable/verification', roles: ['RESPONSABLE_PRESIDENCE'] },
        { id: 'historique', label: 'Historique', icon: '📜', path: '/responsable/historique', roles: ['RESPONSABLE_PRESIDENCE'] },
        { id: 'dashboard', label: 'Tableau de bord', icon: '📊', path: '/vp/dashboard', roles: ['VICE_PRESIDENT'] },
        { id: 'stats', label: 'Statistiques', icon: '📈', path: '/vp/stats', roles: ['VICE_PRESIDENT'] },
        { id: 'archivage', label: 'Archivage', icon: '📦', path: '/presidence/archivage', roles: ['BO_PRESIDENCE'] },
        { id: 'archives', label: 'Archives', icon: '🗄️', path: '/presidence/archives', roles: ['BO_PRESIDENCE'] },
    ];

    const visibleMenus = menuItems.filter(item =>
        item.roles.includes(user?.role)
    );

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <svg viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                        <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" clipRule="evenodd"/>
                    </svg>
                </div>
                <div className="sidebar-title">DiplomaTrack</div>
                <div className="sidebar-subtitle">
                    {user?.role === 'BO_ETABLISSEMENT' && "Bureau d'Ordre Établissement"}
                    {user?.role === 'RESPONSABLE_PRESIDENCE' && "Service Présidence"}
                    {user?.role === 'VICE_PRESIDENT' && "Vice-Président"}
                    {user?.role === 'BO_PRESIDENCE' && "Bureau d'Ordre Présidence"}
                </div>
            </div>

            <nav className="sidebar-nav">
                {visibleMenus.map(item => (
                    <div
                        key={item.id}
                        className="nav-item"
                        onClick={() => handleNavigation(item.path)}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.label}</span>
                    </div>
                ))}
            </nav>

            {/* Section utilisateur en bas */}
            <div className="sidebar-footer">
                <div className="user-info-sidebar">
                    <div className="user-avatar-sidebar">
                        {user?.nom?.charAt(0)}{user?.prenom?.charAt(0)}
                    </div>
                    <div className="user-details-sidebar">
                        <div className="user-name-sidebar">{user?.nom} {user?.prenom}</div>
                        <div className="user-role-sidebar">
                            {user?.role === 'BO_ETABLISSEMENT' && "Bureau d'Ordre"}
                            {user?.role === 'RESPONSABLE_PRESIDENCE' && "Service Présidence"}
                            {user?.role === 'VICE_PRESIDENT' && "Vice-Président"}
                            {user?.role === 'BO_PRESIDENCE' && "BO Présidence"}
                        </div>
                    </div>
                    <button className="logout-icon" onClick={onLogout} title="Déconnexion">
                        ←
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;