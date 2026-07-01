import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './Sidebar';
import Header from './Header';
import '../styles/dashboard.css';

const Dashboard = ({ user, onLogout }) => {
    const [activeMenu, setActiveMenu] = useState('dashboard');
    const [stats, setStats] = useState({ valides: 0, en_attente: 0, incomplet: 0 });
    const [diplomes, setDiplomes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
        fetchDiplomes();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await axios.get('http://localhost:8081/api/diplomes/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Erreur chargement stats:', error);
        }
    };

    const fetchDiplomes = async () => {
        try {
            const response = await axios.get('http://localhost:8081/api/diplomes');
            setDiplomes(response.data);
        } catch (error) {
            console.error('Erreur chargement diplômes:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        switch (activeMenu) {
            case 'dashboard':
                return (
                    <div className="fade-in">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h4>Diplômes validés</h4>
                                    <div className="stat-number">{stats.valides}</div>
                                </div>
                                <div className="stat-icon">✅</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h4>En attente</h4>
                                    <div className="stat-number">{stats.en_attente}</div>
                                </div>
                                <div className="stat-icon">⏳</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h4>À corriger</h4>
                                    <div className="stat-number">{stats.incomplet}</div>
                                </div>
                                <div className="stat-icon">⚠️</div>
                            </div>
                        </div>

                        <div className="card">
                            <h3>📋 Derniers diplômes</h3>
                            {loading ? (
                                <div className="loader" style={{ margin: '20px auto' }}></div>
                            ) : (
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>N° Envoi</th>
                                                <th>Étudiant</th>
                                                <th>Filière</th>
                                                <th>Statut</th>
                                                <th>Date dépôt</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {diplomes.slice(0, 5).map(diplome => (
                                                <tr key={diplome.id}>
                                                    <td>{diplome.numeroEnvoiEtablissement || '-'}</td>
                                                    <td>{diplome.etudiantNom} {diplome.etudiantPrenom}</td>
                                                    <td>{diplome.filiere}</td>
                                                    <td>
                                                        <span className={`status-badge status-${diplome.statut?.toLowerCase()}`}>
                                                            {diplome.statut}
                                                        </span>
                                                    </td>
                                                    <td>{diplome.dateDepotEtablissement?.split('T')[0]}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                );
            default:
                return <div className="card">Contenu en développement...</div>;
        }
    };

    return (
        <div className="app-container">
            <Sidebar user={user} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
            <div className="main-content">
                <Header user={user} onLogout={onLogout} />
                <div className="content-area">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;