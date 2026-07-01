import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import AuthService from '../services/AuthService';

const LoginPage = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState('etab');

    const roles = [
        { id: 'etab', name: "Bureau d'Ordre Établissement", desc: "Dépôt des diplômes", icon: "🏛️", route: '/bo/dashboard' },
        { id: 'service', name: "Service Présidence", desc: "Vérification des dossiers", icon: "🔍", route: '/responsable/dashboard' },
        { id: 'vp', name: "Vice-Président", desc: "Suivi & consultation", icon: "⭐", route: '/vp/dashboard' },
        { id: 'bo_pres', name: "Bureau d'Ordre Présidence", desc: "Archivage & envoi", icon: "📦", route: '/presidence/dashboard' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!email || !motDePasse) {
            setError('Veuillez remplir tous les champs');
            setLoading(false);
            return;
        }

        try {
            console.log('📤 Tentative de connexion avec:', { email });

            const response = await axios.post('http://localhost:8081/api/auth/login', {
                email: email,
                password: motDePasse
            }, {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            console.log('✅ Réponse login:', response.data);

            if (response.data && response.data.role) {
                const userData = response.data;

                localStorage.setItem('user', JSON.stringify(userData));

                if (onLoginSuccess) {
                    onLoginSuccess(userData);
                }

                // Rediriger vers le bon dashboard
                const roleRoutes = {
                    'BO_ETABLISSEMENT': '/bo/dashboard',
                    'RESPONSABLE_PRESIDENCE': '/responsable/dashboard',
                    'SERVICE_PRESIDENCE': '/responsable/dashboard',
                    'VICE_PRESIDENT': '/vp/dashboard',
                    'VP': '/vp/dashboard',
                    'BO_PRESIDENCE': '/presidence/dashboard',
                    'ADMIN': '/admin/dashboard'
                };

                const targetRoute = roleRoutes[userData.role.toUpperCase()] || '/';
                console.log('🔀 Redirection vers:', targetRoute);
                navigate(targetRoute);
            } else {
                setError('Erreur lors de la connexion');
            }

        } catch (err) {
            console.error('❌ Erreur login:', err);

            if (err.response) {
                const errorMessage = err.response.data?.error || 'Email ou mot de passe incorrect';
                setError(errorMessage);
            } else if (err.request) {
                setError('Impossible de contacter le serveur. Vérifiez que le backend est démarré.');
            } else {
                setError('Une erreur est survenue. Veuillez réessayer.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fillDemoAccount = (roleId, demoEmail, demoPassword) => {
        setSelectedRole(roleId);
        setEmail(demoEmail);
        setMotDePasse(demoPassword);
        setError('');
        console.log('📝 Compte démo sélectionné:', { roleId, demoEmail });
    };

    return (
        <div className="login-container">
            <Link to="/" className="back-to-home">
                ← Retour à l'accueil
            </Link>

            <div className="login-left">
                <div className="login-brand">
                    <div className="login-logo">
                        <svg viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" clipRule="evenodd"/>
                        </svg>
                    </div>
                    <div className="login-brand-name">DiplomaTrack</div>
                    <div className="login-brand-sub">Présidence Universitaire — Gestion des Diplômes</div>
                </div>
                <div className="login-tagline">
                    <h2>Traçabilité <em>complète</em><br />du circuit des diplômes</h2>
                    <p>De la réception dans les établissements jusqu'à l'archivage sécurisé, chaque étape est horodatée et immuable.</p>
                </div>
                <div className="login-steps">
                    <div className="lstep">
                        <div className="lstep-n">1</div>
                        <div className="lstep-t">Dépôt des diplômes par l'établissement</div>
                    </div>
                    <div className="lstep">
                        <div className="lstep-n">2</div>
                        <div className="lstep-t">Vérification par le service compétent</div>
                    </div>
                    <div className="lstep">
                        <div className="lstep-n">3</div>
                        <div className="lstep-t">Signature manuelle VP & Président</div>
                    </div>
                    <div className="lstep">
                        <div className="lstep-n">4</div>
                        <div className="lstep-t">Archivage sécurisé & notification</div>
                    </div>
                </div>
            </div>

            <div className="login-right">
                <h3>Connexion</h3>
                <p>Sélectionnez votre rôle et entrez vos identifiants</p>

                <div className="login-roles">
                    {roles.map(role => (
                        <div
                            key={role.id}
                            className={`role-btn ${selectedRole === role.id ? 'active' : ''}`}
                            onClick={() => setSelectedRole(role.id)}
                        >
                            <div className="role-btn-icon">{role.icon}</div>
                            <div className="role-btn-name">{role.name}</div>
                            <div className="role-btn-sub">{role.desc}</div>
                        </div>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Identifiant</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="nom.prenom@univ.ma"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Mot de passe</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={motDePasse}
                            onChange={(e) => setMotDePasse(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <button
                        type="submit"
                        className="btn-login"
                        disabled={loading}
                    >
                        {loading ? "⏳ Connexion..." : "🔓 Se connecter →"}
                    </button>
                </form>

                <div className="login-demo">
                    <p>COMPTES DE DÉMONSTRATION</p>
                    <div className="demo-accounts">
                        <div
                            className="demo-acc"
                            onClick={() => fillDemoAccount('etab', 'bo@example.com', 'bo123')}
                        >
                            🏛️ Bureau Établissement
                        </div>
                        <div
                            className="demo-acc"
                            onClick={() => fillDemoAccount('service', 'responsable@example.com', 'responsable123')}
                        >
                            🔍 Service Présidence
                        </div>
                        <div
                            className="demo-acc"
                            onClick={() => fillDemoAccount('vp', 'vp@example.com', 'vp123')}
                        >
                            ⭐ Vice-Président
                        </div>
                        <div
                            className="demo-acc"
                            onClick={() => fillDemoAccount('bo_pres', 'bo.presidence@example.com', 'bopres123')}
                        >
                            📦 Bureau d'Ordre Présidence
                        </div>
                    </div>
                    <div className="demo-hint">
                        👆 Cliquez sur un compte pour remplir les champs, puis cliquez sur "Se connecter"
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;