import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TracabiliteDiplome = ({ diplomeId, onClose }) => {
    const [diplome, setDiplome] = useState(null);
    const [historique, setHistorique] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (diplomeId) {
            console.log('Chargement traçabilité pour ID:', diplomeId);
            fetchDiplomeDetails();
            fetchHistorique();
        }
    }, [diplomeId]);

const fetchDiplomes = async () => {
    setLoading(true);
    try {
        const response = await axios.get('http://localhost:8081/api/diplomes');
        console.log('📦 Réponse API VP:', response.data);

        let diplomesData = [];

        if (response.data) {
            if (Array.isArray(response.data)) {
                diplomesData = response.data;
            } else if (response.data.content && Array.isArray(response.data.content)) {
                diplomesData = response.data.content;
            } else if (response.data.diplomes && Array.isArray(response.data.diplomes)) {
                diplomesData = response.data.diplomes;
            } else if (response.data._embedded && response.data._embedded.diplomes) {
                diplomesData = response.data._embedded.diplomes;
            } else {
                for (const key in response.data) {
                    if (Array.isArray(response.data[key])) {
                        diplomesData = response.data[key];
                        console.log(`✅ Trouvé un tableau dans la propriété "${key}"`);
                        break;
                    }
                }
            }
        }

        // ✅ Normaliser les données pour inclure les deux noms de champs
        const normalizedDiplomes = diplomesData.map(d => ({
            ...d,
            // ✅ S'assurer que les deux noms de champs sont disponibles
            dateSignatureVicePresident: d.dateSignatureVP || d.dateSignatureVicePresident || null,
            dateSignatureVP: d.dateSignatureVP || d.dateSignatureVicePresident || null,
            dateArchivage: d.dateArchivage || null,
            dateValidationResponsable: d.dateValidationResponsable || d.dateValidation || null,
            dateDepotEtablissement: d.dateDepotEtablissement || d.dateDepot || null
        }));

        console.log('📊 Diplômes normalisés:', normalizedDiplomes.length);

        // ... reste du code
        previousDiplomesRef.current = normalizedDiplomes;
        setDiplomes(normalizedDiplomes);

    } catch (error) {
        console.error('❌ Erreur lors du chargement des données VP:', error);
        setMessage({ type: 'error', text: '❌ Erreur de connexion à la base de données' });
        setTimeout(() => setMessage({ type: '', text: '' }), 5000);
        setDiplomes([]);
    } finally {
        setLoading(false);
    }
};
    const fetchHistorique = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:8081/api/diplomes/${diplomeId}/historique`);
            console.log('Historique reçu:', response.data);
            setHistorique(response.data || []);
        } catch (error) {
            console.error('Erreur chargement historique:', error);
            setError('Impossible de charger l\'historique');
        } finally {
            setLoading(false);
        }
    };

    // ✅ CALCULER LA DURÉE ENTRE DEUX DATES
    const calculerDuree = (dateDebut, dateFin) => {
        if (!dateDebut || !dateFin) return null;

        try {
            const debut = new Date(dateDebut);
            const fin = new Date(dateFin);

            if (isNaN(debut.getTime()) || isNaN(fin.getTime())) return null;

            const diffMs = fin.getTime() - debut.getTime();
            if (diffMs < 0) return null;

            const jours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const heures = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            const secondes = Math.floor((diffMs % (1000 * 60)) / 1000);

            let resultat = '';
            if (jours > 0) resultat += `${jours}j `;
            if (heures > 0 || jours > 0) resultat += `${heures}h `;
            if (minutes > 0 || heures > 0 || jours > 0) resultat += `${minutes}min `;
            resultat += `${secondes}s`;

            return resultat;
        } catch (e) {
            return null;
        }
    };

    // ✅ FORMATER LA DATE
    const formatDate = (dateString) => {
        if (!dateString) return '⏳ En attente...';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '⏳ En attente...';
            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return '⏳ En attente...';
        }
    };

    // ✅ COULEUR DE LA DURÉE
    const getDureeColor = (duree) => {
        if (!duree) return '#6b7280';

        const jours = parseInt(duree.match(/(\d+)j/)?.[1] || '0');
        const heures = parseInt(duree.match(/(\d+)h/)?.[1] || '0');

        if (jours >= 7) return '#dc2626';
        if (jours >= 3) return '#f59e0b';
        if (heures >= 24) return '#f59e0b';
        return '#10b981';
    };

// 📜 GÉNÉRER L'HISTORIQUE AVEC DURÉES - VERSION CORRIGÉE
const generateHistory = (diplome) => {
    if (!diplome) return [];

    const statusOrder = {
        'DEPOSE_ETABLISSEMENT': 0,
        'EN_VALIDATION': 1,
        'RECU_BO_PRESIDENCE': 2,
        'VALIDE': 3,
        'SIGNE_VP': 4,
        'SIGNE_PRESIDENT': 5,
        'ARCHIVE': 6
    };

    const currentStatus = diplome.statut || 'DEPOSE_ETABLISSEMENT';
    const currentIndex = statusOrder[currentStatus] ?? 0;

    // ✅ Correction : Utiliser les bons noms de champs
    const etapes = [
        {
            label: 'Dépôt du dossier',
            icon: '📝',
            statusRequired: 0,
            getDate: () => diplome.dateDepotEtablissement || diplome.dateDepot || diplome.dateDepot || null,
            getDateFin: () => diplome.dateValidationResponsable || diplome.dateValidation || null
        },
        {
            label: 'Validation par le Service Présidence',
            icon: '✅',
            statusRequired: 1,
            getDate: () => diplome.dateValidationResponsable || diplome.dateValidation || null,
            // ✅ Utiliser dateSignatureVP OU dateSignatureVicePresident
            getDateFin: () => diplome.dateSignatureVP || diplome.dateSignatureVicePresident || null
        },
        {
            label: 'Signature Vice-Président',
            icon: '✍️',
            statusRequired: 2,
            // ✅ Utiliser dateSignatureVP OU dateSignatureVicePresident
            getDate: () => diplome.dateSignatureVP || diplome.dateSignatureVicePresident || null,
            getDateFin: () => diplome.dateArchivage || null
        },
        {
            label: 'Archivage',
            icon: '📦',
            statusRequired: 3,
            getDate: () => diplome.dateArchivage || null,
            getDateFin: () => null
        }
    ];

    return etapes.map((etape, index) => {
        const isCompleted = currentIndex >= etape.statusRequired;
        const dateValue = etape.getDate();
        const dateFinValue = etape.getDateFin();

        const hasDate = dateValue && dateValue !== '' && dateValue !== 'null' && dateValue !== 'undefined';
        const hasDateFin = dateFinValue && dateFinValue !== '' && dateFinValue !== 'null' && dateFinValue !== 'undefined';

        let formattedDate = '⏳ En attente...';
        if (hasDate) {
            try {
                const date = new Date(dateValue);
                if (!isNaN(date.getTime())) {
                    formattedDate = date.toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                } else {
                    formattedDate = dateValue;
                }
            } catch (e) {
                formattedDate = dateValue;
            }
        }

        // ✅ Calculer la durée de l'étape
        let duree = null;
        if (hasDate && hasDateFin) {
            duree = calculerDuree(dateValue, dateFinValue);
        } else if (hasDate && isCompleted) {
            // Si l'étape est terminée mais pas de date de fin, calculer jusqu'à maintenant
            duree = calculerDuree(dateValue, new Date().toISOString());
        }

        // ✅ Pour les étapes non commencées
        if (!hasDate && !isCompleted) {
            duree = '⏳ En attente...';
        }

        const statusText = isCompleted ? '✅ Étape réalisée' : '⏳ En attente de traitement';

        return {
            etape: etape.label,
            icon: etape.icon,
            date: hasDate ? formattedDate : '⏳ En attente...',
            details: statusText,
            responsable: isCompleted ? 'Service compétent' : '-',
            status: isCompleted ? 'completed' : 'pending',
            duree: duree,
            index: index
        };
    });
};

    // ✅ Obtenir l'historique avec durées
    const historiqueAvecDurees = diplome ? generateHistoryWithDurations(diplome) : [];

    return (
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
        }} onClick={onClose}>
            <div style={{
                background: 'white',
                borderRadius: '16px',
                width: '90%',
                maxWidth: '800px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative'
            }} onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 24px',
                    borderBottom: '1px solid #ddd',
                    background: 'linear-gradient(135deg, #2c3e50, #3498db)',
                    color: 'white',
                    borderRadius: '16px 16px 0 0'
                }}>
                    <h3 style={{ margin: 0 }}>📜 Traçabilité avec chronomètre</h3>
                    <button onClick={onClose} style={{
                        background: 'none',
                        border: 'none',
                        color: 'white',
                        fontSize: '24px',
                        cursor: 'pointer'
                    }}>&times;</button>
                </div>

                {/* Body */}
                <div style={{ padding: '24px' }}>
                    {error && (
                        <div style={{
                            padding: '12px',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            background: '#f8d7da',
                            color: '#721c24',
                            textAlign: 'center'
                        }}>
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Informations du diplôme */}
                    {diplome && (
                        <div style={{
                            background: '#f8f9fa',
                            borderRadius: '12px',
                            padding: '20px',
                            marginBottom: '24px'
                        }}>
                            <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>
                                {diplome.prenomLaureat || diplome.etudiantPrenom || ''} {diplome.nomLaureat || diplome.etudiantNom || ''}
                            </h4>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '15px'
                            }}>
                                <div>
                                    <div style={{ fontSize: '12px', color: '#666' }}>N° Dossier</div>
                                    <div style={{ fontWeight: 'bold' }}>{diplome.numeroEnvoiEtablissement || diplome.numeroEnvoi || '-'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: '#666' }}>Établissement</div>
                                    <div style={{ fontWeight: 'bold' }}>{diplome.nomEtablissement || '-'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: '#666' }}>Diplôme</div>
                                    <div style={{ fontWeight: 'bold' }}>{diplome.typeDiplome || '-'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: '#666' }}>Statut</div>
                                    <div>
                                        <span style={{
                                            background: diplome.statut === 'ARCHIVE' ? '#27ae60' :
                                                       diplome.statut === 'SIGNE_VP' ? '#f39c12' : '#3498db',
                                            color: 'white',
                                            padding: '3px 8px',
                                            borderRadius: '12px',
                                            fontSize: '12px'
                                        }}>
                                            {diplome.statut || '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ✅ TABLEAU AVEC DURÉES */}
                    <h4 style={{ marginBottom: '20px', color: '#2c3e50' }}>
                        📊 Historique de traitement avec chronomètre
                    </h4>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p>Chargement de l'historique...</p>
                        </div>
                    ) : historiqueAvecDurees.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                            📭 Aucun historique disponible pour ce diplôme
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                fontSize: '14px'
                            }}>
                                <thead>
                                    <tr style={{
                                        background: '#1e293b',
                                        borderBottom: '2px solid #e4e8f0'
                                    }}>
                                        <th style={{
                                            padding: '14px 16px',
                                            textAlign: 'center',
                                            fontSize: '13px',
                                            fontWeight: '700',
                                            color: '#ffffff'
                                        }}>
                                            ÉTAPE
                                        </th>
                                        <th style={{
                                            padding: '14px 16px',
                                            textAlign: 'center',
                                            fontSize: '13px',
                                            fontWeight: '700',
                                            color: '#ffffff'
                                        }}>
                                            DATE DÉBUT
                                        </th>
                                        <th style={{
                                            padding: '14px 16px',
                                            textAlign: 'center',
                                            fontSize: '13px',
                                            fontWeight: '700',
                                            color: '#ffffff'
                                        }}>
                                            ⏱️ DURÉE
                                        </th>
                                        <th style={{
                                            padding: '14px 16px',
                                            textAlign: 'center',
                                            fontSize: '13px',
                                            fontWeight: '700',
                                            color: '#ffffff'
                                        }}>
                                            STATUT
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historiqueAvecDurees.map((item, idx) => {
                                        const dureeColor = getDureeColor(item.duree);
                                        const isPending = !item.isCompleted;

                                        let bgColor = '#ffffff';
                                        let textColor = '#1e293b';
                                        let statusBg = '#d1fae5';
                                        let statusColor = '#065f46';

                                        if (isPending) {
                                            bgColor = '#fffbeb';
                                            textColor = '#92400e';
                                            statusBg = '#fef3c7';
                                            statusColor = '#92400e';
                                        }

                                        return (
                                            <tr key={idx} style={{
                                                borderBottom: idx < historiqueAvecDurees.length - 1 ? '2px solid #e4e8f0' : 'none',
                                                background: bgColor,
                                                transition: 'background 0.2s'
                                            }}>
                                                <td style={{
                                                    padding: '14px 16px',
                                                    textAlign: 'center',
                                                    fontSize: '14px',
                                                    fontWeight: '600',
                                                    color: textColor
                                                }}>
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        background: isPending ? '#fef3c7' : '#eef2ff',
                                                        color: isPending ? '#92400e' : '#1e40af',
                                                        padding: '6px 14px',
                                                        borderRadius: '20px',
                                                        fontSize: '13px',
                                                        fontWeight: '600'
                                                    }}>
                                                        <span style={{ fontSize: '16px' }}>{item.icon}</span> {item.etape}
                                                    </span>
                                                </td>
                                                <td style={{
                                                    padding: '14px 16px',
                                                    textAlign: 'center',
                                                    fontSize: '14px',
                                                    fontWeight: isPending ? '600' : '500',
                                                    color: textColor
                                                }}>
                                                    {item.date}
                                                </td>
                                                <td style={{
                                                    padding: '14px 16px',
                                                    textAlign: 'center',
                                                    fontSize: '14px',
                                                    fontWeight: '700',
                                                    color: item.duree ? dureeColor : '#d97706'
                                                }}>
                                                    {item.duree ? `⏱️ ${item.duree}` : '⏳ En cours...'}
                                                </td>
                                                <td style={{
                                                    padding: '14px 16px',
                                                    textAlign: 'center'
                                                }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '6px 14px',
                                                        borderRadius: '20px',
                                                        fontSize: '13px',
                                                        fontWeight: '600',
                                                        background: statusBg,
                                                        color: statusColor
                                                    }}>
                                                        {item.details}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* ✅ RÉCAPITULATIF DES DURÉES */}
                    {historiqueAvecDurees.some(item => item.duree) && (
                        <div style={{
                            marginTop: '20px',
                            padding: '16px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #e4e8f0'
                        }}>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>
                                📊 Récapitulatif des durées
                            </div>
                            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                {historiqueAvecDurees.map((item, idx) => {
                                    if (!item.duree) return null;
                                    const color = getDureeColor(item.duree);
                                    return (
                                        <div key={idx} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontSize: '13px'
                                        }}>
                                            <span style={{ fontSize: '16px' }}>{item.icon}</span>
                                            <span style={{ color: '#64748b' }}>{item.etape}:</span>
                                            <span style={{ fontWeight: '600', color: color }}>{item.duree}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    padding: '16px 24px',
                    borderTop: '1px solid #ddd'
                }}>
                    <button onClick={onClose} style={{
                        padding: '10px 20px',
                        background: 'transparent',
                        border: '2px solid #3498db',
                        color: '#3498db',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}>
                        Fermer
                    </button>
                    <button onClick={() => window.print()} style={{
                        padding: '10px 20px',
                        background: '#2c3e50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}>
                        🖨️ Imprimer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TracabiliteDiplome;