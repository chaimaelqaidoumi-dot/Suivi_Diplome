import React from 'react';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h4>📜 DiploTrack</h4>
                    <p>Application de traçabilité et signature électronique des diplômes</p>
                    <p>Université Sultan Moulay Slimane - Beni Mellal</p>
                </div>

                <div className="footer-section">
                    <h5>Liens rapides</h5>
                    <ul>
                        <li><a href="/dashboard">Tableau de bord</a></li>
                        <li><a href="/tracabilite">Traçabilité</a></li>
                        <li><a href="/statistiques">Statistiques</a></li>
                        <li><a href="/aide">Aide</a></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h5>Contact</h5>
                    <ul>
                        <li>📧 contact@usms.ma</li>
                        <li>📞 +212 5 23 48 00 00</li>
                        <li>📍 Université Sultan Moulay Slimane, Beni Mellal</li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h5>Horaires</h5>
                    <ul>
                        <li>Lundi - Jeudi: 8h30 - 17h00</li>
                        <li>Vendredi: 8h30 - 12h30</li>
                        <li>Samedi - Dimanche: Fermé</li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {currentYear} Université Sultan Moulay Slimane. Tous droits réservés.</p>
                <div className="footer-links">
                    <a href="/mentions-legales">Mentions légales</a>
                    <a href="/confidentialite">Confidentialité</a>
                    <a href="/cgu">CGU</a>
                </div>
            </div>

            <style>{`
                .footer {
                    background: linear-gradient(135deg, var(--primary-color), #1a252f);
                    color: var(--white);
                    margin-top: 40px;
                    border-radius: var(--border-radius) var(--border-radius) 0 0;
                }

                .footer-content {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 30px;
                    padding: 40px 30px 30px;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .footer-section h4 {
                    font-size: 18px;
                    margin-bottom: 15px;
                    color: var(--secondary-color);
                }

                .footer-section h5 {
                    font-size: 16px;
                    margin-bottom: 15px;
                    color: var(--light-gray);
                }

                .footer-section p {
                    font-size: 13px;
                    line-height: 1.6;
                    opacity: 0.8;
                    margin-bottom: 8px;
                }

                .footer-section ul {
                    list-style: none;
                    padding: 0;
                }

                .footer-section li {
                    margin-bottom: 8px;
                    font-size: 13px;
                    opacity: 0.8;
                }

                .footer-section a {
                    color: var(--white);
                    text-decoration: none;
                    transition: var(--transition);
                }

                .footer-section a:hover {
                    color: var(--secondary-color);
                    text-decoration: underline;
                }

                .footer-bottom {
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    padding: 20px 30px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 15px;
                    font-size: 12px;
                    opacity: 0.7;
                }

                .footer-links {
                    display: flex;
                    gap: 20px;
                }

                .footer-links a {
                    color: var(--white);
                    text-decoration: none;
                    transition: var(--transition);
                }

                .footer-links a:hover {
                    color: var(--secondary-color);
                    text-decoration: underline;
                }

                @media (max-width: 768px) {
                    .footer-content {
                        grid-template-columns: 1fr;
                        text-align: center;
                        padding: 30px 20px;
                    }

                    .footer-bottom {
                        flex-direction: column;
                        text-align: center;
                    }
                }
            `}</style>
        </footer>
    );
};

export default Footer;