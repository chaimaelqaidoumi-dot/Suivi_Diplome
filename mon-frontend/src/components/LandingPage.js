import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/landing.css';

const LandingPage = () => {
    const navigate = useNavigate();

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="landing-container">
            {/* Navigation */}
            <nav className="landing-nav">
                <div className="nav-logo" onClick={() => scrollToSection('hero')}>
                    <div className="nav-logo-icon">
                        <svg viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div>
                        <div className="nav-logo-title">DiplomaTrack</div>
                        <div className="nav-logo-sub">Gestion des Diplômes</div>
                    </div>
                </div>
                <div className="nav-links">
                    <button className="nav-link" onClick={() => scrollToSection('hero')}>Accueil</button>
                    <button className="nav-link" onClick={() => scrollToSection('circuit')}>Circuit</button>
                    <button className="nav-link" onClick={() => scrollToSection('fonctionnalites')}>Fonctionnalités</button>
                    <button className="nav-link" onClick={() => scrollToSection('securite')}>Sécurité</button>
                    <button className="nav-link" onClick={() => scrollToSection('roles')}>Acteurs</button>
                </div>
                <button className="btn-nav" onClick={() => navigate('/login')}>Se connecter →</button>
            </nav>

            {/* Hero Section */}
            <section className="hero" id="hero">
                <div className="hero-bg"></div>
                <div className="hero-grid"></div>
                <div className="hero-glow"></div>
                <div className="hero-glow2"></div>
                <div className="hero-inner">
                    <div className="hero-content">
                        <div className="hero-tag">
                            <span className="tag-pulse"></span>
                            Système universitaire · Bureau d'ordre
                        </div>
                        <h1>
                            Suivi et traçabilité<br />des <em>diplômes</em><br />en temps réel
                        </h1>
                        <p className="hero-desc">
                            Une application complète pour gérer l'intégralité du circuit des diplômes —
                            de la réception jusqu'à l'archivage sécurisé, avec traçabilité immuable à chaque étape.
                        </p>
                        <div className="hero-btns">
                            <button className="btn-main" onClick={() => navigate('/login')}>
                                <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3z" clipRule="evenodd" />
                                </svg>
                                Se connecter
                            </button>
                            <button className="btn-sec" onClick={() => scrollToSection('circuit')}>
                                Voir le circuit
                                <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                        <div className="hero-kpi">
                            <div><div className="kpi-n">5</div><div className="kpi-l">Étapes de validation</div></div>
                            <div><div className="kpi-n">4</div><div className="kpi-l">Rôles utilisateurs</div></div>
                            <div><div className="kpi-n">SHA-256</div><div className="kpi-l">Intégrité garantie</div></div>
                        </div>
                    </div>
                    <div className="preview">
                        <div className="preview-card">
                            <div className="pc-bar">
                                <div className="pc-dot" style={{ background: '#ff5f57' }}></div>
                                <div className="pc-dot" style={{ background: '#ffbd2e' }}></div>
                                <div className="pc-dot" style={{ background: '#28c840' }}></div>
                                <div className="pc-url">bureau-ordre.univ.ma — Tableau de bord</div>
                            </div>
                            <div className="pc-body">
                                <div className="pc-stats">
                                    <div className="pc-stat"><div className="pc-sn">8</div><div className="pc-sl">Total</div></div>
                                    <div className="pc-stat"><div className="pc-sn" style={{ color: '#d97706' }}>5</div><div className="pc-sl">En circuit</div></div>
                                    <div className="pc-stat"><div className="pc-sn" style={{ color: '#16a34a' }}>2</div><div className="pc-sl">Archivés</div></div>
                                    <div className="pc-stat"><div className="pc-sn" style={{ color: '#dc2626' }}>1</div><div className="pc-sl">À compléter</div></div>
                                </div>
                                <div className="pc-tbl">
                                    <div className="pc-th">
                                        <span>N° Dossier</span>
                                        <span>Lauréat</span>
                                        <span>Type</span>
                                        <span>Statut</span>
                                    </div>
                                    <div className="pc-row">
                                        <span className="p-id">D-2025-001</span>
                                        <span className="p-nm">Youssef Amrani</span>
                                        <span className="p-tp">Licence</span>
                                        <span className="p-b ba">Archivé</span>
                                    </div>
                                    <div className="pc-row">
                                        <span className="p-id">D-2025-004</span>
                                        <span className="p-nm">Leila Benkirane</span>
                                        <span className="p-tp">DEUST</span>
                                        <span className="p-b bv">Autorisation</span>
                                    </div>
                                    <div className="pc-row">
                                        <span className="p-id">D-2025-006</span>
                                        <span className="p-nm">Houda Chraibi</span>
                                        <span className="p-tp">Lic. Pro</span>
                                        <span className="p-b br">Reçu</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Circuit Section - 5 étapes */}
            <section className="circuit-wrap" id="circuit">
                <div className="container">
                    <div className="circuit-header">
                        <div className="stag blue">Circuit de traitement</div>
                        <h2 style={{ textAlign: 'center' }}>5 étapes, de la réception à l'archivage</h2>
                        <p className="sdesc" style={{ margin: '0 auto', textAlign: 'center' }}>
                            Chaque diplôme suit un parcours structuré et tracé. Chaque étape est horodatée et immuable.
                        </p>
                    </div>
                    <div className="steps">
                        <div className="step s1">
                            <div className="step-n">01</div>
                            <div className="step-title">Réception &amp; enregistrement</div>
                            <div className="step-desc">Saisie des métadonnées, bordereau Doyen, numéro automatique</div>
                            <span className="step-actor">Bureau d'ordre établissement</span>
                        </div>
                        <div className="step s2">
                            <div className="step-n">02</div>
                            <div className="step-title">Audit vérification</div>
                            <div className="step-desc">Vérification conformité, décision Validé / À compléter</div>
                            <span className="step-actor">Responsable vérification</span>
                        </div>
                        <div className="step s3">
                            <div className="step-n">03</div>
                            <div className="step-title">Signatures VP &amp; Président</div>
                            <div className="step-desc">Signature physique attestée par l'agent</div>
                            <span className="step-actor">Agent — témoin</span>
                        </div>
                        <div className="step s4">
                            <div className="step-n">04</div>
                            <div className="step-title">Archivage sécurisé</div>
                            <div className="step-desc">Upload scan, hash SHA-256, numéro unique</div>
                            <span className="step-actor">Bureau d'ordre présidence</span>
                        </div>
                        <div className="step s5">
                            <div className="step-n">05</div>
                            <div className="step-title">Envoi établissement</div>
                            <div className="step-desc">Diplôme archivé, notification envoyée</div>
                            <span className="step-actor">Bureau d'ordre établissement</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Fonctionnalités Section */}
            <section className="features-wrap" id="fonctionnalites">
                <div className="container">
                    <div className="stag">Fonctionnalités</div>
                    <h2>Tout ce dont vous avez besoin</h2>
                    <p className="sdesc">Une solution couvrant l'ensemble du cycle de vie des diplômes, de la saisie à l'archivage chiffré.</p>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon" style={{ background: '#ddeaf9' }}>📋</div>
                            <h4>Enregistrement complet</h4>
                            <p>Formulaire structuré avec établissement, type, lauréat, informations du Doyen et numéro de bordereau.</p>
                            <span className="feature-chip">Scénario 1</span>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon" style={{ background: '#f3e8ff' }}>🔍</div>
                            <h4>Vérification par responsable</h4>
                            <p>Chaque responsable vérifie les dossiers de son établissement. Décision : Validé ou Incomplet avec motif.</p>
                            <span className="feature-chip">Scénario 2</span>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon" style={{ background: '#fdf3d8' }}>✍️</div>
                            <h4>Attestation signature manuelle</h4>
                            <p>Le VP et le Président signent physiquement. L'agent atteste sous sa propre identité numérique.</p>
                            <span className="feature-chip">Scénario 3</span>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon" style={{ background: '#d6f0e2' }}>🔒</div>
                            <h4>Archivage SHA-256</h4>
                            <p>Calcul automatique d'une empreinte SHA-256 du scan archivé. Toute altération est détectable.</p>
                            <span className="feature-chip">Scénario 4</span>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon" style={{ background: '#e0f2fe' }}>📊</div>
                            <h4>Tableau de bord</h4>
                            <p>Vue en temps réel : pipeline du circuit, statistiques par statut, dossiers récents.</p>
                            <span className="feature-chip">Dashboard</span>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon" style={{ background: '#fce7f3' }}>🔔</div>
                            <h4>Notifications & alertes</h4>
                            <p>Chaque changement de statut déclenche une notification. Journal d'activité complet.</p>
                            <span className="feature-chip">Temps réel</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sécurité Section */}
            <section className="security-wrap" id="securite">
                <div className="container">
                    <div className="stag green">Sécurité</div>
                    <h2>Données protégées,<br />traçabilité garantie</h2>
                    <p className="sdesc">Chaque diplôme possède une empreinte numérique unique. L'historique de traitement est inaltérable.</p>
                    <div className="security-grid">
                        <div className="security-items">
                            <div className="security-item">
                                <div className="si-icon" style={{ background: '#ddeaf9' }}>🔐</div>
                                <div>
                                    <h4>Authentification sécurisée</h4>
                                    <p>Mot de passe fort, 2FA (TOTP), verrouillage après 5 tentatives, session expirante.</p>
                                </div>
                            </div>
                            <div className="security-item">
                                <div className="si-icon" style={{ background: '#fdf3d8' }}>👥</div>
                                <div>
                                    <h4>Contrôle d'accès par rôles (RBAC)</h4>
                                    <p>Chaque utilisateur accède uniquement aux fonctions de son rôle. Journal de chaque action.</p>
                                </div>
                            </div>
                            <div className="security-item">
                                <div className="si-icon" style={{ background: '#d6f0e2' }}>🔗</div>
                                <div>
                                    <h4>Chaîne de traçabilité immuable</h4>
                                    <p>Chaque événement est lié au précédent par un hash enchaîné (type blockchain).</p>
                                </div>
                            </div>
                            <div className="security-item">
                                <div className="si-icon" style={{ background: '#fce7f3' }}>🔑</div>
                                <div>
                                    <h4>Code chiffré d'authenticité</h4>
                                    <p>Chaque diplôme archivé reçoit un code chiffré unique (AES-256) pour vérifier l'authenticité.</p>
                                </div>
                            </div>
                        </div>
                        <div className="hash-visual">
                            <div className="hash-box">
                                <div className="hash-label">Empreinte SHA-256 — D-2025-001</div>
                                <div className="hash-value">a3f2e1d4c5b6a7f8e9d0c1b2<br />a3f4e5d6c7b8a9f0e1d2c3b4</div>
                                <div className="hash-label">Chaîne de traçabilité</div>
                                <div className="hash-chain">
                                    <div className="hash-event">
                                        <div className="hash-event-label">Étape 1 — Réception</div>
                                        <div className="hash-event-hash">hash: 3d7e2f1a9c4b...</div>
                                        <div className="hash-event-date">15/01/2025 09:14 · Ahmed Benmoussa</div>
                                    </div>
                                    <div className="hash-arrow">↓</div>
                                    <div className="hash-event">
                                        <div className="hash-event-label">Étape 2 — Vérification</div>
                                        <div className="hash-event-hash">hash: 9b4c1e8f...</div>
                                        <div className="hash-event-date">17/01/2025 11:32 · Fatima Z. Alaoui</div>
                                    </div>
                                    <div className="hash-arrow">↓</div>
                                    <div className="hash-event">
                                        <div className="hash-event-label">Étape 3 — Signatures</div>
                                        <div className="hash-event-hash">hash: f2a7d5c3...</div>
                                        <div className="hash-event-date">22/01/2025 14:05 · Agent témoin</div>
                                    </div>
                                    <div className="hash-arrow">↓</div>
                                    <div className="hash-event archived">
                                        <div className="hash-event-label">Étape 4 — Archivé ✓</div>
                                        <div className="hash-event-hash">hash: a3f2e1d4...</div>
                                        <div className="hash-event-date">25/01/2025 10:18 · Intégrité vérifiée</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Acteurs Section */}
            <section className="roles-wrap" id="roles">
                <div className="container">
                    <div className="stag blue">Acteurs du système</div>
                    <h2>4 rôles, des droits précis</h2>
                    <p className="sdesc">Chaque acteur accède uniquement aux fonctionnalités de son rôle. Le principe du moindre privilège est appliqué partout.</p>
                    <div className="roles-grid">
                        <div className="role-card">
                            <div className="role-avatar" style={{ background: '#ddeaf9' }}>🏛️</div>
                            <h4>Bureau d'Ordre Établissement</h4>
                            <p>Dépose les lots de diplômes via le portail. Reçoit les notifications en cas de rejet.</p>
                            <div className="role-perms">
                                <span className="perm">Dépôt des lots de diplômes</span>
                                <span className="perm">Suivi du statut en temps réel</span>
                                <span className="perm">Correction des dossiers incomplets</span>
                            </div>
                        </div>
                        <div className="role-card">
                            <div className="role-avatar" style={{ background: '#f3e8ff' }}>🔍</div>
                            <h4>Responsable de vérification</h4>
                            <p>Vérifie les dossiers de son établissement attribué.</p>
                            <div className="role-perms">
                                <span className="perm">Consultation du diplôme PDF</span>
                                <span className="perm">Validation ou rejet motivé</span>
                                <span className="perm">Transmission vers VP</span>
                            </div>
                        </div>
                        <div className="role-card">
                            <div className="role-avatar" style={{ background: '#fdf3d8' }}>⭐</div>
                            <h4>VP & Président</h4>
                            <p>Signent physiquement les diplômes papier. Leur acte est attesté numériquement.</p>
                            <div className="role-perms">
                                <span className="perm">Signature physique (papier)</span>
                                <span className="perm">Consultation tableau de bord</span>
                                <span className="perm">Suivi des statistiques</span>
                            </div>
                        </div>
                        <div className="role-card">
                            <div className="role-avatar" style={{ background: '#d5f0ec' }}>📦</div>
                            <h4>Bureau d'Ordre Présidence</h4>
                            <p>Réceptionne les dossiers validés, atteste les signatures et archive.</p>
                            <div className="role-perms">
                                <span className="perm">Attestation signatures manuelles</span>
                                <span className="perm">Archivage avec SHA-256</span>
                                <span className="perm">Attribution numéro d'envoi</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer>
                <div className="foot-inner">
                    <span className="foot-brand">DiplomaTrack — Gestion des Diplômes Universitaires</span>
                    <span className="foot-info">Université Sultan Moulay Slimane · Beni Mellal</span>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;