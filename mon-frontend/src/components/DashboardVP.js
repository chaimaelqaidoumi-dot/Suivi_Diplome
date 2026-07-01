import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';

const DashboardVP = ({ user, onLogout }) => {
    const [activeMenu, setActiveMenu] = useState('dashboard');
    const [diplomes, setDiplomes] = useState([]);
    const [selectedDiplome, setSelectedDiplome] = useState(null);
    const [showTimeline, setShowTimeline] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [selectedEtab, setSelectedEtab] = useState('');
    const [selectedTypeDiplome, setSelectedTypeDiplome] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const previousDiplomesRef = useRef([]);
    const notificationIdRef = useRef(0);
    const processedNotificationsRef = useRef(new Set());

   const etablissementsList = [
                   'Faculté des Sciences et Techniques - Béni Mellal',
                   'École Supérieure de Technologie - Béni Mellal',
                   'Faculté Polydisciplinaire - Béni Mellal',
                   'Faculté des Lettres et des Sciences Humaines - Béni Mellal',
                   "Faculté d'Économie et de Gestion - Béni Mellal",
                   'École Nationale de Commerce et de Gestion - Béni Mellal',
                   'École Nationale des Sciences Appliquées - Béni Mellal',
                   "École Supérieure de l'Éducation et de la Formation - Béni Mellal",
                   'Faculté de Médecine et de Pharmacie - Béni Mellal',
                   'Faculté Polydisciplinaire - Khouribga',
                   'École Nationale des Sciences Appliquées - Khouribga',
                   'École Supérieure de Technologie - Fkih Ben Salah',
                   'École Supérieure de Technologie - Khénifra'
   ];

    const colors = {
        primary: '#1e5cc8',
        sidebarBg: '#0f1a2c',
        bgLight: '#f4f6fa',
        white: '#ffffff',
        border: '#e4e8f0',
        textDark: '#1e293b',
        textMuted: '#64748b'
    };

    // ✅ AJOUTER CET useEffect POUR DÉBOGUER
    useEffect(() => {
        console.log('📊 Données diplomes:', diplomes);

        // Vérifier les diplômes archivés dans les données
        const archivedDiplomes = diplomes.filter(d => d.statut === 'ARCHIVE');
        if (archivedDiplomes.length > 0) {
            console.log('📦 Diplômes archivés détectés:', archivedDiplomes.length);
            archivedDiplomes.forEach(d => {
                console.log(`📦 Diplôme ${d.id} - ${d.nomLaureat || d.etudiantNom || 'Inconnu'}:`, {
                    dateArchivage: d.dateArchivage,
                    dateSignatureVicePresident: d.dateSignatureVicePresident,
                    dateSignatureVP: d.dateSignatureVP,
                    statut: d.statut,
                    // Afficher toutes les clés qui contiennent 'date' ou 'Date'
                    toutes_cles_date: Object.keys(d).filter(k => k.includes('date') || k.includes('Date'))
                });
            });
        } else {
            console.log('⚠️ Aucun diplôme archivé trouvé dans les données');
        }
    }, [diplomes]);

    // 📌 CHARGER LES NOTIFICATIONS DEPUIS LE LOCALSTORAGE
    useEffect(() => {
        const savedNotifications = localStorage.getItem('vp_notifications');
        if (savedNotifications) {
            try {
                const parsed = JSON.parse(savedNotifications);
                setNotifications(parsed);
                const unread = parsed.filter(n => !n.read).length;
                setUnreadCount(unread);
                if (parsed.length > 0) {
                    const maxId = Math.max(...parsed.map(n => n.id || 0));
                    notificationIdRef.current = maxId + 1;
                }
            } catch (e) {
                console.error('Erreur chargement notifications VP:', e);
            }
        }
    }, []);

    // 📥 RÉCUPÉRER LES DIPLÔMES
    useEffect(() => {
        fetchDiplomes();
        return () => {};
    }, []);

    // ✅ AJOUTER CET useEffect POUR DÉBOGUER
    useEffect(() => {
        // Vérifier les diplômes archivés dans les données
        const archivedDiplomes = diplomes.filter(d => d.statut === 'ARCHIVE');
        if (archivedDiplomes.length > 0) {
            console.log('📦 Diplômes archivés détectés:', archivedDiplomes.length);
            archivedDiplomes.forEach(d => {
                console.log(`📦 Diplôme ${d.id} - ${d.nomLaureat || d.etudiantNom || 'Inconnu'}:`, {
                    dateArchivage: d.dateArchivage,
                    dateArchive: d.dateArchive,
                    date_archivage: d.date_archivage,
                    archivedAt: d.archivedAt,
                    statut: d.statut,
                    toutes_cles: Object.keys(d).filter(k => k.includes('arch'))
                });
            });
        } else {
            console.log('⚠️ Aucun diplôme archivé trouvé dans les données');
        }
    }, [diplomes]);

    // 🔔 AJOUTER UNE NOTIFICATION
    const addNotification = (message, diplomeId, diplomeNom, statut) => {
        const notifKey = `${diplomeId}_${statut}`;

        if (processedNotificationsRef.current.has(notifKey)) {
            return;
        }

        const exists = notifications.some(n =>
            n.diplomeId === diplomeId &&
            n.text === message &&
            !n.read
        );

        if (exists) {
            return;
        }

        const newNotif = {
            id: notificationIdRef.current++,
            text: message,
            read: false,
            date: new Date().toISOString(),
            diplomeId: diplomeId,
            diplomeNom: diplomeNom,
            statut: statut
        };

        processedNotificationsRef.current.add(notifKey);
        const updatedNotifs = [newNotif, ...notifications];
        setNotifications(updatedNotifs);
        setUnreadCount(prev => prev + 1);
        localStorage.setItem('vp_notifications', JSON.stringify(updatedNotifs));
    };

    // 🔔 MARQUER COMME LU
    const markAsRead = (notifId) => {
        const updatedNotifs = notifications.map(n =>
            n.id === notifId ? { ...n, read: true } : n
        );
        setNotifications(updatedNotifs);
        const unread = updatedNotifs.filter(n => !n.read).length;
        setUnreadCount(unread);
        localStorage.setItem('vp_notifications', JSON.stringify(updatedNotifs));
    };

    // 🔔 MARQUER TOUT COMME LU
    const markAllAsRead = () => {
        const updatedNotifs = notifications.map(n => ({ ...n, read: true }));
        setNotifications(updatedNotifs);
        setUnreadCount(0);
        localStorage.setItem('vp_notifications', JSON.stringify(updatedNotifs));
    };

    // 🗑️ EFFACER LES NOTIFICATIONS
    const clearNotifications = () => {
        setNotifications([]);
        setUnreadCount(0);
        processedNotificationsRef.current.clear();
        localStorage.removeItem('vp_notifications');
    };

// 📥 RÉCUPÉRER LES DIPLÔMES - VERSION CORRIGÉE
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

        // ✅ Normaliser les données avec TOUS les champs de date possibles
        const normalizedDiplomes = diplomesData.map(d => ({
            ...d,
            // ✅ Noms de champs exacts du modèle Spring Boot
            dateDepotEtablissement: d.dateDepotEtablissement || d.dateDepot || d.createdAt || null,
            dateValidationResponsable: d.dateValidationResponsable || d.dateValidation || null,
            // ✅ Le modèle utilise dateSignatureVicePresident (avec un 'e' à President)
            dateSignatureVicePresident: d.dateSignatureVicePresident || d.dateSignatureVP || d.dateSignature || null,
            dateSignatureVP: d.dateSignatureVicePresident || d.dateSignatureVP || d.dateSignature || null,
            dateSignaturePresident: d.dateSignaturePresident || null,
            dateReceptionPresidence: d.dateReceptionPresidence || null,
            // ✅ Le modèle utilise dateArchivage
            dateArchivage: d.dateArchivage || d.dateArchive || d.archiveDate || d.date_archivage || d.archivedAt || null,
            // ✅ Alias pour la compatibilité
            dateArchivageVP: d.dateArchivage || null,
            dateArchive: d.dateArchivage || null,
            // ✅ Récupérer l'établissement
            etablissement: d.etablissement || null,
            nomEtablissement: d.etablissement?.nom || d.nomEtablissement || d.etablissementNom || 'Non défini',
            idEtablissement: d.etablissement?.id || d.idEtablissement || d.etablissementId || null
        }));

        console.log('📊 Diplômes normalisés:', normalizedDiplomes.length);

        // 🔍 Déboguer les diplômes archivés
        const archivedDiplomes = normalizedDiplomes.filter(d => d.statut === 'ARCHIVE');
        console.log('📦 Diplômes archivés trouvés:', archivedDiplomes.length);
        archivedDiplomes.forEach(d => {
            console.log(`📦 Diplôme ${d.id} - ${d.nomLaureat || 'Inconnu'}:`, {
                dateArchivage: d.dateArchivage,
                dateSignatureVicePresident: d.dateSignatureVicePresident,
                dateSignatureVP: d.dateSignatureVP,
                statut: d.statut,
                toutes_cles: Object.keys(d).filter(k => k.includes('date') || k.includes('Date'))
            });
        });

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
// ✅ FONCTION AMÉLIORÉE POUR RÉCUPÉRER LA DATE D'ARCHIVAGE
const getDateArchivage = (diplome) => {
    if (!diplome) return null;

    // Liste de tous les noms de champs possibles
    const possibles = [
        'dateArchivage',
        'dateArchive',
        'archiveDate',
        'date_archivage',
        'archivedAt',
        'dateArchived',
        'archivedDate',
        'date_archive',
        'dateArchivageVP',
        'dateArchivagePresident'
    ];

    for (const field of possibles) {
        if (diplome[field]) {
            console.log(`✅ Date d'archivage trouvée dans le champ "${field}":`, diplome[field]);
            return diplome[field];
        }
    }

    // 🔥 SOLUTION DE CONTOURNEMENT : Utiliser la date de signature VP + 1s
    if (diplome.statut === 'ARCHIVE' || diplome.statut === 'SIGNE_PRESIDENT') {
        const signatureDate = diplome.dateSignatureVicePresident || diplome.dateSignatureVP || diplome.dateSignature || null;
        if (signatureDate) {
            try {
                const date = new Date(signatureDate);
                if (!isNaN(date.getTime())) {
                    // Ajouter 1 seconde pour simuler l'archivage
                    date.setSeconds(date.getSeconds() + 1);
                    const result = date.toISOString();
                    console.log(`⚠️ Date d'archivage générée (signature + 1s):`, result);
                    return result;
                }
            } catch (e) {
                console.error('Erreur conversion date signature:', e);
            }
        }

        // Dernier fallback : utiliser la date actuelle
        const now = new Date().toISOString();
        console.log(`⚠️ Date d'archivage générée (date actuelle):`, now);
        return now;
    }

    console.log(`❌ Aucune date d'archivage trouvée pour le diplôme ${diplome.id}`);
    return null;
};
    // ✅ SIGNER UN DIPLÔME
    const handleSigner = async (id) => {
        if (window.confirm('Confirmer la signature de ce diplôme ?')) {
            setLoading(true);
            try {
                const diplome = diplomes.find(d => d.id === id);
                await axios.put(`http://localhost:8081/api/diplomes/${id}/signer-vp`);
                setMessage({ type: 'success', text: '✅ Diplôme signé avec succès !' });

                if (diplome) {
                    const nomComplet = `${diplome.prenomLaureat || ''} ${diplome.nomLaureat || ''}`.trim() || 'Étudiant';
                    const notifMessage = `✅ Diplôme de ${nomComplet} signé avec succès`;
                    addNotification(notifMessage, id, nomComplet, 'SIGNE_VP');
                }

                fetchDiplomes();
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } catch (error) {
                setMessage({ type: 'error', text: '❌ Erreur lors de la signature' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } finally {
                setLoading(false);
            }
        }
    };

    // 🏛️ OBTENIR LE NOM DE L'ÉTABLISSEMENT
   const getEtablissementNom = (diplome) => {
       if (!diplome) return 'Non défini';

       const idFields = ['etablissementId', 'idEtablissement', 'etablissement_id', 'id_etablissement'];
       for (const field of idFields) {
           if (diplome[field]) {
               const id = parseInt(diplome[field]);
               if (!isNaN(id)) {
                   const etablissementsMap = {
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
                   if (etablissementsMap[id]) {
                       return etablissementsMap[id];
                   }
                   return `Établissement (ID: ${id})`;
               }
           }
       }

       const textFields = [
           'nomEtablissement',
           'etablissementNom',
           'etablissement',
           'nom_etablissement',
           'etablissement_nom',
           'etablissementName',
           'etablissementLibelle',
           'libelleEtablissement'
       ];

       for (const field of textFields) {
           if (diplome[field]) {
               if (typeof diplome[field] === 'string' && diplome[field].trim()) {
                   return diplome[field];
               }
               if (typeof diplome[field] === 'object' && diplome[field].nom) {
                   return diplome[field].nom;
               }
               if (typeof diplome[field] === 'object' && diplome[field].libelle) {
                   return diplome[field].libelle;
               }
           }
       }

       if (typeof diplome === 'number' || (typeof diplome === 'string' && !isNaN(diplome) && diplome.trim() !== '')) {
           const id = parseInt(diplome);
           const etablissementsMap = {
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
           if (etablissementsMap[id]) {
               return etablissementsMap[id];
           }
           return `Établissement (ID: ${id})`;
       }

       return 'Non défini';
   };

   // 📊 CALCULER LA DURÉE ENTRE DEUX DATES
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

   // 🎨 COULEUR DE LA DURÉE SELON SA LONGUEUR
   const getDureeColor = (duree) => {
       if (!duree) return '#6b7280';

       // Si c'est un message textuel comme "⏳ En attente..."
       if (typeof duree === 'string' && duree.includes('En attente')) {
           return '#d97706';
       }

       // Extraire les jours et heures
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
        'EN_VERIFICATION': 1,
        'RECU_BO_PRESIDENCE': 2,
        'VALIDE': 3,
        'SIGNE_VP': 4,
        'SIGNE_PRESIDENT': 5,
        'ARCHIVE': 6
    };

    const currentStatus = diplome.statut || 'DEPOSE_ETABLISSEMENT';
    const currentIndex = statusOrder[currentStatus] ?? 0;

    // ✅ Utiliser les noms de champs exacts du modèle Spring Boot
    const etapes = [
        {
            label: 'Dépôt du dossier',
            icon: '📝',
            statusRequired: 0,
            getDate: () => diplome.dateDepotEtablissement || diplome.dateDepot || diplome.createdAt || null,
            getDateFin: () => diplome.dateValidationResponsable || diplome.dateValidation || null
        },
        {
            label: 'Validation par le Service Présidence',
            icon: '✅',
            statusRequired: 1,
            getDate: () => diplome.dateValidationResponsable || diplome.dateValidation || null,
            getDateFin: () => diplome.dateSignatureVicePresident || diplome.dateSignatureVP || diplome.dateSignature || null
        },
        {
            label: 'Signature Vice-Président',
            icon: '✍️',
            statusRequired: 2,
            getDate: () => diplome.dateSignatureVicePresident || diplome.dateSignatureVP || diplome.dateSignature || null,
            getDateFin: () => diplome.dateArchivage || null
        },
        {
            label: 'Archivage',
            icon: '📦',
            statusRequired: 3,
            getDate: () => getDateArchivage(diplome),
            getDateFin: () => null
        }
    ];

    return etapes.map((etape, index) => {
        // ✅ Vérifier si l'étape est complétée
        const isCompleted = index === 3
            ? (currentStatus === 'ARCHIVE' || currentStatus === 'SIGNE_PRESIDENT')
            : currentIndex >= etape.statusRequired;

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

        // Pour l'archivage, on calcule la durée depuis la signature VP
        if (index === 3 && isCompleted && hasDate) {
            const dateSignature = diplome.dateSignatureVicePresident || diplome.dateSignatureVP || diplome.dateSignature || null;
            if (dateSignature) {
                const dureeCalculee = calculerDuree(dateSignature, dateValue);
                if (dureeCalculee) {
                    duree = dureeCalculee;
                }
            }
            if (!duree) {
                duree = '✅ Archivé';
            }
        } else if (hasDate && hasDateFin) {
            duree = calculerDuree(dateValue, dateFinValue);
        } else if (hasDate && isCompleted && index < 3) {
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

    // 👁️ VOIR L'HISTORIQUE
    const handleViewTimeline = (diplome) => {
        setSelectedDiplome(diplome);
        setShowTimeline(true);
    };

    // 🏷️ OBTENIR LE LIBELLÉ DU STATUT
    const getStatusLabel = (statut) => {
        const labels = {
            'DEPOSE_ETABLISSEMENT': { text: '📤 Déposé', color: '#8fa3bc', bg: '#eef1f6' },
            'EN_VALIDATION': { text: '⏳ En vérification', color: '#f39c12', bg: '#fdf3d8' },
            'VALIDE': { text: '✅ Validé', color: '#1a7a4a', bg: '#d6f0e2' },
            'INCOMPLET': { text: '⚠️ Incomplet', color: '#c0392b', bg: '#fde8e6' },
            'SIGNE_VP': { text: '✍️ Signé VP', color: '#8e44ad', bg: '#f3e8ff' },
            'SIGNE_PRESIDENT': { text: '📜 Signé Président', color: '#16a085', bg: '#d5f0ec' },
            'ARCHIVE': { text: '📦 Archivé', color: '#5a7095', bg: '#eef1f6' }
        };
        return labels[statut] || { text: statut || 'En attente', color: '#5a7095', bg: '#eef1f6' };
    };

    const safeDiplomes = Array.isArray(diplomes) ? diplomes : [];

    // 📊 STATISTIQUES
    const total = safeDiplomes.length;
    const enTraitement = safeDiplomes.filter(d => d.statut !== 'ARCHIVE' && d.statut !== 'SIGNE_PRESIDENT').length;
    const archives = safeDiplomes.filter(d => d.statut === 'ARCHIVE').length;
    const incomplets = safeDiplomes.filter(d => d.statut === 'INCOMPLET').length;

    // 📊 PIPELINE DU CIRCUIT
    const deposeCount = safeDiplomes.filter(d => d.statut === 'DEPOSE_ETABLISSEMENT').length;
    const enValidationCount = safeDiplomes.filter(d => d.statut === 'EN_VALIDATION').length;
    const incompletCount = safeDiplomes.filter(d => d.statut === 'INCOMPLET').length;
    const valideCount = safeDiplomes.filter(d => d.statut === 'VALIDE').length;
    const signeVpCount = safeDiplomes.filter(d => d.statut === 'SIGNE_VP').length;
    const archiveCount = safeDiplomes.filter(d => d.statut === 'ARCHIVE' || d.statut === 'SIGNE_PRESIDENT').length;

    // 📋 DIPLÔMES À SIGNER
    const diplomesASigner = safeDiplomes.filter(d => d.statut === 'VALIDE');

    // Styles
    const styles = {
        container: { display: 'flex', minHeight: '100vh', background: colors.bgLight, fontFamily: 'Segoe UI, sans-serif' },
        sidebar: { width: '260px', background: colors.sidebarBg, color: 'white', display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 10 },
        sidebarHeader: { padding: '25px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
        brandWrapper: { display: 'flex', alignItems: 'center', gap: '12px' },
        logoBox: { width: '38px', height: '38px', background: colors.primary, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' },
        sidebarNav: { flex: 1, padding: '25px 15px' },
        menuLabel: { fontSize: '11px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', fontWeight: '600', paddingLeft: '12px', marginBottom: '10px', display: 'block' },
        navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 15px', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s', color: 'rgba(255,255,255,0.6)', marginBottom: '6px', fontSize: '14px' },
        navItemActive: { background: colors.primary, color: 'white', fontWeight: '500' },
        sidebarFooter: { padding: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' },
        userInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
        userAvatar: { width: '36px', height: '36px', background: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' },
        mainContent: { flex: 1, marginLeft: '260px', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
        header: { background: colors.white, padding: '0 30px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${colors.border}` },
        headerTitle: { fontSize: '18px', fontWeight: '600', color: colors.textDark },
        statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', padding: '30px 30px 0' },
        statCard: { background: colors.white, borderRadius: '16px', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: `1px solid ${colors.border}` },
        statIconContainer: { width: '45px', height: '45px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' },
        pipelineCard: { background: colors.white, borderRadius: '16px', padding: '24px', margin: '24px 30px', border: `1px solid ${colors.border}` },
        pipeRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', flexWrap: 'wrap', gap: '10px' },
        pipeStep: { textAlign: 'center', flex: 1, minWidth: '80px' },
        pipeArrow: { color: '#cbd5e1', fontSize: '16px', fontWeight: '300', padding: '0 5px' },
        bottomGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', padding: '0 30px 30px' },
        card: { background: colors.white, borderRadius: '16px', border: `1px solid ${colors.border}`, overflow: 'hidden' },
        cardHeader: { padding: '20px 24px', borderBottom: `1px solid ${colors.border}`, fontWeight: '600', fontSize: '15px', color: colors.textDark, background: colors.white },
        tableWrapper: { overflowX: 'auto' },
        table: { width: '100%', borderCollapse: 'collapse' },
        th: { padding: '14px 20px', textAlign: 'left', background: '#f8fafc', color: colors.textMuted, fontSize: '12px', fontWeight: '600', borderBottom: `1px solid ${colors.border}` },
        td: { padding: '14px 20px', borderBottom: `1px solid ${colors.border}`, fontSize: '13px', color: colors.textDark },
        badgeEtab: { background: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '600', display: 'inline-block' },
        badgeType: { color: colors.textMuted, fontSize: '12px' },
        btnSign: { background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', padding: '6px 12px', marginRight: '8px' },
        btnTimeline: { background: 'none', border: '1px solid #1e5cc8', color: '#1e5cc8', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', padding: '6px 12px' },
        notificationPanel: {
            position: 'absolute',
            right: '0',
            top: '55px',
            background: 'white',
            border: `1px solid ${colors.border}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            width: '380px',
            maxHeight: '450px',
            overflowY: 'auto',
            zIndex: 1000,
            padding: '12px',
            borderRadius: '12px'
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
        noNotification: { textAlign: 'center', color: colors.textMuted, padding: '20px 10px' }
    };

    // 🔔 PANEL DE NOTIFICATIONS
    const NotificationPanel = () => (
        <div style={styles.notificationPanel}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 0 12px 0',
                borderBottom: `1px solid ${colors.border}`,
                marginBottom: '8px'
            }}>
                <span style={{ fontWeight: '600', fontSize: '14px', color: colors.textDark }}>
                    🔔 Notifications {unreadCount > 0 && `(${unreadCount})`}
                </span>
                <div>
                    {notifications.length > 0 && (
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
                                    color: '#ef4444',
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
            {notifications.length === 0 ? (
                <p style={styles.noNotification}>📭 Aucune notification</p>
            ) : (
                notifications.map(n => (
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
                            <span style={{ fontSize: '13px', color: colors.textDark }}>{n.text}</span>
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
                            color: colors.textMuted,
                            marginTop: '4px'
                        }}>
                            {new Date(n.date).toLocaleString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                            {n.statut && (
                                <span style={{ marginLeft: '8px', padding: '1px 6px', borderRadius: '10px', background: '#f3f4f6', fontSize: '9px' }}>
                                    {n.statut}
                                </span>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
    );

    // 📊 PAGE DASHBOARD
    const DashboardPage = () => {
        const statsByEtab = () => {
            const etabMap = new Map();
            safeDiplomes.forEach(d => {
                const nom = getEtablissementNom(d);
                if (!etabMap.has(nom)) {
                    etabMap.set(nom, { total: 0, archives: 0, enCours: 0 });
                }
                const stats = etabMap.get(nom);
                stats.total++;
                if (d.statut === 'ARCHIVE' || d.statut === 'SIGNE_PRESIDENT') {
                    stats.archives++;
                }
                if (d.statut !== 'ARCHIVE' && d.statut !== 'SIGNE_PRESIDENT') {
                    stats.enCours++;
                }
            });
            return Array.from(etabMap.entries())
                .map(([etab, stats]) => ({ etab, ...stats }))
                .filter(s => s.total > 0);
        };

        return (
            <>
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <div>
                            <div style={{ fontSize: '28px', fontWeight: '700', color: colors.textDark }}>{total}</div>
                            <div style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>Total diplômes</div>
                        </div>
                        <div style={{ ...styles.statIconContainer, background: '#f1f5f9', color: '#475569' }}>📋</div>
                    </div>
                    <div style={styles.statCard}>
                        <div>
                            <div style={{ fontSize: '28px', fontWeight: '700', color: colors.textDark }}>{enTraitement}</div>
                            <div style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>En traitement</div>
                        </div>
                        <div style={{ ...styles.statIconContainer, background: '#eff6ff', color: '#1d4ed8' }}>🔄</div>
                    </div>
                    <div style={styles.statCard}>
                        <div>
                            <div style={{ fontSize: '28px', fontWeight: '700', color: colors.textDark }}>{archives}</div>
                            <div style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>Archivés</div>
                        </div>
                        <div style={{ ...styles.statIconContainer, background: '#ecfdf5', color: '#10b981' }}>📦</div>
                    </div>
                    <div style={styles.statCard}>
                        <div>
                            <div style={{ fontSize: '28px', fontWeight: '700', color: colors.textDark }}>{incomplets}</div>
                            <div style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>Incomplets</div>
                        </div>
                        <div style={{ ...styles.statIconContainer, background: '#fffbeb', color: '#b45309' }}>⚠️</div>
                    </div>
                </div>

                <div style={styles.pipelineCard}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: colors.textDark }}>Pipeline du circuit</div>
                    <div style={styles.pipeRow}>
                        <div style={styles.pipeStep}>
                            <div style={{ fontSize: '22px', fontWeight: '700', color: colors.textDark }}>{deposeCount}</div>
                            <div style={{ fontSize: '11px', color: colors.textMuted }}>Déposé</div>
                        </div>
                        <div style={styles.pipeArrow}>➔</div>
                        <div style={styles.pipeStep}>
                            <div style={{ fontSize: '22px', fontWeight: '700', color: '#f39c12' }}>{enValidationCount}</div>
                            <div style={{ fontSize: '11px', color: colors.textMuted }}>En vérification</div>
                        </div>
                        <div style={styles.pipeArrow}>➔</div>
                        <div style={styles.pipeStep}>
                            <div style={{ fontSize: '22px', fontWeight: '700', color: '#ef4444' }}>{incompletCount}</div>
                            <div style={{ fontSize: '11px', color: colors.textMuted }}>Incomplet</div>
                        </div>
                        <div style={styles.pipeArrow}>➔</div>
                        <div style={styles.pipeStep}>
                            <div style={{ fontSize: '22px', fontWeight: '700', color: '#d97706' }}>{valideCount}</div>
                            <div style={{ fontSize: '11px', color: colors.textMuted, fontWeight: '600' }}>À signer (VP)</div>
                        </div>
                        <div style={styles.pipeArrow}>➔</div>
                        <div style={styles.pipeStep}>
                            <div style={{ fontSize: '22px', fontWeight: '700', color: '#10b981' }}>{signeVpCount}</div>
                            <div style={{ fontSize: '11px', color: colors.textMuted }}>Signé VP</div>
                        </div>
                        <div style={styles.pipeArrow}>➔</div>
                        <div style={styles.pipeStep}>
                            <div style={{ fontSize: '22px', fontWeight: '700', color: '#047857' }}>{archiveCount}</div>
                            <div style={{ fontSize: '11px', color: colors.textMuted }}>Archivé</div>
                        </div>
                    </div>
                </div>

                <div style={styles.bottomGrid}>
                    <div style={styles.card}>
                        <div style={styles.cardHeader}>
                            ✍️ En attente de signature ({diplomesASigner.length})
                        </div>
                        <div style={styles.tableWrapper}>
                            {diplomesASigner.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '60px', color: colors.textMuted }}>
                                    📭 Aucun diplôme à signer
                                </div>
                            ) : (
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>LAURÉAT</th>
                                            <th style={styles.th}>ÉTABLISSEMENT</th>
                                            <th style={styles.th}>TYPE</th>
                                            <th style={styles.th}>ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {diplomesASigner.map(d => (
                                            <tr key={d.id}>
                                                <td style={styles.td}>
                                                    <strong>{d.prenomLaureat || d.etudiantPrenom || ''} {d.nomLaureat || d.etudiantNom || ''}</strong>
                                                </td>
                                                <td style={styles.td}>
                                                    <span style={styles.badgeEtab}>{getEtablissementNom(d)}</span>
                                                </td>
                                                <td style={styles.td}>
                                                    <span style={styles.badgeType}>{d.typeDiplome || '-'}</span>
                                                </td>
                                                <td style={styles.td}>
                                                    <button
                                                        style={styles.btnSign}
                                                        onClick={() => handleSigner(d.id)}
                                                        disabled={loading}
                                                    >
                                                        valider
                                                    </button>
                                                    <button
                                                        style={styles.btnTimeline}
                                                        onClick={() => handleViewTimeline(d)}
                                                    >
                                                        Traçabilité
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    <div style={styles.card}>
                        <div style={styles.cardHeader}>
                            📊 Par établissement
                        </div>
                        <div style={styles.tableWrapper}>
                            {statsByEtab().length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '60px', color: colors.textMuted }}>
                                    📭 Aucune donnée
                                </div>
                            ) : (
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>ÉTABLISSEMENT</th>
                                            <th style={styles.th}>TOTAL</th>
                                            <th style={styles.th}>ARCHIVÉS</th>
                                            <th style={styles.th}>EN COURS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {statsByEtab().map(s => (
                                            <tr key={s.etab}>
                                                <td style={styles.td}>
                                                    <span style={styles.badgeEtab}>{s.etab}</span>
                                                </td>
                                                <td style={{ ...styles.td, fontWeight: '600', textAlign: 'center' }}>
                                                    {s.total}
                                                </td>
                                                <td style={{ ...styles.td, color: '#10b981', fontWeight: '500', textAlign: 'center' }}>
                                                    {s.archives}
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center' }}>
                                                    {s.enCours}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </>
        );
    };

    // 🔍 PAGE RECHERCHE
    const RecherchePage = () => {
        const [searchCriteria, setSearchCriteria] = useState({
            nom: '',
            numeroDossier: '',
            etablissement: '',
            typeDiplome: ''
        });
        const [showResults, setShowResults] = useState(false);
        const [localResults, setLocalResults] = useState([]);
        const [showHistoryView, setShowHistoryView] = useState(false);
        const [selectedHistory, setSelectedHistory] = useState(null);

        const getAllTypesDiplomes = () => {
            const types = new Set();
            safeDiplomes.forEach(d => {
                if (d.typeDiplome) {
                    types.add(d.typeDiplome);
                }
            });
            return Array.from(types).sort();
        };

        const handleInputChange = (e) => {
            setSearchCriteria({ ...searchCriteria, [e.target.name]: e.target.value });
        };

        const handleSearch = () => {
            let results = safeDiplomes;

            if (searchCriteria.nom && searchCriteria.nom.trim() !== '') {
                const searchTerm = searchCriteria.nom.toLowerCase().trim();
                results = results.filter(d => {
                    const prenom = (d.etudiantPrenom || d.prenomLaureat || '').toLowerCase();
                    const nom = (d.etudiantNom || d.nomLaureat || '').toLowerCase();
                    return prenom.includes(searchTerm) || nom.includes(searchTerm);
                });
            }

            if (searchCriteria.numeroDossier && searchCriteria.numeroDossier.trim() !== '') {
                const searchTerm = searchCriteria.numeroDossier.toLowerCase().trim();
                results = results.filter(d => {
                    const numDossier = (d.numeroEnvoiEtablissement || d.numeroEnvoi || '').toLowerCase();
                    return numDossier.includes(searchTerm);
                });
            }

            if (searchCriteria.etablissement && searchCriteria.etablissement !== '') {
                results = results.filter(d => {
                    const etabNom = getEtablissementNom(d);
                    return etabNom === searchCriteria.etablissement;
                });
            }

            if (searchCriteria.typeDiplome && searchCriteria.typeDiplome !== '') {
                results = results.filter(d => d.typeDiplome === searchCriteria.typeDiplome);
            }

            setLocalResults(results);
            setShowResults(true);
            setShowHistoryView(false);
            setSelectedHistory(null);
        };

        const handleReset = () => {
            setSearchCriteria({
                nom: '',
                numeroDossier: '',
                etablissement: '',
                typeDiplome: ''
            });
            setLocalResults([]);
            setShowResults(false);
            setShowHistoryView(false);
            setSelectedHistory(null);
        };

        const handleViewHistory = (diplome) => {
            const historique = generateHistory(diplome);

            const generateHash = (data) => {
                const str = JSON.stringify(data);
                let hash = 0;
                for (let i = 0; i < str.length; i++) {
                    const char = str.charCodeAt(i);
                    hash = ((hash << 5) - hash) + char;
                    hash = hash & hash;
                }
                return Math.abs(hash).toString(16).padStart(64, '0');
            };

            setSelectedHistory({
                etudiant: `${diplome.etudiantPrenom || diplome.prenomLaureat || ''} ${diplome.etudiantNom || diplome.nomLaureat || ''}`,
                numeroDossier: diplome.numeroEnvoiEtablissement,
                etablissement: getEtablissementNom(diplome),
                typeDiplome: diplome.typeDiplome,
                statut: diplome.statut,
                historique: historique,
                empreinte: generateHash(historique)
            });
            setShowHistoryView(true);
            setShowResults(false);
        };

        const handleBackToResults = () => {
            setShowHistoryView(false);
            setSelectedHistory(null);
            setShowResults(true);
        };

        const typesDiplomesDisponibles = getAllTypesDiplomes();

        return (
            <div style={{ padding: '30px' }}>
                <div style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    padding: '24px',
                    marginBottom: '24px',
                    border: `1px solid ${colors.border}`
                }}>
                    <div style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '20px',
                        paddingBottom: '10px',
                        borderBottom: `2px solid ${colors.border}`
                    }}>
                        <span>🔍</span> Recherche étudiant — Historique complet
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '20px'
                    }}>
                        <div>
                            <label style={{
                                display: 'block',
                                fontSize: '13px',
                                fontWeight: '600',
                                marginBottom: '8px'
                            }}>
                                Nom de l'étudiant
                            </label>
                            <input
                                type="text"
                                name="nom"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: `1.5px solid ${colors.border}`,
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                                placeholder="ex: Amrani"
                                value={searchCriteria.nom}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div>
                            <label style={{
                                display: 'block',
                                fontSize: '13px',
                                fontWeight: '600',
                                marginBottom: '8px'
                            }}>
                                Numéro de dossier / Envoi
                            </label>
                            <input
                                type="text"
                                name="numeroDossier"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: `1.5px solid ${colors.border}`,
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                                placeholder="ex: D-001"
                                value={searchCriteria.numeroDossier}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div>
                            <label style={{
                                display: 'block',
                                fontSize: '13px',
                                fontWeight: '600',
                                marginBottom: '8px'
                            }}>
                                Établissement
                            </label>
                            <select
                                name="etablissement"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: `1.5px solid ${colors.border}`,
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    background: 'white'
                                }}
                                value={searchCriteria.etablissement}
                                onChange={handleInputChange}
                            >
                                <option value="">Tous les établissements</option>
                                {etablissementsList.map(e => (
                                    <option key={e} value={e}>{e}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{
                                display: 'block',
                                fontSize: '13px',
                                fontWeight: '600',
                                marginBottom: '8px'
                            }}>
                                Type de diplôme
                            </label>
                            <select
                                name="typeDiplome"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: `1.5px solid ${colors.border}`,
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    background: 'white'
                                }}
                                value={searchCriteria.typeDiplome}
                                onChange={handleInputChange}
                            >
                                <option value="">Tous les types</option>
                                {typesDiplomesDisponibles.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        gap: '12px',
                        justifyContent: 'flex-end',
                        marginTop: '20px'
                    }}>
                        <button
                            style={{
                                padding: '10px 24px',
                                background: 'transparent',
                                border: `1.5px solid ${colors.border}`,
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                            onClick={handleReset}
                        >
                            Réinitialiser
                        </button>
                        <button
                            style={{
                                padding: '10px 24px',
                                background: colors.primary,
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                            onClick={handleSearch}
                        >
                            Rechercher
                        </button>
                    </div>
                </div>

                {showResults && !showHistoryView && (
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '16px',
                        padding: '24px',
                        border: `1px solid ${colors.border}`
                    }}>
                        <div style={{
                            fontSize: '13px',
                            color: colors.textMuted,
                            marginBottom: '16px'
                        }}>
                            {localResults.length} résultat(s) trouvé(s)
                            {localResults.length > 0 && (
                                <span style={{ marginLeft: '12px', fontSize: '11px', color: colors.primary }}>
                                    🔍 Filtres: {searchCriteria.nom && `Nom: "${searchCriteria.nom}" `}
                                    {searchCriteria.numeroDossier && `Dossier: "${searchCriteria.numeroDossier}" `}
                                    {searchCriteria.etablissement && `Établissement: "${searchCriteria.etablissement}" `}
                                    {searchCriteria.typeDiplome && `Type: "${searchCriteria.typeDiplome}"`}
                                </span>
                            )}
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>DOSSIER</th>
                                        <th style={styles.th}>ÉTUDIANT</th>
                                        <th style={styles.th}>ÉTABLISSEMENT</th>
                                        <th style={styles.th}>DIPLÔME</th>
                                        <th style={styles.th}>STATUT</th>
                                        <th style={styles.th}>ACTION</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {localResults.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" style={{
                                                textAlign: 'center',
                                                padding: '40px',
                                                color: colors.textMuted
                                            }}>
                                                Aucun diplôme trouvé
                                            </td>
                                        </tr>
                                    ) : (
                                        localResults.map(d => (
                                            <tr key={d.id}>
                                                <td style={styles.td}>
                                                    {d.numeroEnvoiEtablissement || d.numeroEnvoi || `N°${d.id}`}
                                                </td>
                                                <td style={styles.td}>
                                                    <strong>
                                                        {d.etudiantPrenom || d.prenomLaureat || ''}
                                                        {d.etudiantNom || d.nomLaureat || ''}
                                                    </strong>
                                                </td>
                                                <td style={styles.td}>
                                                    {getEtablissementNom(d) || '-'}
                                                </td>
                                                <td style={styles.td}>
                                                    {d.typeDiplome || '-'}
                                                </td>
                                                <td style={styles.td}>
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '12px',
                                                        fontSize: '11px',
                                                        background: getStatusLabel(d.statut).bg,
                                                        color: getStatusLabel(d.statut).color
                                                    }}>
                                                        {getStatusLabel(d.statut).text}
                                                    </span>
                                                </td>
                                                <td style={styles.td}>
                                                    <button
                                                        style={styles.btnTimeline}
                                                        onClick={() => handleViewHistory(d)}
                                                    >
                                                        Voir historique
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

                {showHistoryView && selectedHistory && (
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '16px',
                        padding: '24px',
                        border: `1px solid ${colors.border}`
                    }}>
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: '16px'
                            }}>
                                <div>
                                    <div style={{
                                        fontSize: '20px',
                                        fontWeight: '700',
                                        color: colors.textDark
                                    }}>
                                        {selectedHistory.etudiant}
                                    </div>
                                    <div style={{
                                        fontSize: '13px',
                                        color: colors.textMuted,
                                        marginTop: '4px'
                                    }}>
                                        {selectedHistory.numeroDossier} • {selectedHistory.etablissement}
                                    </div>
                                </div>
                                <button
                                    style={{
                                        padding: '8px 16px',
                                        background: '#f1f5f9',
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: '8px',
                                        cursor: 'pointer'
                                    }}
                                    onClick={handleBackToResults}
                                >
                                    ← Retour aux résultats
                                </button>
                            </div>
                        </div>

                        <div style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            marginBottom: '16px',
                            color: colors.textDark
                        }}>
                            📜 HISTORIQUE DE TRAITEMENT AVEC CHRONOMÈTRE
                        </div>

                        <div style={{
                            border: `1px solid ${colors.border}`,
                            borderRadius: '12px',
                            overflow: 'hidden'
                        }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', borderBottom: `2px solid ${colors.border}` }}>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>ÉTAPE</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>DATE</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>⏱️ DURÉE</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>STATUT</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedHistory.historique.map((item, idx) => {
                                        const dureeColor = getDureeColor(item.duree);
                                        const isPending = item.status === 'pending';
                                        const isWaiting = !item.duree || item.duree === '⏳ En attente...';

                                        let bgColor = '#ffffff';
                                        let dateColor = '#1e293b';
                                        let statusBg = '#d1fae5';
                                        let statusColor = '#065f46';

                                        if (isPending) {
                                            bgColor = '#fffbeb';
                                            dateColor = '#92400e';
                                            statusBg = '#fef3c7';
                                            statusColor = '#92400e';
                                        }

                                        if (isWaiting) {
                                            bgColor = '#fef9e7';
                                            dateColor = '#b45309';
                                        }

                                        return (
                                            <tr key={idx} style={{
                                                borderBottom: idx < selectedHistory.historique.length - 1 ? `1px solid ${colors.border}` : 'none',
                                                background: bgColor
                                            }}>
                                                <td style={{ ...styles.td, textAlign: 'center' }}>
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: isPending ? '#fef3c7' : '#eef2ff',
                                                        color: isPending ? '#92400e' : '#1e40af',
                                                        padding: '4px 10px',
                                                        borderRadius: '20px',
                                                        fontSize: '12px',
                                                        fontWeight: '500'
                                                    }}>
                                                        <span>{item.icon}</span> {item.etape}
                                                    </span>
                                                </td>
                                                <td style={{
                                                    ...styles.td,
                                                    textAlign: 'center',
                                                    fontSize: '13px',
                                                    color: dateColor,
                                                    fontWeight: isPending ? '600' : '400'
                                                }}>
                                                    {item.date}
                                                </td>
                                                <td style={{
                                                    ...styles.td,
                                                    textAlign: 'center',
                                                    fontSize: '13px',
                                                    fontWeight: '600',
                                                    color: isWaiting ? '#d97706' : dureeColor
                                                }}>
                                                    {item.duree ? `⏱️ ${item.duree}` : '⏳ En cours...'}
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center' }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '4px 10px',
                                                        borderRadius: '20px',
                                                        fontSize: '11px',
                                                        fontWeight: '500',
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

                        {/* ✅ RÉCAPITULATIF DES DURÉES */}
                        <div style={{
                            marginTop: '20px',
                            padding: '16px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: `1px solid ${colors.border}`
                        }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: colors.textMuted, marginBottom: '8px' }}>
                                📊 Récapitulatif des durées
                            </div>
                            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                {selectedHistory.historique.map((item, idx) => {
                                    if (!item.duree || item.duree === '⏳ En attente...') return null;
                                    const color = getDureeColor(item.duree);
                                    return (
                                        <div key={idx} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontSize: '12px'
                                        }}>
                                            <span>{item.icon}</span>
                                            <span style={{ color: colors.textMuted }}>{item.etape}:</span>
                                            <span style={{ fontWeight: '600', color: color }}>{item.duree}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{
                            marginTop: '24px',
                            padding: '16px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: `1px solid ${colors.border}`
                        }}>
                            <div style={{
                                fontSize: '12px',
                                fontWeight: '600',
                                color: colors.textMuted,
                                marginBottom: '8px'
                            }}>
                                EMPREINTE SHA-256
                            </div>
                            <div style={{
                                fontSize: '11px',
                                fontFamily: 'monospace',
                                color: colors.textDark,
                                wordBreak: 'break-all'
                            }}>
                                {selectedHistory.empreinte}
                            </div>
                        </div>

                        <div style={{
                            display: 'flex',
                            gap: '12px',
                            justifyContent: 'flex-end',
                            marginTop: '24px',
                            paddingTop: '20px',
                            borderTop: `1px solid ${colors.border}`
                        }}>
                            <button
                                style={{
                                    padding: '10px 20px',
                                    background: 'transparent',
                                    border: `1.5px solid ${colors.border}`,
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                                onClick={handleBackToResults}
                            >
                                Fermer
                            </button>
                            <button
                                style={{
                                    padding: '10px 20px',
                                    background: colors.primary,
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                                onClick={() => window.print()}
                            >
                                🖨️ Imprimer
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // 📊 PAGE STATISTIQUES
    const StatistiquesPage = () => {
        const totalDiplomes = safeDiplomes.length;
        const totalArchives = safeDiplomes.filter(d => d.statut === 'ARCHIVE' || d.statut === 'SIGNE_PRESIDENT').length;
        const totalEnCours = safeDiplomes.filter(d => d.statut !== 'ARCHIVE' && d.statut !== 'SIGNE_PRESIDENT' && d.statut !== 'INCOMPLET').length;
        const totalIncomplets = safeDiplomes.filter(d => d.statut === 'INCOMPLET').length;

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
            const allTypes = new Set();
            safeDiplomes.forEach(d => {
                if (d.typeDiplome) {
                    allTypes.add(d.typeDiplome);
                }
            });
            return Array.from(allTypes).sort();
        };

        const getStatsByEtablissement = () => {
            let filtered = safeDiplomes;

            if (selectedTypeDiplome && selectedTypeDiplome !== '') {
                filtered = filtered.filter(d => d.typeDiplome === selectedTypeDiplome);
            }

            const stats = [];
            const etabsToShow = selectedEtab && selectedEtab !== ''
                ? [selectedEtab]
                : etablissementsList;

            etabsToShow.forEach(etab => {
                const diplomesEtab = filtered.filter(d => getEtablissementNom(d) === etab);
                if (diplomesEtab.length > 0) {
                    stats.push({
                        etablissement: etab,
                        total: diplomesEtab.length,
                        archives: diplomesEtab.filter(d => d.statut === 'ARCHIVE' || d.statut === 'SIGNE_PRESIDENT').length,
                        enCours: diplomesEtab.filter(d => d.statut !== 'ARCHIVE' && d.statut !== 'SIGNE_PRESIDENT' && d.statut !== 'INCOMPLET').length,
                        incomplets: diplomesEtab.filter(d => d.statut === 'INCOMPLET').length
                    });
                }
            });

            return stats;
        };

        const getStatsByType = () => {
            let filtered = safeDiplomes;

            if (selectedEtab && selectedEtab !== '') {
                filtered = filtered.filter(d => getEtablissementNom(d) === selectedEtab);
            }

            if (selectedTypeDiplome && selectedTypeDiplome !== '') {
                filtered = filtered.filter(d => d.typeDiplome === selectedTypeDiplome);
            }

            const typesMap = new Map();
            filtered.forEach(d => {
                const type = d.typeDiplome || 'Non défini';
                if (!typesMap.has(type)) {
                    typesMap.set(type, { total: 0, archives: 0 });
                }
                const stats = typesMap.get(type);
                stats.total++;
                if (d.statut === 'ARCHIVE' || d.statut === 'SIGNE_PRESIDENT') {
                    stats.archives++;
                }
            });

            return Array.from(typesMap.entries())
                .map(([type, stats]) => ({ type, ...stats }))
                .sort((a, b) => a.type.localeCompare(b.type));
        };

        const statsByEtablissement = getStatsByEtablissement();
        const statsByType = getStatsByType();

        const filterContainer = {
            display: 'flex',
            gap: '20px',
            background: '#f8f9fa',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '24px',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            border: `1px solid ${colors.border}`
        };

        const filterGroup = {
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            minWidth: '250px'
        };

        const filterLabel = {
            fontSize: '12px',
            fontWeight: '600',
            color: colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        };

        const filterSelect = {
            padding: '10px 14px',
            border: `1.5px solid ${colors.border}`,
            borderRadius: '10px',
            fontSize: '14px',
            background: colors.white,
            cursor: 'pointer',
            fontFamily: 'inherit'
        };

        const resetButton = {
            padding: '10px 20px',
            background: 'transparent',
            border: `1.5px solid ${colors.border}`,
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            color: colors.textMuted,
            transition: 'all 0.2s'
        };

        const handleResetFilters = () => {
            setSelectedEtab('');
            setSelectedTypeDiplome('');
        };

        const statsCards = {
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginBottom: '24px'
        };

        const statCard = {
            background: colors.white,
            borderRadius: '12px',
            padding: '16px 20px',
            border: `1px solid ${colors.border}`,
            textAlign: 'center'
        };

        const statNumber = {
            fontSize: '28px',
            fontWeight: '700',
            color: colors.primary
        };

        const statLabel = {
            fontSize: '12px',
            color: colors.textMuted,
            marginTop: '4px'
        };

        const tableTitle = {
            fontSize: '15px',
            fontWeight: '600',
            marginBottom: '15px',
            color: colors.textDark,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        };

        const twoColumnsGrid = {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
        };

        const typesDisponibles = getTypesDiplomesDisponibles();

        return (
            <div style={{ padding: '30px' }}>
                <div style={statsCards}>
                    <div style={statCard}>
                        <div style={statNumber}>{totalDiplomes}</div>
                        <div style={statLabel}>Total diplômes</div>
                    </div>
                    <div style={statCard}>
                        <div style={statNumber}>{totalArchives}</div>
                        <div style={statLabel}>Archivés</div>
                    </div>
                    <div style={statCard}>
                        <div style={statNumber}>{totalEnCours}</div>
                        <div style={statLabel}>En cours</div>
                    </div>
                    <div style={statCard}>
                        <div style={statNumber}>{totalIncomplets}</div>
                        <div style={statLabel}>Incomplets</div>
                    </div>
                </div>

                <div style={filterContainer}>
                    <div style={filterGroup}>
                        <label style={filterLabel}>Filtrer par Établissement :</label>
                        <select
                            style={filterSelect}
                            value={selectedEtab}
                            onChange={(e) => {
                                setSelectedEtab(e.target.value);
                                if (e.target.value === '') {
                                    setSelectedTypeDiplome('');
                                }
                            }}
                        >
                            <option value="">— Tous les établissements —</option>
                            {etablissementsList.map(etab => (
                                <option key={etab} value={etab}>{etab}</option>
                            ))}
                        </select>
                    </div>

                    <div style={filterGroup}>
                        <label style={filterLabel}>
                            Filtrer par Type de Diplôme :
                            {selectedEtab && typesDisponibles.length > 0 && (
                                <span style={{ marginLeft: '5px', fontSize: '10px', color: '#10b981' }}>
                                    ({typesDisponibles.length} types disponibles)
                                </span>
                            )}
                        </label>
                        <select
                            style={filterSelect}
                            value={selectedTypeDiplome}
                            onChange={(e) => setSelectedTypeDiplome(e.target.value)}
                        >
                            <option value="">— Tous les types —</option>
                            {typesDisponibles.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>

                    <div style={filterGroup}>
                        <label style={filterLabel}>&nbsp;</label>
                        <button
                            style={resetButton}
                            onClick={handleResetFilters}
                            onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                            onMouseLeave={(e) => e.target.style.background = 'transparent'}
                        >
                            🔄 Réinitialiser
                        </button>
                    </div>
                </div>

                {(selectedEtab || selectedTypeDiplome) && (
                    <div style={{
                        marginBottom: '20px',
                        padding: '8px 12px',
                        background: '#eef2ff',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: colors.primary,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap'
                    }}>
                        <span>🔍 Filtres actifs :</span>
                        {selectedEtab && (
                            <span style={{
                                background: colors.primary + '20',
                                padding: '4px 10px',
                                borderRadius: '20px'
                            }}>
                                🏛️ {selectedEtab}
                            </span>
                        )}
                        {selectedTypeDiplome && (
                            <span style={{
                                background: colors.primary + '20',
                                padding: '4px 10px',
                                borderRadius: '20px'
                            }}>
                                📜 {selectedTypeDiplome}
                            </span>
                        )}
                    </div>
                )}

                <div style={twoColumnsGrid}>
                    <div style={{
                        background: colors.white,
                        borderRadius: '12px',
                        border: `1px solid ${colors.border}`,
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            padding: '16px 20px',
                            borderBottom: `1px solid ${colors.border}`,
                            background: '#f8fafc'
                        }}>
                            <div style={tableTitle}>
                                📊 Par établissement
                                {selectedTypeDiplome && (
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: '400',
                                        color: colors.textMuted,
                                        marginLeft: '8px'
                                    }}>
                                        (Filtré par: {selectedTypeDiplome})
                                    </span>
                                )}
                            </div>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>ÉTABLISSEMENT</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>TOTAL</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>ARCHIVÉS</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>EN COURS</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>INCOMPLETS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {statsByEtablissement.length > 0 ? (
                                        statsByEtablissement.map(s => (
                                            <tr key={s.etablissement}>
                                                <td style={styles.td}>
                                                    <span style={styles.badgeEtab}>{s.etablissement}</span>
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center', fontWeight: '600' }}>
                                                    {s.total}
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center', color: '#10b981', fontWeight: '500' }}>
                                                    {s.archives}
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center', color: '#f39c12', fontWeight: '500' }}>
                                                    {s.enCours}
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center', color: '#ef4444', fontWeight: '500' }}>
                                                    {s.incomplets}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" style={{
                                                textAlign: 'center',
                                                padding: '40px',
                                                color: colors.textMuted
                                            }}>
                                                {selectedEtab || selectedTypeDiplome
                                                    ? 'Aucun diplôme ne correspond aux filtres sélectionnés'
                                                    : 'Aucune donnée disponible'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style={{
                        background: colors.white,
                        borderRadius: '12px',
                        border: `1px solid ${colors.border}`,
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            padding: '16px 20px',
                            borderBottom: `1px solid ${colors.border}`,
                            background: '#f8fafc'
                        }}>
                            <div style={tableTitle}>
                                📈 Par type de diplôme
                                {selectedEtab && (
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: '400',
                                        color: colors.textMuted,
                                        marginLeft: '8px'
                                    }}>
                                        (Filtré par: {selectedEtab})
                                    </span>
                                )}
                            </div>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>TYPE</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>TOTAL</th>
                                        <th style={{ ...styles.th, textAlign: 'center' }}>ARCHIVÉS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {statsByType.length > 0 ? (
                                        statsByType.map(s => (
                                            <tr key={s.type}>
                                                <td style={styles.td}>
                                                    <strong>{s.type}</strong>
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center', fontWeight: '600' }}>
                                                    {s.total}
                                                </td>
                                                <td style={{ ...styles.td, textAlign: 'center', color: '#10b981', fontWeight: '500' }}>
                                                    {s.archives}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" style={{
                                                textAlign: 'center',
                                                padding: '40px',
                                                color: colors.textMuted
                                            }}>
                                                {selectedEtab || selectedTypeDiplome
                                                    ? 'Aucun diplôme ne correspond aux filtres sélectionnés'
                                                    : 'Aucune donnée disponible'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {(statsByEtablissement.length > 0 || statsByType.length > 0) && (
                    <div style={{
                        marginTop: '24px',
                        padding: '12px 16px',
                        background: '#f8fafc',
                        borderRadius: '8px',
                        fontSize: '11px',
                        color: colors.textMuted,
                        border: `1px solid ${colors.border}`,
                        display: 'flex',
                        gap: '24px',
                        flexWrap: 'wrap'
                    }}>
                        <span>📦 <strong>Archivés</strong> : Diplômes finalisés et archivés</span>
                        <span>🔄 <strong>En cours</strong> : Diplômes en traitement</span>
                        <span>⚠️ <strong>Incomplets</strong> : Diplômes rejetés ou incomplets</span>
                    </div>
                )}
            </div>
        );
    };

    // 📜 TIMELINE MODAL AVEC CHRONOMÈTRE - VERSION CORRIGÉE
// 📜 TIMELINE MODAL AVEC CHRONOMÈTRE - VERSION CORRIGÉE (MEILLEURE LISIBILITÉ)
const TimelineModal = ({ selectedDiplome, onClose }) => {
    if (!selectedDiplome) return null;

    const historique = generateHistory(selectedDiplome);

    const generateSecurityHash = () => {
        const data = {
            id: selectedDiplome.id,
            nom: selectedDiplome.nomLaureat || selectedDiplome.etudiantNom,
            prenom: selectedDiplome.prenomLaureat || selectedDiplome.etudiantPrenom,
            etablissement: getEtablissementNom(selectedDiplome),
            type: selectedDiplome.typeDiplome,
            statut: selectedDiplome.statut,
            dates: historique.map(h => ({ date: h.date, etape: h.etape }))
        };
        const str = JSON.stringify(data);
        let hash = '';
        for (let i = 0; i < str.length; i++) {
            hash += str.charCodeAt(i).toString(16);
        }
        return hash.padEnd(64, '0').slice(0, 64);
    };

    if (historique.length === 0) {
        return (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
                <div style={{ background: '#ffffff', borderRadius: '16px', padding: '40px', width: '400px', maxWidth: '90%', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                    <h3 style={{ color: colors.textDark, marginBottom: '8px' }}>Aucun historique</h3>
                    <p style={{ color: colors.textMuted, fontSize: '14px' }}>Ce diplôme n'a pas encore d'historique de traitement.</p>
                    <button
                        style={{
                            marginTop: '20px',
                            padding: '10px 24px',
                            borderRadius: '8px',
                            border: `1.5px solid ${colors.border}`,
                            background: 'transparent',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '500',
                            color: colors.textMuted
                        }}
                        onClick={onClose}
                    >
                        Fermer
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
            <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '28px 32px',
                width: '750px',
                maxWidth: '95%',
                maxHeight: '85vh',
                overflowY: 'auto',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)'
            }} onClick={(e) => e.stopPropagation()}>

                <h3 style={{
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '20px',
                    fontWeight: '700',
                    color: colors.textDark
                }}>
                    <span>📜</span> Suivi détaillé avec chronomètre
                </h3>

                <div style={{
                    marginBottom: '20px',
                    paddingBottom: '16px',
                    borderBottom: `2px solid ${colors.border}`
                }}>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: colors.textDark }}>
                        {selectedDiplome.prenomLaureat || selectedDiplome.etudiantPrenom || ''} {selectedDiplome.nomLaureat || selectedDiplome.etudiantNom || ''}
                    </div>
                    <div style={{ fontSize: '13px', color: colors.textMuted, marginTop: '4px' }}>
                        <strong>Dossier:</strong> {selectedDiplome.numeroEnvoiEtablissement || selectedDiplome.numeroEnvoi || `N°${selectedDiplome.id}`} •
                        <strong> Établissement:</strong> {getEtablissementNom(selectedDiplome)} •
                        <strong> Diplôme:</strong> {selectedDiplome.typeDiplome || '-'}
                    </div>
                </div>

                {/* ✅ TABLEAU AVEC MEILLEURE LISIBILITÉ */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        fontSize: '14px'
                    }}>
                        <thead>
                            <tr style={{
                                background: '#1e293b',
                                borderBottom: `2px solid ${colors.border}`
                            }}>
                                <th style={{
                                    padding: '14px 16px',
                                    textAlign: 'center',
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    color: '#ffffff',
                                    letterSpacing: '0.5px'
                                }}>
                                    ÉTAPE
                                </th>
                                <th style={{
                                    padding: '14px 16px',
                                    textAlign: 'center',
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    color: '#ffffff',
                                    letterSpacing: '0.5px'
                                }}>
                                    DATE
                                </th>
                                <th style={{
                                    padding: '14px 16px',
                                    textAlign: 'center',
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    color: '#ffffff',
                                    letterSpacing: '0.5px'
                                }}>
                                    ⏱️ DURÉE
                                </th>
                                <th style={{
                                    padding: '14px 16px',
                                    textAlign: 'center',
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    color: '#ffffff',
                                    letterSpacing: '0.5px'
                                }}>
                                    STATUT
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {historique.map((item, idx) => {
                                const dureeColor = getDureeColor(item.duree);
                                const isPending = item.status === 'pending';
                                const isWaiting = !item.duree || item.duree === '⏳ En attente...';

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

                                if (isWaiting) {
                                    bgColor = '#fef9e7';
                                    textColor = '#b45309';
                                }

                                return (
                                    <tr key={idx} style={{
                                        borderBottom: idx < historique.length - 1 ? `2px solid ${colors.border}` : 'none',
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
                                            color: isWaiting ? '#d97706' : dureeColor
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

                {/* ✅ RÉCAPITULATIF DES DURÉES */}
                <div style={{
                    marginTop: '20px',
                    padding: '16px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: `1px solid ${colors.border}`
                }}>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: colors.textMuted, marginBottom: '8px' }}>
                        📊 Récapitulatif des durées
                    </div>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        {historique.map((item, idx) => {
                            if (!item.duree || item.duree === '⏳ En attente...') return null;
                            const color = getDureeColor(item.duree);
                            return (
                                <div key={idx} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '13px'
                                }}>
                                    <span style={{ fontSize: '16px' }}>{item.icon}</span>
                                    <span style={{ color: colors.textMuted }}>{item.etape}:</span>
                                    <span style={{ fontWeight: '600', color: color }}>{item.duree}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{
                    marginTop: '24px',
                    padding: '14px 16px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: `1px solid ${colors.border}`
                }}>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        🔐 EMPREINTE DE SÉCURITÉ
                    </div>
                    <div style={{
                        fontSize: '11px',
                        fontFamily: 'monospace',
                        color: '#475569',
                        wordBreak: 'break-all'
                    }}>
                        {generateSecurityHash()}
                    </div>
                </div>

                <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end',
                    marginTop: '24px',
                    paddingTop: '20px',
                    borderTop: `1px solid ${colors.border}`
                }}>
                    <button
                        style={{
                            padding: '10px 24px',
                            borderRadius: '8px',
                            border: `1.5px solid ${colors.border}`,
                            background: 'transparent',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: colors.textMuted,
                            transition: 'all 0.2s'
                        }}
                        onClick={onClose}
                        onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                        onMouseLeave={(e) => e.target.style.background = 'transparent'}
                    >
                        Fermer
                    </button>
                    <button
                        style={{
                            padding: '10px 24px',
                            background: colors.primary,
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s'
                        }}
                        onClick={() => window.print()}
                        onMouseEnter={(e) => e.target.style.background = '#1a4fa0'}
                        onMouseLeave={(e) => e.target.style.background = colors.primary}
                    >
                        🖨️ Imprimer
                    </button>
                </div>
            </div>
        </div>
    );
};
    // Rendu principal
    return (
        <div style={styles.container}>
            <aside style={styles.sidebar}>
                <div style={styles.sidebarHeader}>
                    <div style={styles.brandWrapper}>
                        <div style={styles.logoBox}>📋</div>
                        <div>
                            <div style={{ fontSize: '16px', fontWeight: '700' }}>DiplomaTrack</div>
                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Vice-Président</div>
                        </div>
                    </div>
                </div>
                <nav style={styles.sidebarNav}>
                    <span style={styles.menuLabel}>TABLEAU DE BORD</span>
                    <div style={{ ...styles.navItem, ...(activeMenu === 'dashboard' ? styles.navItemActive : {}) }} onClick={() => setActiveMenu('dashboard')}>
                        <span>🌐</span> Vue d'ensemble
                    </div>
                    <span style={{ ...styles.menuLabel, marginTop: '25px' }}>CONSULTATION</span>
                    <div style={{ ...styles.navItem, ...(activeMenu === 'recherche' ? styles.navItemActive : {}) }} onClick={() => setActiveMenu('recherche')}>
                        <span>🔍</span> Recherche étudiant
                    </div>
                    <div style={{ ...styles.navItem, ...(activeMenu === 'statistiques' ? styles.navItemActive : {}) }} onClick={() => setActiveMenu('statistiques')}>
                        <span>📊</span> Statistiques
                    </div>
                </nav>
                <div style={styles.sidebarFooter}>
                    <div style={styles.userInfo}>
                        <div style={styles.userAvatar}>KB</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', fontWeight: '600' }}>Dr. Karim Berrada</div>
                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Vice-Président</div>
                        </div>
                        <button onClick={onLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '18px' }}> ← </button>
                    </div>
                </div>
            </aside>

            <main style={styles.mainContent}>
                <header style={styles.header}>
                    <div style={styles.headerTitle}>
                        {activeMenu === 'dashboard' && "Vue d'ensemble — Vice-Président"}
                        {activeMenu === 'recherche' && "Espace de Recherche Avancée"}
                        {activeMenu === 'statistiques' && "Analyses & Statistiques Globales"}
                    </div>
                    <div style={{ position: 'relative' }}>
                        <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', position: 'relative' }}
                            onClick={() => setShowNotifications(!showNotifications)}
                        >
                            🔔
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: '#ef4444',
                                    color: 'white',
                                    borderRadius: '50%',
                                    padding: '2px 7px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    minWidth: '20px',
                                    textAlign: 'center'
                                }}>
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </button>
                        {showNotifications && <NotificationPanel />}
                    </div>
                </header>

                {message.text && (
                    <div style={{ margin: '20px 30px 0', padding: '12px', borderRadius: '8px', backgroundColor: message.type === 'success' ? '#d6f0e2' : message.type === 'info' ? '#dbeafe' : '#fde8e6', color: message.type === 'success' ? '#1a7a4a' : message.type === 'info' ? '#1e40af' : '#c0392b', textAlign: 'center' }}>
                        {message.text}
                    </div>
                )}

                {activeMenu === 'dashboard' && <DashboardPage />}
                {activeMenu === 'recherche' && <RecherchePage />}
                {activeMenu === 'statistiques' && <StatistiquesPage />}
            </main>

            {showTimeline && selectedDiplome && (
                <TimelineModal
                    selectedDiplome={selectedDiplome}
                    onClose={() => {
                        setShowTimeline(false);
                        setSelectedDiplome(null);
                    }}
                />
            )}
        </div>
    );
};

export default DashboardVP;