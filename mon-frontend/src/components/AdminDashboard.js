import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminDashboard = ({ user, onLogout }) => {
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [etablissements, setEtablissements] = useState([]);
    const [activeTab, setActiveTab] = useState('users');
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [message, setMessage] = useState('');
    const [newUser, setNewUser] = useState({
        nom: '',
        prenom: '',
        email: '',
        motDePasse: '',
        role: ''
    });

    // Charger les données au chargement du composant
    useEffect(() => {
        fetchUtilisateurs();
        fetchEtablissements();
    }, []);

    const fetchUtilisateurs = async () => {
        setLoading(true);
        try {
            console.log('Chargement des utilisateurs...');
            const response = await axios.get('http://localhost:8081/api/admin/utilisateurs');
            console.log('Utilisateurs reçus:', response.data);
            setUtilisateurs(response.data);
            setMessage({ type: 'success', text: `✅ ${response.data.length} utilisateurs chargés` });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Erreur chargement utilisateurs:', error);
            setMessage({ type: 'error', text: '❌ Erreur lors du chargement des utilisateurs' });
        } finally {
            setLoading(false);
        }
    };

   const fetchEtablissements = async () => {
       try {
           console.log('Chargement des établissements...');
           const response = await axios.get('http://localhost:8081/api/admin/etablissements');
           console.log('Réponse brute:', response.data);

           // Si la réponse est un tableau, l'utiliser directement
           if (Array.isArray(response.data)) {
               setEtablissements(response.data);
           }
           // Si la réponse est un objet avec une propriété qui contient le tableau
           else if (response.data && response.data.content) {
               setEtablissements(response.data.content);
           }
           // Si la réponse est un seul objet, le mettre dans un tableau
           else if (response.data && typeof response.data === 'object') {
               setEtablissements([response.data]);
           }
       } catch (error) {
           console.error('Erreur chargement établissements:', error);
       }
   };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        console.log('Création utilisateur:', newUser);

        try {
            const response = await axios.post('http://localhost:8081/api/admin/utilisateurs', newUser);
            console.log('Utilisateur créé:', response.data);
            setMessage({ type: 'success', text: '✅ Utilisateur créé avec succès !' });
            fetchUtilisateurs(); // Recharger la liste
            setShowModal(false);
            setNewUser({ nom: '', prenom: '', email: '', motDePasse: '', role: '' });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Erreur création:', error);
            setMessage({ type: 'error', text: `❌ Erreur: ${error.response?.data || error.message}` });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Supprimer cet utilisateur ?')) {
            try {
                await axios.delete(`http://localhost:8081/api/admin/utilisateurs/${id}`);
                setMessage({ type: 'success', text: '✅ Utilisateur supprimé !' });
                fetchUtilisateurs();
                setTimeout(() => setMessage(''), 3000);
            } catch (error) {
                console.error('Erreur suppression:', error);
                setMessage({ type: 'error', text: '❌ Erreur lors de la suppression' });
            }
        }
    };

    const roles = ['ADMIN', 'RESPONSABLE_PRESIDENCE', 'VICE_PRESIDENT', 'BO_ETABLISSEMENT', 'BO_PRESIDENCE'];

    return (
        <div className="fade-in">
            {/* Message de notification */}
            {message && (
                <div style={{
                    padding: '10px',
                    borderRadius: '5px',
                    marginBottom: '15px',
                    textAlign: 'center',
                    backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
                    color: message.type === 'success' ? '#155724' : '#721c24',
                    border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
                }}>
                    {message.text}
                </div>
            )}

            {/* Cartes statistiques */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-info">
                        <h4>Utilisateurs</h4>
                        <div className="stat-number">{utilisateurs.length}</div>
                    </div>
                    <div className="stat-icon">👥</div>
                </div>
                <div className="stat-card">
                    <div className="stat-info">
                        <h4>Établissements</h4>
                        <div className="stat-number">{etablissements.length}</div>
                    </div>
                    <div className="stat-icon">🏛️</div>
                </div>
            </div>

            {/* Onglets */}
            <div className="card">
                <div className="tabs" style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
                    <button
                        className={`tab ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                        style={{
                            padding: '10px 20px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            borderBottom: activeTab === 'users' ? '2px solid #3498db' : 'none',
                            color: activeTab === 'users' ? '#3498db' : '#666',
                            fontWeight: activeTab === 'users' ? 'bold' : 'normal'
                        }}
                    >
                        👥 Utilisateurs
                    </button>
                    <button
                        className={`tab ${activeTab === 'etabs' ? 'active' : ''}`}
                        onClick={() => setActiveTab('etabs')}
                        style={{
                            padding: '10px 20px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            borderBottom: activeTab === 'etabs' ? '2px solid #3498db' : 'none',
                            color: activeTab === 'etabs' ? '#3498db' : '#666',
                            fontWeight: activeTab === 'etabs' ? 'bold' : 'normal'
                        }}
                    >
                        🏛️ Établissements
                    </button>
                </div>

                {/* Tableau des utilisateurs */}
                {activeTab === 'users' && (
                    <div>
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowModal(true)}
                            style={{ marginBottom: '20px', padding: '10px 20px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                        >
                            + Nouvel utilisateur
                        </button>

                        {loading && <div className="loader" style={{ margin: '20px auto', textAlign: 'center' }}>Chargement...</div>}

                        <div className="table-container">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#2c3e50', color: 'white' }}>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Nom</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Prénom</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Rôle</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {utilisateurs.map(u => (
                                        <tr key={u.id} style={{ borderBottom: '1px solid #ddd' }}>
                                            <td style={{ padding: '10px' }}>{u.nom}</td>
                                            <td style={{ padding: '10px' }}>{u.prenom}</td>
                                            <td style={{ padding: '10px' }}>{u.email}</td>
                                            <td style={{ padding: '10px' }}>
                                                <span style={{ background: '#3498db', color: 'white', padding: '3px 8px', borderRadius: '12px', fontSize: '12px' }}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td style={{ padding: '10px' }}>
                                                <button
                                                    onClick={() => handleDeleteUser(u.id)}
                                                    style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer' }}
                                                >
                                                    🗑️ Supprimer
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {utilisateurs.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>Aucun utilisateur trouvé</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Tableau des établissements */}
                {activeTab === 'etabs' && (
                    <div className="table-container">
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#2c3e50', color: 'white' }}>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>ID</th>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Nom</th>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Adresse</th>
                                </tr>
                            </thead>
                            <tbody>
                                {etablissements.map(e => (
                                    <tr key={e.id} style={{ borderBottom: '1px solid #ddd' }}>
                                        <td style={{ padding: '10px' }}>{e.id}</td>
                                        <td style={{ padding: '10px' }}>{e.nom}</td>
                                        <td style={{ padding: '10px' }}>{e.adresse || '-'}</td>
                                    </tr>
                                ))}
                                {etablissements.length === 0 && (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', padding: '40px' }}>Aucun établissement trouvé</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal de création d'utilisateur */}
            {showModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }} onClick={() => setShowModal(false)}>
                    <div style={{
                        background: 'white',
                        padding: '30px',
                        borderRadius: '12px',
                        width: '500px',
                        maxWidth: '90%'
                    }} onClick={(e) => e.stopPropagation()}>
                        <h3>➕ Nouvel utilisateur</h3>
                        <form onSubmit={handleCreateUser}>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom</label>
                                <input
                                    type="text"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                                    required
                                    value={newUser.nom}
                                    onChange={(e) => setNewUser({...newUser, nom: e.target.value})}
                                />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Prénom</label>
                                <input
                                    type="text"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                                    required
                                    value={newUser.prenom}
                                    onChange={(e) => setNewUser({...newUser, prenom: e.target.value})}
                                />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label>
                                <input
                                    type="email"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                                    required
                                    value={newUser.email}
                                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                                />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Mot de passe</label>
                                <input
                                    type="password"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                                    required
                                    value={newUser.motDePasse}
                                    onChange={(e) => setNewUser({...newUser, motDePasse: e.target.value})}
                                />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rôle</label>
                                <select
                                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                                    required
                                    value={newUser.role}
                                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                                >
                                    <option value="">Sélectionner un rôle</option>
                                    {roles.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', background: 'transparent', border: '2px solid #3498db', color: '#3498db', borderRadius: '5px', cursor: 'pointer' }}>
                                    Annuler
                                </button>
                                <button type="submit" disabled={loading} style={{ padding: '10px 20px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                                    {loading ? 'Création...' : 'Créer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;