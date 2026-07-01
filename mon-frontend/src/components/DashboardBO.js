import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DepotForm from './DepotForm';
import '../styles/dashboard.css';
import AuthService from '../services/AuthService';

const DashboardBO = ({ user, onLogout }) => {
    const [activeMenu, setActiveMenu] = useState('depot');
    const [diplomes, setDiplomes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [selectedDiplome, setSelectedDiplome] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationCount, setNotificationCount] = useState(0);

    // États pour la recherche croisée et dynamique
    const [selectedEtab, setSelectedEtab] = useState('');
    const [selectedTypeDiplome, setSelectedTypeDiplome] = useState('');

    const defaultEtablissementId = user?.etablissementId || null;
    const defaultEtablissementNom = user?.etablissementNom || null;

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

    // ✅ CATALOGUE DES TYPES DE DIPLÔMES PAR ÉTABLISSEMENT
    const catalogueTypesDiplomes = {

        'Faculté des Sciences et Techniques - Béni Mellal': {
            initiale: [
                'DEUST',
                'Licence Sciences et Techniques (LST)',
                'Master Sciences et Techniques (MST)',
                'Cycle Ingénieur',
                'Doctorat'
            ],
            continue: [
                'Licence Professionnelle Universitaire (LPU)',
                'Master Professionnel d’Université (MPU)',
                'Master d’Université Spécialisé (MUS)',
                'Diplôme Universitaire (DU)'
            ]
        },

        'École Supérieure de Technologie - Béni Mellal': {
            initiale: [
                'DUT',
                'Licence Professionnelle (LP)'
            ],
            continue: [
                'Licence d’Université Professionnelle (LUP)',
                'Licence Professionnelle Universitaire (LPU)',
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire'
            ]
        },

        'Faculté Polydisciplinaire - Béni Mellal': {
            initiale: [
                'DEUG',
                'Licence Fondamentale',
                'Licence Professionnelle',
                'Master',
                'Doctorat'
            ],
            continue: [
                'Licence Professionnelle Universitaire (LPU)',
                'Master Professionnel',
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire'
            ]
        },

        'Faculté des Lettres et des Sciences Humaines - Béni Mellal': {
            initiale: [
                'Licence Fondamentale',
                'Master',
                'Doctorat'
            ],
            continue: [
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire',
                'Certificat de Compétences'
            ]
        },

        "Faculté d'Économie et de Gestion - Béni Mellal": {
            initiale: [
                'Licence Fondamentale',
                'Master Fondamental',
                'Master Spécialisé',
                'Doctorat'
            ],
            continue: [
                'Licence Professionnelle Universitaire (LPU)',
                'Master Professionnel',
                'MBA',
                'Diplôme Universitaire (DU)',
                'Certification Professionnelle'
            ]
        },

        'École Nationale de Commerce et de Gestion - Béni Mellal': {
            initiale: [
                'Diplôme ENCG'
            ],
            continue: [
                'MBA',
                'Master Professionnel',
                'Diplôme Universitaire (DU)',
                'Certification Professionnelle'
            ]
        },

        'École Nationale des Sciences Appliquées - Béni Mellal': {
            initiale: [
                'Cycle Préparatoire',
                'Diplôme d’Ingénieur d’État',
                'Master Spécialisé',
                'Doctorat'
            ],
            continue: [
                'Master Professionnel',
                'Master d’Université Spécialisé (MUS)',
                'Diplôme Universitaire (DU)'
            ]
        },

        "École Supérieure de l'Éducation et de la Formation - Béni Mellal": {
            initiale: [
                'Licence en Éducation',
                'Master',
                'Doctorat'
            ],
            continue: [
                'Certificat de Formation Pédagogique',
                'Certificat Universitaire',
                'Diplôme Universitaire (DU)'
            ]
        },

        'Faculté de Médecine et de Pharmacie - Béni Mellal': {
            initiale: [
                'Doctorat en Médecine',
                'Doctorat en Pharmacie',
                'Diplôme de Spécialité Médicale'
            ],
            continue: [
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire'
            ]
        },

        'Faculté Polydisciplinaire - Khouribga': {
            initiale: [
                'DEUG',
                'Licence Fondamentale',
                'Licence Professionnelle',
                'Master',
                'Master Spécialisé',
                'Doctorat'
            ],
            continue: [
                'Licence Professionnelle Universitaire (LPU)',
                'Master Professionnel',
                'Diplôme Universitaire (DU)'
            ]
        },

        'École Nationale des Sciences Appliquées - Khouribga': {
            initiale: [
                'Cycle Préparatoire',
                'Diplôme d’Ingénieur d’État',
                'Master Spécialisé',
                'Doctorat'
            ],
            continue: [
                'Master Professionnel',
                'Master d’Université Spécialisé (MUS)',
                'Diplôme Universitaire (DU)'
            ]
        },

        'École Supérieure de Technologie - Fkih Ben Salah': {
            initiale: [
                'DUT',
                'Licence Professionnelle (LP)'
            ],
            continue: [
                'Licence Professionnelle Universitaire (LPU)',
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire'
            ]
        },

        'École Supérieure de Technologie - Khénifra': {
            initiale: [
                'DUT',
                'Licence Professionnelle (LP)'
            ],
            continue: [
                'Licence Professionnelle Universitaire (LPU)',
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire'
            ]
        }
    };

    // ✅ GÉNÉRER UN ID UNIQUE POUR LES NOTIFICATIONS
    const generateUniqueId = () => {
        return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    };

    // ✅ CHARGER LES NOTIFICATIONS DEPUIS LE LOCALSTORAGE
    const loadNotificationsFromStorage = () => {
        const savedNotifs = localStorage.getItem('bo_notifications');
        if (savedNotifs) {
            try {
                const parsedNotifs = JSON.parse(savedNotifs);
                // Filtrer les doublons
                const uniqueNotifs = [];
                const seenMessages = new Set();
                const seenIds = new Set();

                for (const notif of parsedNotifs) {
                    if (!seenIds.has(notif.id)) {
                        const messageKey = `${notif.message}_${notif.date}`;
                        if (!seenMessages.has(messageKey)) {
                            seenIds.add(notif.id);
                            seenMessages.add(messageKey);
                            uniqueNotifs.push(notif);
                        }
                    }
                }

                // Trier par date (plus récent en premier)
                uniqueNotifs.sort((a, b) => new Date(b.date) - new Date(a.date));

                setNotifications(uniqueNotifs);
                const unread = uniqueNotifs.filter(n => !n.read).length;
                setNotificationCount(unread);

                // Si des doublons ont été supprimés, mettre à jour le localStorage
                if (uniqueNotifs.length !== parsedNotifs.length) {
                    localStorage.setItem('bo_notifications', JSON.stringify(uniqueNotifs));
                }

                return uniqueNotifs;
            } catch (e) {
                console.error('Erreur chargement notifications:', e);
                return [];
            }
        }
        return [];
    };

    // ✅ SAUVEGARDER LES NOTIFICATIONS
    const saveNotificationsToStorage = (notifs) => {
        try {
            // Supprimer les doublons avant de sauvegarder
            const uniqueNotifs = [];
            const seenIds = new Set();
            for (const notif of notifs) {
                if (!seenIds.has(notif.id)) {
                    seenIds.add(notif.id);
                    uniqueNotifs.push(notif);
                }
            }
            localStorage.setItem('bo_notifications', JSON.stringify(uniqueNotifs));
        } catch (e) {
            console.error('Erreur sauvegarde notifications:', e);
        }
    };

    // ✅ FONCTION POUR AJOUTER UNE NOTIFICATION
    const addNotification = (message, icon = '🔔', status = null, diplomeId = null) => {
        const newNotification = {
            id: generateUniqueId(),
            message: message,
            icon: icon,
            date: new Date().toISOString(),
            read: false,
            status: status,
            diplomeId: diplomeId,
            type: status ? 'status_change' : 'general'
        };

        setNotifications(prev => {
            // Vérifier les doublons
            const isDuplicate = prev.some(n =>
                n.message === message &&
                n.status === status &&
                Math.abs(new Date(n.date) - new Date(newNotification.date)) < 5000
            );

            if (isDuplicate) {
                console.log('⚠️ Notification dupliquée ignorée:', message);
                return prev;
            }

            const updated = [newNotification, ...prev];
            saveNotificationsToStorage(updated);
            setNotificationCount(prevCount => prevCount + 1);
            return updated;
        });

        console.log('📝 Nouvelle notification ajoutée:', message);
        return newNotification;
    };

    // ✅ MARQUER UNE NOTIFICATION COMME LUE
    const markNotificationAsRead = (notificationId) => {
        try {
            setNotifications(prev => {
                const updated = prev.map(n =>
                    n.id === notificationId ? { ...n, read: true } : n
                );
                saveNotificationsToStorage(updated);
                const unread = updated.filter(n => !n.read).length;
                setNotificationCount(unread);
                return updated;
            });
        } catch (error) {
            console.error('❌ Erreur marquage notification:', error);
        }
    };

    // ✅ EFFACER LES NOTIFICATIONS LUES
    const clearReadNotifications = () => {
        const readNotifications = notifications.filter(n => n.read);
        if (readNotifications.length === 0) {
            setMessage('Aucune notification lue à supprimer');
            setMessageType('info');
            setTimeout(() => { setMessage(''); setMessageType(''); }, 3000);
            return;
        }

        try {
            const updatedNotifs = notifications.filter(n => !n.read);
            setNotifications(updatedNotifs);
            saveNotificationsToStorage(updatedNotifs);
            const unread = updatedNotifs.filter(n => !n.read).length;
            setNotificationCount(unread);
            setMessage(`${readNotifications.length} notification(s) effacée(s)`);
            setMessageType('success');
            setTimeout(() => { setMessage(''); setMessageType(''); }, 3000);
        } catch (error) {
            console.error('❌ Erreur effacement notifications:', error);
        }
    };

    // ✅ MARQUER TOUTES LES NOTIFICATIONS COMME LUES
    const markAllNotificationsAsRead = () => {
        const unreadNotifications = notifications.filter(n => !n.read);
        if (unreadNotifications.length === 0) {
            setMessage('Aucune notification non lue');
            setMessageType('info');
            setTimeout(() => { setMessage(''); setMessageType(''); }, 3000);
            return;
        }

        try {
            const updatedNotifs = notifications.map(n => ({ ...n, read: true }));
            setNotifications(updatedNotifs);
            setNotificationCount(0);
            saveNotificationsToStorage(updatedNotifs);
            setMessage(`${unreadNotifications.length} notification(s) marquée(s) comme lue(s)`);
            setMessageType('success');
            setTimeout(() => { setMessage(''); setMessageType(''); }, 3000);
        } catch (error) {
            console.error('❌ Erreur marquage toutes notifications:', error);
        }
    };

    // ✅ AJOUTER UNE NOTIFICATION LORS D'UN CHANGEMENT DE STATUT
// ✅ VERSION CORRIGÉE - AJOUT DU CAS ARCHIVE
const addNotificationFromStatusChange = (data) => {
    const { nouveauStatut, nomLaureat, prenomLaureat, typeDiplome, motif, diplomeId } = data || {};

    if (!nouveauStatut) return null;

    let message = '';
    let icon = '';
    const nomComplet = `${prenomLaureat || ''} ${nomLaureat || ''}`.trim() || 'Inconnu';
    const diplomeType = typeDiplome || 'Diplôme';

    switch (nouveauStatut) {
        case 'VALIDE':
            message = `✅ Diplôme validé pour ${nomComplet} (${diplomeType})`;
            icon = '✅';
            break;
        case 'INCOMPLET':
            message = `⚠️ Diplôme rejeté pour ${nomComplet} (${diplomeType})${motif ? ` - Motif: ${motif}` : ''}`;
            icon = '⚠️';
            break;
        case 'ARCHIVE':
            message = `📦 Diplôme archivé pour ${nomComplet} (${diplomeType})`;
            icon = '📦';
            break;
        case 'SIGNE_VP':
            message = `✍️ Diplôme signé par le VP pour ${nomComplet} (${diplomeType})`;
            icon = '✍️';
            break;
        case 'SIGNE_PRESIDENT':
            message = `📜 Diplôme signé par le Président pour ${nomComplet} (${diplomeType})`;
            icon = '📜';
            break;
        default:
            console.log('⚠️ Statut non géré pour notification:', nouveauStatut);
            return null;
    }

    console.log(`📝 Ajout notification: ${message}`);
    return addNotification(message, icon, nouveauStatut, diplomeId);
};
    // ✅ AJOUTER CETTE FONCTION POUR RÉCUPÉRER LES NOTIFICATIONS D'ARCHIVAGE
    const fetchArchivedNotifications = async () => {
        try {
            // Récupérer les diplômes archivés récemment
            const response = await axios.get('http://localhost:8081/api/diplomes?statut=ARCHIVE');
            let archives = [];

            if (Array.isArray(response.data)) {
                archives = response.data;
            } else if (response.data && response.data.content) {
                archives = response.data.content;
            } else if (response.data && response.data.diplomes) {
                archives = response.data.diplomes;
            }

            // Filtrer les archives récentes (dernières 24h)
            const now = new Date();
            const recentArchives = archives.filter(d => {
                const dateArchivage = d.dateArchivage || d.dateArchive || d.updatedAt;
                if (!dateArchivage) return false;
                const diff = (now - new Date(dateArchivage)) / (1000 * 60 * 60); // en heures
                return diff < 24;
            });

            // Ajouter des notifications pour chaque archive récente
            recentArchives.forEach(d => {
                const nomComplet = `${d.prenomLaureat || ''} ${d.nomLaureat || ''}`.trim() || 'Inconnu';
                const diplomeType = d.typeDiplome || 'Diplôme';
                const message = `📦 Diplôme archivé pour ${nomComplet} (${diplomeType})`;

                // Vérifier si la notification existe déjà
                const exists = notifications.some(n =>
                    n.message === message &&
                    n.status === 'ARCHIVE' &&
                    Math.abs(new Date(n.date) - new Date()) < 60000
                );

                if (!exists) {
                    addNotification(message, '📦', 'ARCHIVE', d.id);
                }
            });

        } catch (error) {
            console.error('Erreur récupération archives récentes:', error);
        }
    };

    // ✅ INITIALISATION
    useEffect(() => {
        loadNotificationsFromStorage();

        // Écoute des événements storage (synchronisation inter-onglets)
        const handleStorageChange = (e) => {
            if (e.key === 'bo_notifications') {
                loadNotificationsFromStorage();
            }
            if (e.key === 'diplome_status_change') {
                try {
                    const data = JSON.parse(e.newValue);
                    addNotificationFromStatusChange(data);
                    fetchDiplomes();
                } catch (error) {
                    console.error('Erreur parsing diplome_status_change:', error);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);

        // Écoute des événements personnalisés
        const handleDiplomeStatusChange = (event) => {
            const data = event.detail;
            if (data) {
                addNotificationFromStatusChange(data);
                fetchDiplomes();
            }
        };

        window.addEventListener('diplomeStatusChange', handleDiplomeStatusChange);

        const handleArchiveEvent = (event) => {
                const data = event.detail;
                console.log('📥 Événement d\'archivage reçu:', data);
                if (data) {
                    const notification = {
                        nouveauStatut: 'ARCHIVE',
                        nomLaureat: data.nomLaureat,
                        prenomLaureat: data.prenomLaureat,
                        typeDiplome: data.typeDiplome,
                        diplomeId: data.diplomeId
                    };
                    addNotificationFromStatusChange(notification);
                }
            };

            window.addEventListener('diplomeArchive', handleArchiveEvent);

            return () => {
                window.removeEventListener('storage', handleStorageChange);
                window.removeEventListener('diplomeStatusChange', handleDiplomeStatusChange);
                window.removeEventListener('diplomeArchive', handleArchiveEvent);
        };
    }, []);

    // ✅ EXPOSER LES FONCTIONS AUX AUTRES COMPOSANTS
    useEffect(() => {
        window.addBONotification = addNotification;
        window.addBONotificationFromStatusChange = addNotificationFromStatusChange;
        window.markBONotificationRead = markNotificationAsRead;
        window.clearBONotificationsRead = clearReadNotifications;

        return () => {
            delete window.addBONotification;
            delete window.addBONotificationFromStatusChange;
            delete window.markBONotificationRead;
            delete window.clearBONotificationsRead;
        };
    }, [notifications]);

    // ✅ RÉCUPÉRER LES DIPLÔMES
    useEffect(() => {
        fetchDiplomes();
        return () => {};
    }, []);

    const fetchDiplomes = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8081/api/diplomes');
            let diplomesArray = [];

            if (Array.isArray(response.data)) {
                diplomesArray = response.data;
            } else if (response.data && typeof response.data === 'object') {
                if (response.data.diplomes && Array.isArray(response.data.diplomes)) {
                    diplomesArray = response.data.diplomes;
                } else if (response.data.id) {
                    diplomesArray = [response.data];
                } else {
                    for (const key in response.data) {
                        if (Array.isArray(response.data[key])) {
                            diplomesArray = response.data[key];
                            break;
                        }
                    }
                }
            }

            setDiplomes(diplomesArray);
        } catch (error) {
            console.error('❌ Erreur de chargement des diplômes:', error);
            setDiplomes([]);
            setMessage('Erreur de chargement des données de suivi');
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    const handleEtabChangement = (e) => {
        const value = e.target.value;
        setSelectedEtab(value);
        setSelectedTypeDiplome('');

        // Pour déboguer
        console.log('Établissement sélectionné:', value);
        console.log('Liste des établissements:', etablissements.map(e => e.nom));
    };

    // ✅ FONCTION POUR OBTENIR LES TYPES DE DIPLÔMES DISPONIBLES
    const getTypesDiplomesDisponibles = () => {
        if (selectedEtab && selectedEtab !== '') {
            const types = catalogueTypesDiplomes[selectedEtab];
            if (types && typeof types === 'object' && !Array.isArray(types)) {
                const allTypes = [];
                if (types.initiale && Array.isArray(types.initiale)) {
                    allTypes.push(...types.initiale);
                }
                if (types.continue && Array.isArray(types.continue)) {
                    allTypes.push(...types.continue);
                }
                return allTypes;
            }
            if (Array.isArray(types)) {
                return types;
            }
            return [];
        }
        return [];
    };

const getEtablissementNom = (diplome) => {
    if (!diplome) return '-';

    // 1️⃣ D'abord, essayer de trouver par ID
    const idFields = ['etablissementId', 'idEtablissement', 'etablissement_id'];
    for (const field of idFields) {
        if (diplome[field]) {
            const id = parseInt(diplome[field]);
            if (!isNaN(id)) {
                const etab = etablissements.find(e => e.id === id);
                if (etab) {
                    return etab.nom;
                }
            }
        }
    }

    // 2️⃣ Ensuite, essayer les champs textuels
    const textFields = [
        'etablissement',
        'etablissementNom',
        'nomEtablissement',
        'etablissement_nom',
        'nom_etablissement'
    ];

    for (const field of textFields) {
        if (diplome[field]) {
            if (typeof diplome[field] === 'object' && diplome[field].nom) {
                return diplome[field].nom;
            }
            if (typeof diplome[field] === 'string' && diplome[field].trim()) {
                // Vérifier si c'est un nom d'établissement valide
                const etab = etablissements.find(e => e.nom === diplome[field]);
                if (etab) {
                    return etab.nom;
                }
                return diplome[field];
            }
        }
    }

    // 3️⃣ Valeur par défaut
    return defaultEtablissementNom || 'Établissement non défini';
};

    const getFilteredDiplomes = () => {
        let filtered = Array.isArray(diplomes) ? diplomes : [];

        // Normalisation pour rendre la comparaison robuste
        const normalize = (str) => {
            if (!str) return '';
            return str.toString()
                .toLowerCase()
                .trim()
                .replace(/\s+/g, ' ')
                .replace(/['"]/g, '');
        };

        // Filtrer par établissement
        if (selectedEtab && selectedEtab !== '') {
            const selectedNormalized = normalize(selectedEtab);

            filtered = filtered.filter(d => {
                const etabNom = normalize(getEtablissementNom(d));
                if (!etabNom) return false;
                return etabNom.includes(selectedNormalized) ||
                       selectedNormalized.includes(etabNom);
            });
        }

        // Filtrer par type de diplôme
        if (selectedTypeDiplome && selectedTypeDiplome !== '') {
            const selectedType = normalize(selectedTypeDiplome);
            filtered = filtered.filter(d => {
                const typeDiplome = normalize(d.typeDiplome || '');
                return typeDiplome === selectedType;
            });
        }

        return filtered;
    };

    const getStatusInfo = (statut) => {
        const statusMap = {
            'DEPOSE_ETABLISSEMENT': { text: '📤 Déposé', color: '#8fa3bc', bg: '#eef1f6', label: 'En attente de vérification' },
            'EN_VERIFICATION': { text: '⏳ En vérification', color: '#f39c12', bg: '#fdf3d8', label: 'En cours de vérification' },
            'EN_VALIDATION': { text: '⏳ En vérification', color: '#f39c12', bg: '#fdf3d8', label: 'En cours de vérification' },
            'VALIDE': { text: '✅ Validé', color: '#1a7a4a', bg: '#d6f0e2', label: 'Diplôme validé' },
            'INCOMPLET': { text: '⚠️ Rejeté', color: '#c0392b', bg: '#fde8e6', label: 'Diplôme rejeté' },
            'SIGNE_VP': { text: '✍️ Signé VP', color: '#8e44ad', bg: '#f3e8ff', label: 'Signé par le Vice-Président' },
            'SIGNE_PRESIDENT': { text: '📜 Signé Président', color: '#16a085', bg: '#d5f0ec', label: 'Signé par le Président' },
            'ARCHIVE': { text: '📦 Archivé', color: '#1a7a4a', bg: '#d6f0e2', label: 'Diplôme archivé' },
            'RECU_BO_PRESIDENCE': { text: '📥 Reçu présidence', color: '#1a5cb8', bg: '#ddeaf9', label: 'Reçu à la présidence' },
            'RECU_PRESIDENCE': { text: '📥 Reçu présidence', color: '#1a5cb8', bg: '#ddeaf9', label: 'Reçu à la présidence' }
        };
        return statusMap[statut] || { text: statut || 'En attente', color: '#5a7095', bg: '#eef1f6', label: 'Statut inconnu' };
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Date non disponible';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'Date invalide';
            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return 'Date invalide';
        }
    };

    const handleViewDetails = (diplome) => {
        setSelectedDiplome(diplome);
        setShowDetailsModal(true);
    };

    const colors = {
        primary: '#1a5cb8', primaryDark: '#0d1b2e', gray: '#5a7095', grayLight: '#8fa3bc',
        border: '#ccd7e8', bgLight: '#f5f7fa', white: '#ffffff', success: '#1a7a4a',
        error: '#c0392b', warning: '#f39c12', info: '#3b82f6', sidebarBg: '#0d1b2e'
    };

    // ✅ STYLES CORRIGÉS - Plus de conflit entre border et borderColor
    const styles = {
        container: { display: 'flex', minHeight: '100vh', background: colors.bgLight },
        sidebar: { width: '260px', background: colors.sidebarBg, color: 'white', display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 10 },
        sidebarHeader: { padding: '30px 20px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' },
        sidebarLogo: { width: '50px', height: '50px', background: colors.primary, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' },
        sidebarTitle: { fontSize: '18px', fontWeight: '600' },
        sidebarSubtitle: { fontSize: '13px', color: 'rgba(255,255,255,0.5)' },
        sidebarNav: { flex: 1, padding: '50px 3px' },
        navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 15px', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s', color: 'rgba(255,255,255,0.7)', marginBottom: '4px' },
        navItemActive: { background: colors.primary, color: 'white' },
        sidebarFooter: { padding: '30px', borderTop: '1px solid rgba(255,255,255,0.1)' },
        userInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
        userAvatar: { width: '40px', height: '40px', background: colors.primary, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
        userDetails: { flex: 1 },
        userName: { fontSize: '17px', fontWeight: '600' },
        userRole: { fontSize: '12px', color: 'rgba(255,255,255,0.5)' },
        logoutIcon: { background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '20px' },
        mainContent: { flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column', minHeight: '100vh' },
        contentArea: { padding: '30px', maxWidth: '100%', margin: '0' },
        card: { background: colors.white, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
        cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' },
        sectionTitle: { fontSize: '15px', fontWeight: '600', color: colors.primaryDark, margin: 0 },

        // ✅ Correction : Plus de conflit border/borderColor
        filterContainer: {
            display: 'flex',
            gap: '15px',
            background: '#f8f9fa',
            padding: '15px',
            borderRadius: '10px',
            marginBottom: '20px',
            alignItems: 'center',
            flexWrap: 'wrap',
            border: `1px solid ${colors.border}`
        },
        filterGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
        filterLabel: { fontSize: '12px', fontWeight: '600', color: colors.gray },

        // ✅ Correction : border complet sans conflit
        select: {
            padding: '8px 12px',
            border: `1.5px solid ${colors.border}`,
            borderRadius: '8px',
            fontSize: '13px',
            background: colors.white,
            minWidth: '220px',
            cursor: 'pointer'
        },

        tableWrapper: { overflowX: 'auto' },
        table: { width: '100%', borderCollapse: 'collapse' },
        th: { padding: '12px 16px', textAlign: 'left', background: '#f8f9fa', color: colors.gray, fontSize: '12px', fontWeight: '600', borderBottom: `1px solid ${colors.border}` },
        td: { padding: '12px 16px', textAlign: 'left', borderBottom: `1px solid ${colors.border}`, fontSize: '13px', color: colors.primaryDark, verticalAlign: 'top' },
        statusBadge: { display: 'inline-block', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' },
        motifText: { fontSize: '11px', color: colors.error, marginTop: '5px', fontStyle: 'italic' },
        btnSmall: { padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', border: 'none', marginRight: '6px' },

        // ✅ Correction : border complet
        btnOutline: { background: 'transparent', border: `1.5px solid ${colors.primary}`, color: colors.primary },
        btnDanger: { background: 'transparent', border: `1.5px solid ${colors.error}`, color: colors.error },

        messageBox: { padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' },
        successBox: { backgroundColor: '#d6f0e2', color: colors.success, border: `1px solid ${colors.success}` },
        errorBox: { backgroundColor: '#fde8e6', color: colors.error, border: `1px solid ${colors.error}` },
        infoBox: { backgroundColor: '#dbeafe', color: colors.info, border: `1px solid ${colors.info}` },
        emptyState: { textAlign: 'center', padding: '60px', color: colors.grayLight },
        addButton: { background: colors.primary, color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
        modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
        modalContent: { background: colors.white, borderRadius: '16px', padding: '24px', width: '500px', maxWidth: '90%', maxHeight: '80vh', overflowY: 'auto' },
        modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '10px', borderBottom: `1px solid ${colors.border}` },
        modalTitle: { fontSize: '18px', fontWeight: '600', color: colors.primaryDark, margin: 0 },
        closeBtn: { background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: colors.gray },
        detailRow: { display: 'flex', marginBottom: '12px', borderBottom: '1px solid #f0f0f0', paddingBottom: '8px' },
        detailLabel: { width: '140px', fontWeight: '600', color: colors.gray },
        detailValue: { flex: 1, color: colors.primaryDark },
        notificationBadge: { background: '#ef4444', color: 'white', borderRadius: '50%', padding: '2px 8px', fontSize: '12px', marginLeft: '8px' },

        // ✅ Correction : border complet
        notificationItem: {
            background: 'white',
            padding: '16px',
            borderRadius: '10px',
            border: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            cursor: 'pointer',
            transition: 'all 0.2s'
        },
        // ✅ notificationUnread utilise borderLeft, pas de conflit
        notificationUnread: { borderLeft: '4px solid #1a5cb8', background: '#f0f4ff' },
        notificationRead: { opacity: 0.7 },

        // ✅ Correction : border complet
        markAllBtn: {
            padding: '8px 16px',
            background: 'transparent',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            color: colors.gray,
            transition: 'all 0.2s'
        },
        // ✅ Correction : border complet
        clearBtn: {
            padding: '8px 16px',
            background: 'transparent',
            border: '1px solid #ef4444',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            color: '#ef4444',
            transition: 'all 0.2s'
        },
        actionButtons: { display: 'flex', gap: '10px', flexWrap: 'wrap' }
    };

    const menuItems = [
        { id: 'depot', label: '📤 Déposer un lot' },
        { id: 'suivi', label: '🔍 Suivi des diplômes' },
        { id: 'notifications', label: `🔔 Notifications${notificationCount > 0 ? ` (${notificationCount})` : ''}` }
    ];

    const DetailsModal = () => {
        if (!selectedDiplome) return null;
        const status = getStatusInfo(selectedDiplome.statut);
        const etabNom = getEtablissementNom(selectedDiplome);

        return (
            <div style={styles.modalOverlay} onClick={() => setShowDetailsModal(false)}>
                <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                    <div style={styles.modalHeader}>
                        <h3 style={styles.modalTitle}>📄 Détails du diplôme</h3>
                        <button style={styles.closeBtn} onClick={() => setShowDetailsModal(false)}>×</button>
                    </div>
                    <div style={styles.detailRow}>
                        <div style={styles.detailLabel}>N° Dossier :</div>
                        <div style={styles.detailValue}>
                            <strong>{selectedDiplome.numeroEnvoi || selectedDiplome.numero_envoi || 'N°' + selectedDiplome.id}</strong>
                        </div>
                    </div>
                    <div style={styles.detailRow}>
                        <div style={styles.detailLabel}>Établissement :</div>
                        <div style={styles.detailValue}><strong>{etabNom}</strong></div>
                    </div>
                    <div style={styles.detailRow}>
                        <div style={styles.detailLabel}>CIN / CNE :</div>
                        <div style={styles.detailValue}>
                            <span style={{ color: colors.primary, fontWeight: '500' }}>
                                CIN: {selectedDiplome.cin || '—'} | CNE: {selectedDiplome.cne || '—'}
                            </span>
                        </div>
                    </div>
                    <div style={styles.detailRow}>
                        <div style={styles.detailLabel}>Nom complet :</div>
                        <div style={styles.detailValue}>
                            {selectedDiplome.prenomLaureat || ''} {selectedDiplome.nomLaureat || selectedDiplome.nom_laureat || '-'}
                        </div>
                    </div>
                    <div style={styles.detailRow}>
                        <div style={styles.detailLabel}>Type :</div>
                        <div style={styles.detailValue}>{selectedDiplome.typeDiplome || '-'}</div>
                    </div>
                    <div style={styles.detailRow}>
                        <div style={styles.detailLabel}>Statut :</div>
                        <div style={styles.detailValue}>
                            <span style={{ ...styles.statusBadge, background: status.bg, color: status.color }}>{status.text}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                        <button style={{ ...styles.btnSmall, ...styles.btnOutline }} onClick={() => setShowDetailsModal(false)}>Fermer</button>
                    </div>
                </div>
            </div>
        );
    };

    const SuiviPage = () => {
        const diplomesTraites = getFilteredDiplomes();
        const typesDiplomesDisponibles = getTypesDiplomesDisponibles();

        return (
            <div style={styles.card}>
                <div style={styles.cardHeader}>
                    <h2 style={styles.sectionTitle}>🔍 Suivi des diplômes ({diplomesTraites.length})</h2>
                    <button style={styles.addButton} onClick={() => setActiveMenu('depot')}>+ Nouveau dépôt</button>
                </div>

                <div style={styles.filterContainer}>
                    <div style={styles.filterGroup}>
                        <label style={styles.filterLabel}>Filtrer par Établissement :</label>
                        <select style={styles.select} value={selectedEtab} onChange={handleEtabChangement}>
                            <option value="">— Tous les établissements —</option>
                            {etablissements.map(etab => (
                                <option key={etab.id} value={etab.nom}>
                                    {etab.nom}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={styles.filterGroup}>
                        <label style={styles.filterLabel}>Filtrer par Type de diplôme :</label>
                        <select
                            style={styles.select}
                            value={selectedTypeDiplome}
                            onChange={e => setSelectedTypeDiplome(e.target.value)}
                            disabled={!selectedEtab}
                        >
                            <option value="">— Tous les types de diplômes —</option>
                            {typesDiplomesDisponibles.map((type, i) => (
                                <option key={i} value={type}>{type}</option>
                            ))}
                        </select>
                        {selectedEtab && typesDiplomesDisponibles.length === 0 && (
                            <span style={{ fontSize: '11px', color: colors.warning }}>Aucun type disponible pour cet établissement</span>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>Chargement...</div>
                ) : diplomesTraites.length === 0 ? (
                    <div style={styles.emptyState}>
                        📭 Aucun diplôme trouvé pour ces critères
                        {selectedEtab && (
                            <div style={{ fontSize: '12px', color: colors.gray, marginTop: '10px' }}>
                                Établissement: {selectedEtab}
                                {selectedTypeDiplome && ` | Type: ${selectedTypeDiplome}`}
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={styles.tableWrapper}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>N° DOSSIER</th>
                                    <th style={styles.th}>ÉTABLISSEMENT</th>
                                    <th style={styles.th}>CIN / CNE</th>
                                    <th style={styles.th}>NOM & PRÉNOM</th>
                                    <th style={styles.th}>TYPE</th>
                                    <th style={styles.th}>DATE DÉPÔT</th>
                                    <th style={styles.th}>STATUT</th>
                                    <th style={styles.th}>MOTIF</th>
                                    <th style={styles.th}>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {diplomesTraites.map((d, index) => {
                                    const status = getStatusInfo(d.statut);
                                    const etabNom = getEtablissementNom(d);
                                    const uniqueKey = d.id ? `diplome-${d.id}` : `diplome-idx-${index}`;

                                    return (
                                        <tr key={uniqueKey}>
                                            <td style={styles.td}><strong>{d.numeroEnvoi || `N°${d.id}`}</strong></td>
                                            <td style={styles.td}>{etabNom}</td>
                                            <td style={styles.td}>
                                                <div style={{ color: colors.primary, fontWeight: '500' }}>CIN: {d.cin || '—'}</div>
                                                <div style={{ color: colors.gray, fontSize: '11px' }}>CNE: {d.cne || '—'}</div>
                                            </td>
                                            <td style={styles.td}>{d.nomLaureat} {d.prenomLaureat}</td>
                                            <td style={styles.td}>{d.typeDiplome || '-'}</td>
                                            <td style={styles.td}>{formatDate(d.dateDepotEtablissement || d.dateDepot)}</td>
                                            <td style={styles.td}>
                                                <span style={{ ...styles.statusBadge, background: status.bg, color: status.color }}>
                                                    {status.text}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                {d.motifRejet ?
                                                    <span style={styles.motifText}>{d.motifRejet}</span> :
                                                    <span style={{ color: colors.grayLight }}>—</span>
                                                }
                                            </td>
                                            <td style={styles.td}>
                                                <button style={{ ...styles.btnSmall, ...styles.btnOutline }} onClick={() => handleViewDetails(d)}>
                                                    👁️ Détails
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        );
    };

    const DepotPage = () => (
        <DepotForm
            etablissements={etablissements}
            user={user}
            onSuccess={fetchDiplomes}
            defaultEtablissementId={defaultEtablissementId}
            defaultEtablissementNom={defaultEtablissementNom}
        />
    );

const NotificationsPage = () => {
    const hasUnread = notifications.some(n => !n.read);
    const hasRead = notifications.some(n => n.read);

    return (
        <div style={{ padding: '20px', background: '#f9fafb', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🔔 Notifications récentes
                    {notificationCount > 0 && (
                        <span style={styles.notificationBadge}>{notificationCount}</span>
                    )}
                </h3>
                <div style={styles.actionButtons}>
                    {/* ✅ AJOUTER BOUTON DE RAFRAÎCHISSEMENT */}
                    <button
                        style={{
                            padding: '8px 16px',
                            background: 'transparent',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            color: colors.gray,
                            transition: 'all 0.2s'
                        }}
                        onClick={() => {
                            fetchArchivedNotifications();
                            fetchDiplomes();
                            setMessage('🔄 Notifications rafraîchies');
                            setMessageType('success');
                            setTimeout(() => { setMessage(''); setMessageType(''); }, 3000);
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.background = '#f3f4f6';
                            e.target.style.borderColor = '#1a5cb8';
                            e.target.style.color = '#1a5cb8';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.borderColor = '#e5e7eb';
                            e.target.style.color = colors.gray;
                        }}
                    >
                        🔄 Rafraîchir
                    </button>
                    {hasUnread && (
                        <button style={styles.markAllBtn} onClick={markAllNotificationsAsRead}>
                            ✅ Tout marquer comme lu
                        </button>
                    )}
                    {hasRead && (
                        <button style={styles.clearBtn} onClick={clearReadNotifications}>
                            🗑️ Effacer les notifications lues
                        </button>
                    )}
                </div>
            </div>
                {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: colors.grayLight }}>
                        📭 Aucune notification
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {notifications.map((notif) => {
                            const key = notif.id || `notif_${Math.random()}_${Date.now()}`;
                            return (
                                <div
                                    key={key}
                                    style={{
                                        ...styles.notificationItem,
                                        ...(notif.read ? styles.notificationRead : styles.notificationUnread)
                                    }}
                                    onClick={() => {
                                        if (!notif.read) {
                                            markNotificationAsRead(notif.id);
                                        }
                                    }}
                                >
                                    <span style={{ fontSize: '20px' }}>{notif.icon || '🔔'}</span>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ margin: 0, fontSize: '14px', color: '#374151' }}>{notif.message}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                                            <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                                                {formatDate(notif.date)}
                                            </span>
                                            {notif.status && (
                                                <span style={{ padding: '2px 8px', borderRadius: '12px', background: '#f3f4f6', fontSize: '10px', color: '#6b7280' }}>
                                                    {notif.status}
                                                </span>
                                            )}
                                            {notif.read ? (
                                                <span style={{ padding: '2px 8px', borderRadius: '12px', background: '#d1fae5', fontSize: '10px', color: '#065f46' }}>
                                                    Lu
                                                </span>
                                            ) : (
                                                <span style={{ padding: '2px 8px', borderRadius: '12px', background: '#dbeafe', fontSize: '10px', color: '#1e40af' }}>
                                                    Non lu
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {!notif.read && (
                                        <span style={{ width: '8px', height: '8px', background: '#1a5cb8', borderRadius: '50%', flexShrink: 0 }} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    const renderContent = () => {
        switch (activeMenu) {
            case 'depot': return <DepotPage />;
            case 'suivi': return <SuiviPage />;
            case 'notifications': return <NotificationsPage />;
            default: return <DepotPage />;
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.sidebar}>
                <div style={styles.sidebarHeader}>
                    <div style={styles.sidebarLogo}>
                        <svg width="28" height="28" viewBox="0 0 20 20" fill="white">
                            <path d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"/>
                        </svg>
                    </div>
                    <div style={styles.sidebarTitle}>DiplomaTrack</div>
                    <div style={styles.sidebarSubtitle}>Bureau d'Ordre</div>
                </div>
                <div style={styles.sidebarNav}>
                    {menuItems.map(item => (
                        <div
                            key={item.id}
                            onClick={() => setActiveMenu(item.id)}
                            style={{ ...styles.navItem, ...(activeMenu === item.id ? styles.navItemActive : {}) }}
                        >
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>
                <div style={styles.sidebarFooter}>
                    <div style={styles.userInfo}>
                        <div style={styles.userAvatar}>AB</div>
                        <div style={styles.userDetails}>
                            <div style={styles.userName}>Agent Bureau</div>
                            <div style={styles.userRole}>Bureau d'Ordre</div>
                        </div>
                        <button style={styles.logoutIcon} onClick={onLogout}>←</button>
                    </div>
                </div>
            </div>
            <div style={styles.mainContent}>
                <div style={styles.contentArea}>
                    {message && (
                        <div style={{
                            ...styles.messageBox,
                            ...(messageType === 'success' ? styles.successBox :
                                messageType === 'error' ? styles.errorBox :
                                styles.infoBox)
                        }}>
                            {message}
                        </div>
                    )}
                    {renderContent()}
                </div>
            </div>
            {showDetailsModal && <DetailsModal />}
        </div>
    );
};

export default DashboardBO;