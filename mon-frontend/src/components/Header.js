import React from 'react';

const Header = ({ user, onLogout }) => {
    const getInitials = (nom, prenom) => {
        if (!nom && !prenom) return '?';
        return `${nom?.charAt(0) || ''}${prenom?.charAt(0) || ''}`;
    };

    const getRoleLabel = (role) => {
        const roles = {
            'ADMIN': 'Administrateur',
            'RESPONSABLE_PRESIDENCE': 'Responsable de vérification',
            'VICE_PRESIDENT': 'Vice-Président',
            'BO_ETABLISSEMENT': "Bureau d'ordre établissement",
            'BO_PRESIDENCE': "Bureau d'ordre présidence"
        };
        return roles[role] || role;
    };

    return (
        <header className="main-header">


            <div className="user-info">
                {/* Supprimez ou commentez ce bloc si présent */}
                {/* {onBack && (
                    <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', marginRight: '10px' }} title="Retour">
                        ← Retour
                    </button>
                )} */}
                <div className="user-avatar">
                    {getInitials(user?.nom, user?.prenom)}
                </div>
                <div>
                    <div className="user-name">{user?.nom} {user?.prenom}</div>
                    <small>{getRoleLabel(user?.role)}</small>
                </div>
                <button className="logout-btn" onClick={onLogout} title="Déconnexion">
                    🚪
                </button>
            </div>
        </header>
    );
};

export default Header;