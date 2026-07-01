import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const DashboardPresidence = ({ user, onLogout }) => {
    const [activeMenu, setActiveMenu] = useState('reception');
    const [diplomes, setDiplomes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [selectedDiplome, setSelectedDiplome] = useState(null);
    const [showRecuModal, setShowRecuModal] = useState(false);
    const [showArchiveModal, setShowArchiveModal] = useState(false);
    const [numArrivee, setNumArrivee] = useState('');
    const [archiveForm, setArchiveForm] = useState({
        numeroEnvoiRetourEtablissement: '',
        scanFile: null
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const previousDiplomesRef = useRef([]);
    const notificationIdRef = useRef(0);
    const processedNotificationsRef = useRef(new Set());

    const etablissements = [
        { id: 1, nom: 'Faculté des Sciences et Techniques - Béni Mellal', ville: 'Béni Mellal' },
        { id: 2, nom: 'École Supérieure de Technologie - Béni Mellal', ville: 'Béni Mellal' },
        { id: 3, nom: 'Faculté Polydisciplinaire - Béni Mellal', ville: 'Béni Mellal' },
        { id: 4, nom: 'Faculté des Lettres et des Sciences Humaines - Béni Mellal', ville: 'Béni Mellal' },
        { id: 5, nom: "Faculté d'Économie et de Gestion - Béni Mellal", ville: 'Béni Mellal' },
        { id: 6, nom: 'École Nationale de Commerce et de Gestion - Béni Mellal', ville: 'Béni Mellal' },
        { id: 7, nom: 'École Nationale des Sciences Appliquées - Béni Mellal', ville: 'Béni Mellal' },
        { id: 8, nom: "École Supérieure de l'Éducation et de la Formation - Béni Mellal", ville: 'Béni Mellal' },
        { id: 9, nom: 'Faculté de Médecine et de Pharmacie - Béni Mellal', ville: 'Béni Mellal' },
        { id: 10, nom: 'Faculté Polydisciplinaire - Khouribga', ville: 'Khouribga' },
        { id: 11, nom: 'École Nationale des Sciences Appliquées - Khouribga', ville: 'Khouribga' },
        { id: 12, nom: 'École Supérieure de Technologie - Fkih Ben Salah', ville: 'Fkih Ben Salah' },
        { id: 13, nom: 'École Supérieure de Technologie - Khénifra', ville: 'Khénifra' }
    ];

    const colors = {
        primary: '#1a5cb8',
        primaryDark: '#0d1b2e',
        gray: '#5a7095',
        grayLight: '#8fa3bc',
        border: '#ccd7e8',
        bgLight: '#f5f7fa',
        white: '#ffffff',
        success: '#1a7a4a',
        error: '#c0392b',
        warning: '#f39c12',
        sidebarBg: '#0d1b2e'
    };

    // 📌 CHARGER LES NOTIFICATIONS DEPUIS LOCALSTORAGE
    useEffect(() => {
        const savedNotifications = localStorage.getItem('bo_presidence_notifications');
        if (savedNotifications) {
            try {
                const parsed = JSON.parse(savedNotifications);
                const filteredNotifications = parsed.filter(n =>
                    n.type === 'NOUVEAU_DEPOT'
                );
                setNotifications(filteredNotifications);
                const unread = filteredNotifications.filter(n => !n.read).length;
                setUnreadCount(unread);
                if (filteredNotifications.length > 0) {
                    const maxId = Math.max(...filteredNotifications.map(n => n.id || 0));
                    notificationIdRef.current = maxId + 1;
                }
                filteredNotifications.forEach(n => {
                    if (n.diplomeId) {
                        processedNotificationsRef.current.add(`${n.diplomeId}_NOUVEAU_DEPOT`);
                    }
                });
            } catch (e) {
                console.error('Erreur chargement notifications BO:', e);
            }
        }
    }, []);

    // 📥 RÉCUPÉRER LES DIPLÔMES - UNIQUEMENT AU CHARGEMENT
    useEffect(() => {
        fetchDiplomes();
        return () => {};
    }, []);

    // 🔔 AJOUTER UNE NOTIFICATION (UNIQUEMENT POUR LES NOUVEAUX DÉPÔTS)
    const addNotification = (messageText, diplomeId, diplomeNom) => {
        const notifKey = `${diplomeId}_NOUVEAU_DEPOT`;

        if (processedNotificationsRef.current.has(notifKey)) {
            console.log(`⚠️ Notification déjà traitée: ${notifKey}`);
            return;
        }

        const exists = notifications.some(n =>
            n.diplomeId === diplomeId &&
            n.text === messageText &&
            !n.read
        );

        if (exists) {
            console.log(`⚠️ Notification similaire déjà existante pour diplôme ${diplomeId}`);
            return;
        }

        const saved = localStorage.getItem('bo_presidence_notifications');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const existsInStorage = parsed.some(n =>
                    n.diplomeId === diplomeId &&
                    n.text === messageText &&
                    !n.read &&
                    n.type === 'NOUVEAU_DEPOT'
                );
                if (existsInStorage) {
                    console.log(`⚠️ Notification déjà dans localStorage pour diplôme ${diplomeId}`);
                    return;
                }
            } catch (e) {}
        }

        const newNotif = {
            id: notificationIdRef.current++,
            text: messageText,
            read: false,
            date: new Date().toISOString(),
            diplomeId: diplomeId,
            diplomeNom: diplomeNom,
            type: 'NOUVEAU_DEPOT'
        };

        processedNotificationsRef.current.add(notifKey);
        const updatedNotifs = [newNotif, ...notifications];
        setNotifications(updatedNotifs);
        setUnreadCount(prev => prev + 1);
        localStorage.setItem('bo_presidence_notifications', JSON.stringify(updatedNotifs));

        console.log(`✅ Nouvelle notification de dépôt ajoutée: ${messageText}`);
    };

    // 🔔 AJOUTER UNE NOTIFICATION DE RÉCEPTION
    const addReceptionNotification = (messageText, diplomeId, diplomeNom) => {
        const newNotif = {
            id: notificationIdRef.current++,
            text: messageText,
            read: false,
            date: new Date().toISOString(),
            diplomeId: diplomeId,
            diplomeNom: diplomeNom,
            type: 'RECEPTION'
        };

        const updatedNotifs = [newNotif, ...notifications];
        setNotifications(updatedNotifs);
        setUnreadCount(prev => prev + 1);
        localStorage.setItem('bo_presidence_notifications', JSON.stringify(updatedNotifs));

        console.log(`✅ Notification de réception ajoutée: ${messageText}`);
    };

    // 🔔 MARQUER COMME LU
    const markAsRead = (notifId) => {
        const updatedNotifs = notifications.map(n =>
            n.id === notifId ? { ...n, read: true } : n
        );
        setNotifications(updatedNotifs);
        const unread = updatedNotifs.filter(n => !n.read).length;
        setUnreadCount(unread);
        localStorage.setItem('bo_presidence_notifications', JSON.stringify(updatedNotifs));
    };

    // 🔔 MARQUER TOUT COMME LU
    const markAllAsRead = () => {
        const updatedNotifs = notifications.map(n => ({ ...n, read: true }));
        setNotifications(updatedNotifs);
        setUnreadCount(0);
        localStorage.setItem('bo_presidence_notifications', JSON.stringify(updatedNotifs));
    };

    // 🗑️ EFFACER LES NOTIFICATIONS
    const clearNotifications = () => {
        setNotifications([]);
        setUnreadCount(0);
        processedNotificationsRef.current.clear();
        localStorage.removeItem('bo_presidence_notifications');
    };

    /// ✅ CORRECTION : Utiliser la correspondance EXACTE des IDs du backend
    const getEtablissementNom = (diplome) => {
        if (!diplome) return 'Établissement non spécifié';

        // D'abord, essayer de trouver par ID
        const idFields = ['idEtablissement', 'etablissementId', 'etablissement_id'];
        for (const field of idFields) {
            if (diplome[field]) {
                const id = parseInt(diplome[field]);
                if (!isNaN(id)) {
                    const etab = etablissements.find(e => e.id === id);
                    if (etab) {
                        return etab.nom;
                    }
                    // Fallback si l'ID n'est pas dans la liste
                    const fallbackMap = {
                        1: 'Faculté des Sciences et Techniques - Béni Mellal',
                        2: 'École Supérieure de Technologie - Béni Mellal',
                        3: 'Faculté Polydisciplinaire - Béni Mellal',
                        4: 'Faculté des Lettres et des Sciences Humaines - Béni Mellal',
                        5: "Faculté d'Économie et de Gestion - Béni Mellal",
                        6: 'École Nationale de Commerce et de Gestion - Béni Mellal',
                        7: 'École Nationale des Sciences Appliquées - Béni Mellal',
                        8: "École Supérieure de l'Éducation et de la Formation - Béni Mellal",
                        9: 'Faculté de Médecine et de Pharmacie - Béni Mellal',
                        10: 'Faculté Polydisciplinaire - Khouribga',
                        11: 'École Nationale des Sciences Appliquées - Khouribga',
                        12: 'École Supérieure de Technologie - Fkih Ben Salah',
                        13: 'École Supérieure de Technologie - Khénifra'
                    };
                    if (fallbackMap[id]) {
                        return fallbackMap[id];
                    }
                    return `Établissement (ID: ${id})`;
                }
            }
        }

        // Ensuite, essayer les champs textuels
        const textFields = ['etablissement', 'etablissementNom', 'nomEtablissement', 'etablissement_nom', 'nom_etablissement'];
        for (const field of textFields) {
            if (diplome[field]) {
                if (typeof diplome[field] === 'string' && diplome[field].trim()) {
                    return diplome[field];
                }
                if (typeof diplome[field] === 'object' && diplome[field].nom) {
                    return diplome[field].nom;
                }
            }
        }

        return 'Établissement non spécifié';
    };

    // 🔄 NORMALISER LES STATUTS
    const normalizeStatut = (statut) => {
        if (!statut) return 'DEPOSE_ETABLISSEMENT';
        const statutMapping = {
            'DEPOSE_ETABLISSEMENT': 'DEPOSE_ETABLISSEMENT',
            'DEPOSE': 'DEPOSE_ETABLISSEMENT',
            'EN_ATTENTE': 'DEPOSE_ETABLISSEMENT',
            'EN_VALIDATION': 'EN_VERIFICATION',
            'EN_VERIFICATION': 'EN_VERIFICATION',
            'VALIDE': 'VALIDE',
            'VALIDÉ': 'VALIDE',
            'VALIDER': 'VALIDE',
            'INCOMPLET': 'INCOMPLET',
            'REJETE': 'INCOMPLET',
            'SIGNE_VP': 'SIGNE_VP',
            'SIGNE_PRESIDENT': 'SIGNE_PRESIDENT',
            'ARCHIVE': 'ARCHIVE',
            'ARCHIVÉ': 'ARCHIVE',
            'RECU_BO_PRESIDENCE': 'RECU_BO_PRESIDENCE',
            'CORRIGE_ETABLISSEMENT': 'CORRIGE_ETABLISSEMENT',
            'EN_ATTENTE_SIGNATURE': 'EN_ATTENTE_SIGNATURE',
            'RETOUR_BO_PRESIDENCE': 'RETOUR_BO_PRESIDENCE'
        };
        return statutMapping[statut] || statut;
    };

    // 📥 RÉCUPÉRER LES DIPLÔMES
    const fetchDiplomes = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8081/api/diplomes', {
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                }
            });

            console.log('📋 Données brutes:', response.data);

            let diplomesData = [];

            if (response.data) {
                if (Array.isArray(response.data)) {
                    diplomesData = response.data;
                    console.log('✅ Cas 1: Tableau direct, longueur:', diplomesData.length);
                } else if (response.data.content && Array.isArray(response.data.content)) {
                    diplomesData = response.data.content;
                    console.log('✅ Cas 2: Structure paginée, longueur:', diplomesData.length);
                } else if (response.data.diplomes && Array.isArray(response.data.diplomes)) {
                    diplomesData = response.data.diplomes;
                    console.log('✅ Cas 3: Clé "diplomes", longueur:', diplomesData.length);
                } else if (response.data.data && Array.isArray(response.data.data)) {
                    diplomesData = response.data.data;
                    console.log('✅ Cas 4: Clé "data", longueur:', diplomesData.length);
                } else if (response.data.result && Array.isArray(response.data.result)) {
                    diplomesData = response.data.result;
                    console.log('✅ Cas 5: Clé "result", longueur:', diplomesData.length);
                } else if (typeof response.data === 'object' && response.data !== null) {
                    const values = Object.values(response.data);
                    const arrayValue = values.find(v => Array.isArray(v) && v.length > 0);
                    if (arrayValue) {
                        diplomesData = arrayValue;
                        console.log('✅ Cas 6: Tableau trouvé dans l\'objet, longueur:', diplomesData.length);
                    } else {
                        if (response.data.id) {
                            diplomesData = [response.data];
                            console.log('✅ Cas 7: Objet unique transformé en tableau');
                        } else {
                            console.warn('⚠️ Aucun tableau trouvé dans la réponse');
                            diplomesData = [];
                        }
                    }
                }
            }

            console.log('📊 Nombre de diplômes:', diplomesData.length);

            if (diplomesData.length === 0) {
                console.warn('⚠️ Aucun diplôme trouvé dans les données');
                setDiplomes([]);
                setLoading(false);
                setMessage({ type: 'warning', text: 'Aucun diplôme trouvé dans la base de données' });
                setTimeout(() => setMessage({ type: '', text: '' }), 5000);
                return;
            }

            // ✅ Enrichir les données
            const diplomesEnrichis = diplomesData.map(d => {
                const nomEtablissement = getEtablissementNom(d);

                return {
                    ...d,
                    id: d.id || d._id || Math.random(),
                    nomLaureat: d.nomLaureat || d.etudiantNom || d.nom || 'Non spécifié',
                    prenomLaureat: d.prenomLaureat || d.etudiantPrenom || d.prenom || '',
                    typeDiplome: d.typeDiplome || d.typeDiplôme || d.diplomeType || d.type || 'Non spécifié',
                    nomEtablissement: nomEtablissement,
                    numeroEnvoiEtablissement: d.numeroEnvoiEtablissement || d.numeroEnvoi || d.numero_dossier || `N°${d.id || '?'}`,
                    cin: d.cin || '-',
                    cne: d.cne || '-',
                    statut: normalizeStatut(d.statut || d.status || 'DEPOSE_ETABLISSEMENT'),
                    dateDepotEtablissement: d.dateDepotEtablissement || d.dateDepot || d.createdAt || new Date().toISOString(),
                    numeroEnvoiArriveePresidence: d.numeroEnvoiArriveePresidence || null,
                    numeroEnvoiRetourEtablissement: d.numeroEnvoiRetourEtablissement || null,
                    motifRejet: d.motifRejet || d.motifIncomplet || d.rejectionReason || null
                };
            });

            console.log('✅ Diplômes enrichis:', diplomesEnrichis.length);

            // 🔔 DÉTECTION DES CHANGEMENTS
            const previousIds = previousDiplomesRef.current.map(d => d.id);
            const newDiplomes = diplomesEnrichis.filter(d => !previousIds.includes(d.id));

            // ✅ UNIQUEMENT : NOUVEAU DÉPÔT
            const nouveauxDepots = newDiplomes.filter(d =>
                d.statut === 'DEPOSE_ETABLISSEMENT' ||
                d.statut === 'DEPOSE' ||
                d.statut === 'EN_ATTENTE'
            );

            console.log('📥 Nouveaux dépôts détectés:', nouveauxDepots.length);

            // Ajouter une notification pour chaque nouveau dépôt
            nouveauxDepots.forEach(d => {
                const nomComplet = `${d.prenomLaureat || ''} ${d.nomLaureat || ''}`.trim() || 'Étudiant';
                const message = `📥 Nouveau dépôt de ${nomComplet} (${d.typeDiplome}) - ${d.nomEtablissement}`;
                addNotification(message, d.id, nomComplet);
            });

            // Mise à jour de la référence
            previousDiplomesRef.current = diplomesEnrichis;
            setDiplomes(diplomesEnrichis);

            if (diplomesEnrichis.length === 0) {
                setMessage({ type: 'warning', text: 'Aucun diplôme trouvé' });
            } else {
                setMessage({ type: 'success', text: `${diplomesEnrichis.length} diplôme(s) chargé(s)` });
            }

        } catch (error) {
            console.error('❌ Erreur détaillée:', error);
            setMessage({ type: 'error', text: `Erreur: ${error.message || 'Connexion au serveur'}` });
            setDiplomes([]);
        } finally {
            setLoading(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 5000);
        }
    };

    const triggerMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    };

    const handleRecuClick = (diplome) => {
        setSelectedDiplome(diplome);
        setNumArrivee('');
        setShowRecuModal(true);
        console.log('🏫 Établissement du diplôme sélectionné:', {
            id: diplome.id,
            nomEtablissement: diplome.nomEtablissement,
            etablissement: diplome.etablissement,
            idEtablissement: diplome.idEtablissement
        });
    };

    // ✅ CORRIGÉ : handleArchiver reçoit l'objet diplome
    const handleArchiver = async (diplome) => {
        try {
            await axios.put(`http://localhost:8081/api/diplomes/${diplome.id}/archiver`);

            // ✅ Déclencher la notification avec les données du diplôme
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

            triggerMessage('success', `✅ Diplôme de ${diplome.nomLaureat} ${diplome.prenomLaureat} archivé avec succès`);

            // Rafraîchir la liste
            fetchDiplomes();
        } catch (error) {
            console.error('Erreur lors de l\'archivage:', error);
            triggerMessage('error', '❌ Erreur lors de l\'archivage');
        }
    };

    // ✅ AJOUTÉ : Fonction handleArchiverClick
    const handleArchiverClick = (diplome) => {
        console.log('📦 Archivage du diplôme:', diplome);
        setSelectedDiplome(diplome);
        setArchiveForm({
            numeroEnvoiRetourEtablissement: '',
            scanFile: null
        });
        setShowArchiveModal(true);
    };

    const handleRecuSubmit = async () => {
        if (!numArrivee.trim()) {
            triggerMessage('error', "Le numéro d'envoi d'arrivée est requis");
            return;
        }
        setLoading(true);
        try {
            await axios.put(`http://localhost:8081/api/diplomes/${selectedDiplome.id}/recevoir-bo`, {
                numeroEnvoiArriveePresidence: numArrivee
            });

            const nomComplet = `${selectedDiplome.prenomLaureat || ''} ${selectedDiplome.nomLaureat || ''}`.trim() || 'Étudiant';
            addReceptionNotification(`📥 Réception enregistrée pour ${nomComplet}`, selectedDiplome.id, nomComplet);
            triggerMessage('success', "Arrivée enregistrée avec succès !");
            setShowRecuModal(false);
            fetchDiplomes();
        } catch (error) {
            console.error('Erreur:', error);
            triggerMessage('error', "Erreur lors de l'enregistrement");
        } finally {
            setLoading(false);
        }
    };

    // ✅ CORRIGÉ : handleArchiveSubmit avec un seul événement
    const handleArchiveSubmit = async () => {
        if (!archiveForm.numeroEnvoiRetourEtablissement.trim()) {
            triggerMessage('error', "Le numéro de retour est requis");
            return;
        }

        setLoading(true);
        try {
            // 1. Étape d'upload (si un fichier est sélectionné)
            if (archiveForm.scanFile) {
                const formData = new FormData();
                formData.append('file', archiveForm.scanFile);
                await axios.post(`http://localhost:8081/api/diplomes/${selectedDiplome.id}/upload-pdf`, formData);
            }

            // 2. Étape d'archivage
            await axios.put(`http://localhost:8081/api/diplomes/${selectedDiplome.id}/archiver-bo`, {
                numeroEnvoiRetourEtablissement: archiveForm.numeroEnvoiRetourEtablissement
            });

            // ✅ UN SEUL ÉVÉNEMENT D'ARCHIVAGE
            const event = new CustomEvent('diplomeStatusChange', {
                detail: {
                    nouveauStatut: 'ARCHIVE',
                    nomLaureat: selectedDiplome.nomLaureat,
                    prenomLaureat: selectedDiplome.prenomLaureat,
                    typeDiplome: selectedDiplome.typeDiplome,
                    diplomeId: selectedDiplome.id
                }
            });
            window.dispatchEvent(event);

            triggerMessage('success', "✅ Upload et archivage effectués avec succès !");
            setShowArchiveModal(false);
            fetchDiplomes();
        } catch (error) {
            console.error('Erreur:', error);
            triggerMessage('error', "❌ Erreur lors du traitement");
        } finally {
            setLoading(false);
        }
    };

    // ========== FILTRES ==========
    const safeDiplomes = Array.isArray(diplomes) ? diplomes : [];

    const enAttenteReceptionBO = safeDiplomes.filter(d =>
        d.statut === 'DEPOSE_ETABLISSEMENT' ||
        d.statut === 'CORRIGE_ETABLISSEMENT'
    );

    const enAttenteRetourEtArchivage = safeDiplomes.filter(d =>
        d.statut === 'SIGNE_PRESIDENT' ||
        d.statut === 'SIGNE_VP'
    );

    const archives = safeDiplomes.filter(d => d.statut === 'ARCHIVE');
    const filteredArchives = archives.filter(d =>
        d.nomLaureat?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.prenomLaureat?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.numeroEnvoiEtablissement?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const nouvellesNotifications = notifications.filter(n => n.type === 'NOUVEAU_DEPOT');

    // ✅ Styles (inchangés)
    const styles = {
        container: {
            display: 'flex',
            minHeight: '100vh',
            background: colors.bgLight,
            fontFamily: "'Segoe UI', sans-serif"
        },

        sidebar: {
            width: '260px',
            background: colors.sidebarBg,
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0
        },

        sidebarHeader: {
            padding: '30px 20px',
            textAlign: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.1)'
        },

        sidebarLogo: {
            width: '45px',
            height: '45px',
            background: colors.primary,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
            fontWeight: 'bold',
            fontSize: '20px'
        },

        sidebarTitle: { fontSize: '18px', fontWeight: '600' },
        sidebarSubtitle: { fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' },
        sidebarNav: { flex: 1, padding: '20px 15px' },

        navItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 15px',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            color: 'rgba(255,255,255,0.7)',
            marginBottom: '4px',
            fontSize: '14px'
        },

        navItemActive: {
            background: colors.primary,
            color: 'white',
            fontWeight: '600'
        },

        sidebarFooter: {
            padding: '20px',
            borderTop: '1px solid rgba(255,255,255,0.1)'
        },

        userInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
        },

        userAvatar: {
            width: '36px',
            height: '36px',
            background: colors.primary,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '14px'
        },

        mainContent: {
            flex: 1,
            marginLeft: '260px',
            minWidth: 0
        },

        header: {
            background: colors.white,
            padding: '0 30px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${colors.border}`
        },

        headerTitle: {
            fontSize: '18px',
            fontWeight: '600',
            color: colors.primaryDark
        },

        notificationBtn: {
            position: 'relative',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '20px'
        },

        notificationBadge: {
            position: 'absolute',
            top: '-5px',
            right: '-8px',
            background: colors.error,
            color: 'white',
            borderRadius: '50%',
            minWidth: '18px',
            height: '18px',
            fontSize: '9px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 4px'
        },

        notificationPanel: {
            position: 'absolute',
            top: '55px',
            right: '30px',
            width: '350px',
            background: colors.white,
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            zIndex: 1000,
            maxHeight: '400px',
            overflowY: 'auto',
            border: `1px solid ${colors.border}`,
            padding: '10px'
        },

        contentArea: { padding: '30px' },

        infoBox: {
            background: '#e0f2fe',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            color: '#0369a1',
            fontSize: '13px',
            borderLeft: '4px solid #0284c7'
        },

        sectionTitle: {
            fontSize: '15px',
            fontWeight: '600',
            marginBottom: '15px',
            paddingBottom: '8px',
            borderBottom: `2px solid ${colors.border}`,
            color: colors.primaryDark
        },

        tableWrapper: {
            overflowX: 'auto',
            background: colors.white,
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            marginBottom: '24px'
        },

        table: {
            width: '100%',
            borderCollapse: 'collapse'
        },

        th: {
            padding: '12px 16px',
            textAlign: 'left',
            background: '#f8f9fa',
            color: colors.gray,
            fontSize: '12px',
            fontWeight: '600',
            borderBottom: `1px solid ${colors.border}`
        },

        td: {
            padding: '12px 16px',
            borderBottom: `1px solid ${colors.border}`,
            fontSize: '13px',
            color: colors.primaryDark
        },

        btnSmall: {
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: '500',
            cursor: 'pointer',
            border: 'none'
        },

        modalOverlay: {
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
        },

        modalContent: {
            background: colors.white,
            borderRadius: '16px',
            width: '460px',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
        },

        modalHeader: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
        },

        modalTitle: {
            fontSize: '16px',
            fontWeight: 'bold',
            margin: 0,
            color: colors.primaryDark
        },

        input: {
            width: '100%',
            padding: '10px',
            border: `1.5px solid ${colors.border}`,
            borderRadius: '8px',
            fontSize: '13px',
            outline: 'none',
            boxSizing: 'border-box',
            marginTop: '5px'
        },

        uploadArea: {
            border: `2px dashed ${colors.border}`,
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            cursor: 'pointer',
            margin: '15px 0'
        },

        modalFooter: {
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            marginTop: '20px'
        },

        btnCancel: {
            padding: '8px 16px',
            background: '#e2e8f0',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            color: '#475569'
        },

        btnConfirm: {
            padding: '8px 16px',
            background: colors.primary,
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500'
        },

        searchBar: {
            display: 'flex',
            gap: '12px',
            marginBottom: '20px',
            alignItems: 'center'
        },

        searchInput: {
            padding: '8px 14px',
            border: `1.5px solid ${colors.border}`,
            borderRadius: '8px',
            fontSize: '13px',
            outline: 'none',
            width: '280px'
        },

        badge: {
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: '500',
            display: 'inline-block'
        },

        notificationItem: {
            padding: '10px',
            borderBottom: `1px solid ${colors.border}`,
            fontSize: '12px',
            borderRadius: '8px',
            marginBottom: '4px',
            cursor: 'pointer',
            transition: 'background 0.2s'
        },

        noNotification: {
            textAlign: 'center',
            color: colors.grayLight,
            padding: '20px 10px'
        }
    };

    // 🔔 COMPOSANT NOTIFICATION PANEL
    const NotificationPanel = () => {
        const depotNotifications = notifications.filter(n => n.type === 'NOUVEAU_DEPOT');
        const depotUnreadCount = depotNotifications.filter(n => !n.read).length;

        return (
            <div style={styles.notificationPanel}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0 12px 0',
                    borderBottom: '1px solid ' + colors.border,
                    marginBottom: '8px'
                }}>
                    <span style={{ fontWeight: '600', fontSize: '14px', color: colors.primaryDark }}>
                        📥 Nouveaux dépôts {depotUnreadCount > 0 && `(${depotUnreadCount})`}
                    </span>
                    <div>
                        {depotNotifications.length > 0 && (
                            <>
                                <button
                                    onClick={markAllAsRead}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: colors.primary,
                                        cursor: 'pointer',
                                        fontSize: '11px',
                                        marginRight: '12px',
                                        fontWeight: '500'
                                    }}
                                >
                                    Tout lire
                                </button>
                                <button
                                    onClick={clearNotifications}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: colors.error,
                                        cursor: 'pointer',
                                        fontSize: '11px',
                                        fontWeight: '500'
                                    }}
                                >
                                    Effacer
                                </button>
                            </>
                        )}
                    </div>
                </div>
                {depotNotifications.length === 0 ? (
                    <p style={styles.noNotification}>📭 Aucun nouveau dépôt</p>
                ) : (
                    depotNotifications.map(n => (
                        <div
                            key={n.id}
                            style={{
                                ...styles.notificationItem,
                                background: n.read ? '#ffffff' : '#f0f7ff',
                                borderLeft: n.read ? '3px solid transparent' : `3px solid ${colors.primary}`
                            }}
                            onClick={() => markAsRead(n.id)}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <span style={{ fontSize: '13px', color: colors.primaryDark }}>{n.text}</span>
                                {!n.read && (
                                    <span style={{
                                        color: colors.primary,
                                        fontSize: '9px',
                                        background: '#e6f0ff',
                                        padding: '1px 8px',
                                        borderRadius: '10px',
                                        fontWeight: '600',
                                        marginLeft: '8px',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        Nouveau
                                    </span>
                                )}
                            </div>
                            <div style={{
                                fontSize: '10px',
                                color: colors.grayLight,
                                marginTop: '4px'
                            }}>
                                {new Date(n.date).toLocaleString('fr-FR', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>
        );
    };

    return (
        <div style={styles.container}>
            <div style={styles.sidebar}>
                <div style={styles.sidebarHeader}>
                    <div style={styles.sidebarLogo}>🎓</div>
                    <div style={styles.sidebarTitle}>DiplomaTrack</div>
                    <div style={styles.sidebarSubtitle}>Présidence & Bureau d'Ordre</div>
                </div>
                <div style={styles.sidebarNav}>
                    <div onClick={() => setActiveMenu('reception')} style={{ ...styles.navItem, ...(activeMenu === 'reception' ? styles.navItemActive : {}) }}>
                        📥 <span>Réception (Flux Aller)</span>
                    </div>
                    <div onClick={() => setActiveMenu('retour')} style={{ ...styles.navItem, ...(activeMenu === 'retour' ? styles.navItemActive : {}) }}>
                        📤 <span>Expédition & Envoi</span>
                    </div>
                    <div onClick={() => setActiveMenu('archives')} style={{ ...styles.navItem, ...(activeMenu === 'archives' ? styles.navItemActive : {}) }}>
                        🗄️ <span>Registre des Archives</span>
                    </div>
                </div>
                <div style={styles.sidebarFooter}>
                    <div style={styles.userInfo}>
                        <div style={styles.userAvatar}>SI</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', fontWeight: '600' }}>{user?.username || 'Sara Idrissi'}</div>
                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Agent Bureau d'Ordre</div>
                        </div>
                        <button onClick={onLogout} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}> ← </button>
                    </div>
                </div>
            </div>

            <div style={styles.mainContent}>
                <div style={styles.header}>
                    <div style={styles.headerTitle}>Gestion de Traçabilité de la Présidence</div>
                    <div style={{ position: 'relative' }}>
                        <button style={styles.notificationBtn} onClick={() => setShowNotifications(!showNotifications)}>
                            🔔
                            {nouvellesNotifications.filter(n => !n.read).length > 0 && (
                                <span style={styles.notificationBadge}>
                                    {nouvellesNotifications.filter(n => !n.read).length > 99 ? '99+' : nouvellesNotifications.filter(n => !n.read).length}
                                </span>
                            )}
                        </button>
                        {showNotifications && <NotificationPanel />}
                    </div>
                </div>

                <div style={styles.contentArea}>
                    {message.text && (
                        <div style={{
                            padding: '12px',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            background: message.type === 'success' ? '#d1fae5' : message.type === 'error' ? '#fde8e6' : '#fef3c7',
                            color: message.type === 'success' ? colors.success : message.type === 'error' ? colors.error : '#92400e',
                            border: '1px solid ' + (message.type === 'success' ? '#10b981' : message.type === 'error' ? '#ef4444' : '#f59e0b')
                        }}>
                            {message.text}
                        </div>
                    )}

                    {activeMenu === 'reception' && (
                        <div>
                            <div style={styles.infoBox}>📥 Réceptionnez les lots arrivant des établissements. Les nouveaux dépôts sont automatiquement détectés.</div>
                            <div style={styles.sectionTitle}>En attente d'enregistrement ({enAttenteReceptionBO.length})</div>
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>ÉTABLISSEMENT</th>
                                            <th style={styles.th}>N° ENVOI</th>
                                            <th style={styles.th}>LAURÉAT</th>
                                            <th style={styles.th}>TYPE</th>
                                            <th style={styles.th}>STATUT</th>
                                            <th style={styles.th}>ACTION</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enAttenteReceptionBO.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: colors.grayLight }}>Aucun dépôt en attente</td>
                                            </tr>
                                        ) : (
                                            enAttenteReceptionBO.map((d) => (
                                                <tr key={d.id}>
                                                    <td style={styles.td}>{d.nomEtablissement}</td>
                                                    <td style={styles.td}>{d.numeroEnvoiEtablissement}</td>
                                                    <td style={styles.td}>{d.nomLaureat} {d.prenomLaureat}</td>
                                                    <td style={styles.td}>{d.typeDiplome}</td>
                                                    <td style={styles.td}>
                                                        <span style={{ ...styles.badge, background: '#fef3c7', color: '#92400e' }}>
                                                            {d.statut}
                                                        </span>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <button style={{ ...styles.btnSmall, background: colors.primary, color: 'white' }} onClick={() => handleRecuClick(d)}>📥 Enregistrer</button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeMenu === 'retour' && (
                        <div>
                            <div style={styles.infoBox}>📤 Générez le numéro d'envoi de retour pour les diplômes signés.</div>
                            <div style={styles.sectionTitle}>En attente de renvoi ({enAttenteRetourEtArchivage.length})</div>
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>LAURÉAT</th>
                                            <th style={styles.th}>ÉTABLISSEMENT</th>
                                            <th style={styles.th}>TYPE</th>
                                            <th style={styles.th}>STATUT</th>
                                            <th style={styles.th}>ACTION</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enAttenteRetourEtArchivage.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: colors.grayLight }}>Aucun dossier prêt</td>
                                            </tr>
                                        ) : (
                                            enAttenteRetourEtArchivage.map((d) => (
                                                <tr key={d.id}>
                                                    <td style={styles.td}>{d.nomLaureat} {d.prenomLaureat}</td>
                                                    <td style={styles.td}>{d.nomEtablissement}</td>
                                                    <td style={styles.td}>{d.typeDiplome}</td>
                                                    <td style={styles.td}>
                                                        <span style={{ ...styles.badge, background: '#dbeafe', color: '#1e40af' }}>
                                                            {d.statut}
                                                        </span>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <button
                                                            style={{ ...styles.btnSmall, background: colors.success, color: 'white' }}
                                                            onClick={() => handleArchiverClick(d)}
                                                        >
                                                            📦 Archiver
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeMenu === 'archives' && (
                        <div>
                            <div style={styles.searchBar}>
                                <input type="text" style={styles.searchInput} placeholder="🔍 Rechercher par nom ou numéro..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                                <span style={{ color: colors.gray, fontSize: '13px' }}>{filteredArchives.length} élément(s)</span>
                            </div>
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>LAURÉAT</th>
                                            <th style={styles.th}>ÉTABLISSEMENT</th>
                                            <th style={styles.th}>TYPE</th>
                                            <th style={styles.th}>STATUT</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredArchives.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: colors.grayLight }}>Aucune archive trouvée</td>
                                            </tr>
                                        ) : (
                                            filteredArchives.map((d) => (
                                                <tr key={d.id}>
                                                    <td style={styles.td}>{d.nomLaureat} {d.prenomLaureat}</td>
                                                    <td style={styles.td}>{d.nomEtablissement}</td>
                                                    <td style={styles.td}>{d.typeDiplome}</td>
                                                    <td style={styles.td}>
                                                        <span style={{ ...styles.badge, background: '#d1fae5', color: '#065f46' }}>
                                                            📦 ARCHIVE
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {showRecuModal && (
                <div style={styles.modalOverlay} onClick={() => setShowRecuModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>📥 Enregistrer l'arrivée</h3>
                            <button onClick={() => setShowRecuModal(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>×</button>
                        </div>
                        <p style={{ fontSize: '13px', color: colors.gray }}>Numéro d'arrivée pour <strong>{selectedDiplome?.nomEtablissement}</strong></p>
                        <input type="text" style={styles.input} placeholder="Ex: ARR-PRES-2026-XXXX" value={numArrivee} onChange={(e) => setNumArrivee(e.target.value)} />
                        <div style={styles.modalFooter}>
                            <button onClick={() => setShowRecuModal(false)} style={styles.btnCancel}>Annuler</button>
                            <button onClick={handleRecuSubmit} style={styles.btnConfirm} disabled={loading}>Enregistrer</button>
                        </div>
                    </div>
                </div>
            )}

            {showArchiveModal && (
                <div style={styles.modalOverlay} onClick={() => setShowArchiveModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>📦 Archiver {selectedDiplome?.nomLaureat}</h3>
                            <button onClick={() => setShowArchiveModal(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>×</button>
                        </div>
                        <p style={{ fontSize: '13px', color: colors.gray }}>Numéro de retour pour <strong>{selectedDiplome?.nomEtablissement}</strong></p>

                        <input type="text" style={styles.input} placeholder="Ex: RETOUR-2026-XXXX" value={archiveForm.numeroEnvoiRetourEtablissement} onChange={(e) => setArchiveForm({...archiveForm, numeroEnvoiRetourEtablissement: e.target.value})} />
                        <div style={styles.uploadArea}>
                            <label htmlFor="file-upload" style={{ cursor: 'pointer' }}>
                                {archiveForm.scanFile ? archiveForm.scanFile.name : "Cliquez pour sélectionner le fichier signé"}
                            </label>
                            <input
                                id="file-upload"
                                type="file"
                                style={{ display: 'none' }}
                                onChange={(e) => setArchiveForm({...archiveForm, scanFile: e.target.files[0]})}
                            />
                        </div>
                        <div style={styles.modalFooter}>
                            <button onClick={() => setShowArchiveModal(false)} style={styles.btnCancel}>Annuler</button>
                            <button onClick={handleArchiveSubmit} style={{ ...styles.btnConfirm, background: colors.success }} disabled={loading}>Archiver</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPresidence;