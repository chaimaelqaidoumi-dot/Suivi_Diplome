import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ArchivagePresidence = ({ user }) => {
    const [step1Diplomes, setStep1Diplomes] = useState([]);
    const [step2Diplomes, setStep2Diplomes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchDiplomes();
    }, []);

    const fetchDiplomes = async () => {
        setLoading(true);
        try {
            const res1 = await axios.get('http://localhost:8081/api/diplomes/attente-signature');
            setStep1Diplomes(res1.data);
            const res2 = await axios.get('http://localhost:8081/api/diplomes/attente-archivage');
            setStep2Diplomes(res2.data);
        } catch (error) {
            console.error('Erreur chargement:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleValiderSignatureElectronique = async (id) => {
        setLoading(true);
        try {
            await axios.put(`http://localhost:8081/api/diplomes/${id}/valider-signature-electronique`);
            setMessage('✅ Signature électronique validée avec succès');
            fetchDiplomes();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('❌ Erreur lors de la validation');
        } finally {
            setLoading(false);
        }
    };

    const handleArchiver = async (diplome) => {
        setLoading(true);
        try {
            // 1. Appel API d'archivage (adaptez l'URL selon votre backend)
            await axios.put(`http://localhost:8081/api/diplomes/${diplome.id}/archiver`);

            // 2. Déclenchement de l'événement pour notifier le DashboardBO
            const event = new CustomEvent('diplomeStatusChange', {
                detail: {
                    nouveauStatut: 'ARCHIVE',
                    nomLaureat: diplome.nomLaureat,
                    prenomLaureat: diplome.prenomLaureat,
                    typeDiplome: diplome.typeDiplome,
                    diplomeId: diplome.id
                }
            });
            window.dispatchEvent(event);

            setMessage('✅ Diplôme archivé avec succès');
            fetchDiplomes(); // Rafraîchir la liste
        } catch (error) {
            setMessage('❌ Erreur lors de l\'archivage');
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: { padding: '20px', background: '#f5f7fa', minHeight: '100vh' },
        table: { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden' },
        th: { padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', fontSize: '12px', color: '#5a7095' },
        td: { padding: '12px', borderBottom: '1px solid #eee', fontSize: '13px', color: '#0d1b2e' },
        btnPrimary: { padding: '8px 16px', background: '#1a5cb8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
        btnSuccess: { padding: '8px 16px', background: '#1a7a4a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
        msgBox: { padding: '12px', background: '#d6f0e2', color: '#1a7a4a', marginBottom: '15px', borderRadius: '6px' }
    };

    return (
        <div style={styles.container}>
            <h1>Archivage — Présidence</h1>

            {message && <div style={styles.msgBox}>{message}</div>}

            <h3>Étape 1 — Signature Électronique</h3>
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>N° DOSSIER</th>
                        <th style={styles.th}>LAURÉAT</th>
                        <th style={styles.th}>ÉTABLISSEMENT</th>
                        <th style={styles.th}>ACTION</th>
                    </tr>
                </thead>
                <tbody>
                    {step1Diplomes.map(d => (
                        <tr key={d.id}>
                            <td style={styles.td}>{d.numeroEnvoiEtablissement}</td>
                            <td style={styles.td}>{d.nomLaureat} {d.prenomLaureat}</td>
                            <td style={styles.td}>{d.nomEtablissement}</td>
                            <td style={styles.td}>
                                <button style={styles.btnPrimary} onClick={() => handleValiderSignatureElectronique(d.id)}>
                                    ✅ Valider
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <h3 style={{ marginTop: '40px' }}>Étape 2 — Archivage</h3>
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>N° DOSSIER</th>
                        <th style={styles.th}>LAURÉAT</th>
                        <th style={styles.th}>ACTION</th>
                    </tr>
                </thead>
                <tbody>
                    {step2Diplomes.map(d => (
                        <tr key={d.id}>
                            <td style={styles.td}>{d.numeroEnvoiEtablissement}</td>
                            <td style={styles.td}>{d.nomLaureat}</td>
                            <td style={styles.td}>
                                <button style={styles.btnSuccess}>📦 Archiver</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ArchivagePresidence;