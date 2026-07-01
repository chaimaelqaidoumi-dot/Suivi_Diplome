import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import AuthService from '../services/AuthService';

// ✅ COMPOSANT POUR LE DESSIN SUR LE PDF - VERSION CORRIGÉE
const PdfDrawingTool = ({ onSave, onClose, pdfUrl, initialImage }) => {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [context, setContext] = useState(null);
    const [tool, setTool] = useState('pen');
    const [color, setColor] = useState('#ef4444');
    const [strokeWidth, setStrokeWidth] = useState(3);
    const [lastX, setLastX] = useState(0);
    const [lastY, setLastY] = useState(0);
    const [startX, setStartX] = useState(0);
    const [startY, setStartY] = useState(0);
    const [drawings, setDrawings] = useState([]);
    const [currentDrawing, setCurrentDrawing] = useState(null);
    const [pdfImage, setPdfImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canvasReady, setCanvasReady] = useState(false);

    // Charger l'image du PDF en utilisant fetch pour les PDF
    useEffect(() => {
        const loadPdfImage = async () => {
            try {
                setLoading(true);

                // Si on a une image annotée déjà sauvegardée
                if (initialImage && typeof initialImage === 'string' && initialImage.startsWith('data:image')) {
                    const img = new Image();
                    img.onload = () => {
                        setPdfImage(img);
                        setLoading(false);
                        setCanvasReady(true);
                    };
                    img.onerror = () => {
                        console.error('Erreur chargement image annotée');
                        setLoading(false);
                    };
                    img.src = initialImage;
                    return;
                }

                // Sinon, charger le PDF via l'URL
                if (pdfUrl) {
                    // Créer un canvas pour convertir le PDF en image
                    const response = await fetch(pdfUrl);
                    const blob = await response.blob();
                    const url = URL.createObjectURL(blob);

                    const img = new Image();
                    img.onload = () => {
                        setPdfImage(img);
                        setLoading(false);
                        setCanvasReady(true);
                        URL.revokeObjectURL(url);
                    };
                    img.onerror = () => {
                        console.error('Erreur chargement image PDF');
                        setLoading(false);
                    };
                    img.src = url;
                } else {
                    setLoading(false);
                }
            } catch (error) {
                console.error('Erreur chargement PDF:', error);
                setLoading(false);
            }
        };
        loadPdfImage();
    }, [pdfUrl, initialImage]);

    // Initialiser le canvas quand l'image est chargée
    useEffect(() => {
        if (canvasReady && pdfImage && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            setContext(ctx);

            // Ajuster la taille du canvas
            const parentRect = canvas.parentElement.getBoundingClientRect();
            const width = parentRect.width || 800;
            const height = parentRect.height || 600;

            canvas.width = width;
            canvas.height = height;

            // Dessiner l'image du PDF
            ctx.drawImage(pdfImage, 0, 0, width, height);

            // Redessiner tous les dessins enregistrés
            drawings.forEach(drawing => {
                drawShape(ctx, drawing);
            });
        }
    }, [canvasReady, pdfImage, drawings]);

    // Dessiner une forme
    const drawShape = (ctx, drawing) => {
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = drawing.color;
        ctx.lineWidth = drawing.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (drawing.type === 'pen') {
            if (drawing.points && drawing.points.length > 0) {
                drawing.points.forEach((point, i) => {
                    if (i === 0) {
                        ctx.moveTo(point.x, point.y);
                    } else {
                        ctx.lineTo(point.x, point.y);
                    }
                });
                ctx.stroke();
            }
        } else if (drawing.type === 'circle') {
            const { x, y, radius } = drawing;
            ctx.arc(x, y, radius, 0, 2 * Math.PI);
            ctx.stroke();
        } else if (drawing.type === 'rectangle') {
            const { x, y, width, height } = drawing;
            ctx.strokeRect(x, y, width, height);
        } else if (drawing.type === 'arrow') {
            const { x1, y1, x2, y2 } = drawing;
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            // Tête de flèche
            const angle = Math.atan2(y2 - y1, x2 - x1);
            const headLength = 15;
            const headAngle = Math.PI / 6;
            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(
                x2 - headLength * Math.cos(angle - headAngle),
                y2 - headLength * Math.sin(angle - headAngle)
            );
            ctx.moveTo(x2, y2);
            ctx.lineTo(
                x2 - headLength * Math.cos(angle + headAngle),
                y2 - headLength * Math.sin(angle + headAngle)
            );
            ctx.stroke();
        }
        ctx.restore();
    };

    // Obtenir les coordonnées du canvas
    const getCanvasCoords = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
        const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
        return { x, y };
    };

    // Démarrer le dessin
    const startDrawing = (e) => {
        e.preventDefault();
        if (!context) return;

        const { x, y } = getCanvasCoords(e);
        setIsDrawing(true);
        setLastX(x);
        setLastY(y);
        setStartX(x);
        setStartY(y);

        if (tool === 'pen') {
            const newDrawing = {
                type: 'pen',
                color: color,
                strokeWidth: strokeWidth,
                points: [{ x, y }]
            };
            setCurrentDrawing(newDrawing);
        } else {
            setCurrentDrawing({
                type: tool,
                color: color,
                strokeWidth: strokeWidth,
                x: x,
                y: y,
                x1: x,
                y1: y,
                x2: x,
                y2: y,
                width: 0,
                height: 0,
                radius: 0
            });
        }
    };

    // Dessiner
    const draw = (e) => {
        e.preventDefault();
        if (!isDrawing || !currentDrawing || !context || !canvasRef.current) return;

        const { x, y } = getCanvasCoords(e);
        const ctx = context;
        const canvas = canvasRef.current;

        // Redessiner tout
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (pdfImage) {
            ctx.drawImage(pdfImage, 0, 0, canvas.width, canvas.height);
        }
        drawings.forEach(d => drawShape(ctx, d));

        if (tool === 'pen') {
            const updatedDrawing = {
                ...currentDrawing,
                points: [...currentDrawing.points, { x, y }]
            };
            setCurrentDrawing(updatedDrawing);
            drawShape(ctx, updatedDrawing);
            setLastX(x);
            setLastY(y);
        } else if (tool === 'circle') {
            const radius = Math.sqrt(Math.pow(x - startX, 2) + Math.pow(y - startY, 2));
            const updatedDrawing = {
                ...currentDrawing,
                x: startX,
                y: startY,
                radius: radius
            };
            setCurrentDrawing(updatedDrawing);
            drawShape(ctx, updatedDrawing);
        } else if (tool === 'rectangle') {
            const updatedDrawing = {
                ...currentDrawing,
                x: Math.min(startX, x),
                y: Math.min(startY, y),
                width: Math.abs(x - startX),
                height: Math.abs(y - startY)
            };
            setCurrentDrawing(updatedDrawing);
            drawShape(ctx, updatedDrawing);
        } else if (tool === 'arrow') {
            const updatedDrawing = {
                ...currentDrawing,
                x1: startX,
                y1: startY,
                x2: x,
                y2: y
            };
            setCurrentDrawing(updatedDrawing);
            drawShape(ctx, updatedDrawing);
        }
    };

    // Fin du dessin
    const endDrawing = (e) => {
        e.preventDefault();
        if (isDrawing && currentDrawing) {
            // Vérifier que le dessin n'est pas vide
            if (tool === 'pen' && currentDrawing.points.length < 2) {
                // Ignorer les clics simples
                setCurrentDrawing(null);
            } else {
                setDrawings(prev => [...prev, currentDrawing]);
            }
            setCurrentDrawing(null);
        }
        setIsDrawing(false);
    };

    // Annuler le dernier dessin
    const undo = () => {
        if (drawings.length > 0) {
            setDrawings(prev => prev.slice(0, -1));
        }
    };

    // Sauvegarder et fermer
    const handleSave = () => {
        if (canvasRef.current) {
            const dataUrl = canvasRef.current.toDataURL('image/png');
            if (onSave) {
                onSave(dataUrl, drawings);
            }
        }
        if (onClose) {
            onClose();
        }
    };

    // Annuler et fermer
    const handleClose = () => {
        if (onClose) {
            onClose();
        }
    };

    if (loading) {
        return (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                color: 'white'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
                    <div>Chargement du document...</div>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
        }}>
            {/* Barre d'outils */}
            <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '12px 20px',
                marginBottom: '16px',
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                flexWrap: 'wrap',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                maxWidth: '95%',
                justifyContent: 'center'
            }}>
                <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#1e293b' }}>
                    ✏️ Annoter
                </span>

                <button
                    onClick={() => setTool('pen')}
                    style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: tool === 'pen' ? '2px solid #1a5cb8' : '1px solid #e2e8f0',
                        background: tool === 'pen' ? '#e6f0ff' : 'white',
                        cursor: 'pointer',
                        fontSize: '16px',
                        transition: 'all 0.2s'
                    }}
                    title="Stylo"
                >
                    🖊️
                </button>

                <button
                    onClick={() => setTool('circle')}
                    style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: tool === 'circle' ? '2px solid #1a5cb8' : '1px solid #e2e8f0',
                        background: tool === 'circle' ? '#e6f0ff' : 'white',
                        cursor: 'pointer',
                        fontSize: '16px',
                        transition: 'all 0.2s'
                    }}
                    title="Cercle"
                >
                    ⭕
                </button>

                <button
                    onClick={() => setTool('rectangle')}
                    style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: tool === 'rectangle' ? '2px solid #1a5cb8' : '1px solid #e2e8f0',
                        background: tool === 'rectangle' ? '#e6f0ff' : 'white',
                        cursor: 'pointer',
                        fontSize: '16px',
                        transition: 'all 0.2s'
                    }}
                    title="Rectangle"
                >
                    ◻️
                </button>

                <button
                    onClick={() => setTool('arrow')}
                    style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: tool === 'arrow' ? '2px solid #1a5cb8' : '1px solid #e2e8f0',
                        background: tool === 'arrow' ? '#e6f0ff' : 'white',
                        cursor: 'pointer',
                        fontSize: '16px',
                        transition: 'all 0.2s'
                    }}
                    title="Flèche"
                >
                    ➡️
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Couleur:</span>
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        style={{
                            width: '30px',
                            height: '30px',
                            border: 'none',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            padding: '0'
                        }}
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Taille:</span>
                    <input
                        type="range"
                        min="1"
                        max="10"
                        value={strokeWidth}
                        onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                        style={{ width: '70px' }}
                    />
                    <span style={{ fontSize: '12px', color: '#64748b', minWidth: '30px' }}>{strokeWidth}</span>
                </div>

                <button
                    onClick={undo}
                    style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        background: 'white',
                        cursor: drawings.length > 0 ? 'pointer' : 'default',
                        fontSize: '13px',
                        color: drawings.length > 0 ? '#475569' : '#cbd5e1'
                    }}
                    disabled={drawings.length === 0}
                >
                    ↩️
                </button>

                <button
                    onClick={handleClose}
                    style={{
                        padding: '6px 16px',
                        borderRadius: '6px',
                        border: '1px solid #ef4444',
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '13px',
                        color: '#ef4444'
                    }}
                >
                    ❌
                </button>

                <button
                    onClick={handleSave}
                    style={{
                        padding: '8px 20px',
                        borderRadius: '6px',
                        border: 'none',
                        background: '#10b981',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '600'
                    }}
                >
                    💾 Sauvegarder
                </button>
            </div>

            {/* Canvas de dessin */}
            <div style={{
                background: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                maxWidth: '95%',
                maxHeight: '80vh',
                position: 'relative',
                width: '100%',
                height: '80vh'
            }}>
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={endDrawing}
                    onMouseLeave={endDrawing}
                    style={{
                        width: '100%',
                        height: '100%',
                        cursor: 'crosshair',
                        display: 'block',
                        background: 'white'
                    }}
                />
                <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(0,0,0,0.6)',
                    color: 'white',
                    padding: '6px 16px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap'
                }}>
                    🖱️ Dessinez pour signaler les erreurs
                </div>
            </div>
        </div>
    );
};
const ResponsableDashboard = ({ user, onLogout }) => {
    const [activeMenu, setActiveMenu] = useState('verification');
    const [diplomes, setDiplomes] = useState([]);
    const [selectedEtab, setSelectedEtab] = useState('');
    const [selectedTypeDiplome, setSelectedTypeDiplome] = useState('');
    const [loading, setLoading] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [selectedDiplome, setSelectedDiplome] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [message, setMessage] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [pdfError, setPdfError] = useState(null);
    const [pdfFileInfo, setPdfFileInfo] = useState(null);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [pdfCache, setPdfCache] = useState({});
    const previousDiplomesRef = useRef([]);
    const notificationIdRef = useRef(0);
    const processedDiplomesRef = useRef(new Set());
    const isUploadingRef = useRef(false);
    const isRefreshingRef = useRef(false);

    // États pour l'outil de dessin
    const [showDrawingTool, setShowDrawingTool] = useState(false);
    const [annotatedImage, setAnnotatedImage] = useState(null);
    const [hasAnnotations, setHasAnnotations] = useState(false);
    const [drawingData, setDrawingData] = useState(null);

    // Refs pour le modal de rejet
    const motifLibreRef = useRef(null);
    const motifRejetRef = useRef(null);

    // États LOCAUX pour le modal de rejet
    const [localMotifRejet, setLocalMotifRejet] = useState('');
    const [localMotifLibre, setLocalMotifLibre] = useState('');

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

    // 📚 CATALOGUE DES TYPES DE DIPLÔMES PAR ÉTABLISSEMENT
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
                'Master Professionnel d\'Université (MPU)',
                'Master d\'Université Spécialisé (MUS)',
                'Diplôme Universitaire (DU)'
            ]
        },
        'École Supérieure de Technologie - Béni Mellal': {
            initiale: ['DUT', 'Licence Professionnelle (LP)'],
            continue: [
                'Licence d\'Université Professionnelle (LUP)',
                'Licence Professionnelle Universitaire (LPU)',
                'Diplôme Universitaire (DU)',
                'Certificat Universitaire'
            ]
        },
        'Faculté Polydisciplinaire - Béni Mellal': {
            initiale: ['DEUG', 'Licence Fondamentale', 'Licence Professionnelle', 'Master', 'Doctorat'],
            continue: ['Licence Professionnelle Universitaire (LPU)', 'Master Professionnel', 'Diplôme Universitaire (DU)', 'Certificat Universitaire']
        },
        'Faculté des Lettres et des Sciences Humaines - Béni Mellal': {
            initiale: ['Licence Fondamentale', 'Master', 'Doctorat'],
            continue: ['Diplôme Universitaire (DU)', 'Certificat Universitaire', 'Certificat de Compétences']
        },
        "Faculté d'Économie et de Gestion - Béni Mellal": {
            initiale: ['Licence Fondamentale', 'Master Fondamental', 'Master Spécialisé', 'Doctorat'],
            continue: ['Licence Professionnelle Universitaire (LPU)', 'Master Professionnel', 'MBA', 'Diplôme Universitaire (DU)', 'Certification Professionnelle']
        },
        'École Nationale de Commerce et de Gestion - Béni Mellal': {
            initiale: ['Diplôme ENCG'],
            continue: ['MBA', 'Master Professionnel', 'Diplôme Universitaire (DU)', 'Certification Professionnelle']
        },
        'École Nationale des Sciences Appliquées - Béni Mellal': {
            initiale: ['Cycle Préparatoire', 'Diplôme d\'Ingénieur d\'État', 'Master Spécialisé', 'Doctorat'],
            continue: ['Master Professionnel', 'Master d\'Université Spécialisé (MUS)', 'Diplôme Universitaire (DU)']
        },
        "École Supérieure de l'Éducation et de la Formation - Béni Mellal": {
            initiale: ['Licence en Éducation', 'Master', 'Doctorat'],
            continue: ['Certificat de Formation Pédagogique', 'Certificat Universitaire', 'Diplôme Universitaire (DU)']
        },
        'Faculté de Médecine et de Pharmacie - Béni Mellal': {
            initiale: ['Doctorat en Médecine', 'Doctorat en Pharmacie', 'Diplôme de Spécialité Médicale'],
            continue: ['Diplôme Universitaire (DU)', 'Certificat Universitaire']
        },
        'Faculté Polydisciplinaire - Khouribga': {
            initiale: ['DEUG', 'Licence Fondamentale', 'Licence Professionnelle', 'Master', 'Master Spécialisé', 'Doctorat'],
            continue: ['Licence Professionnelle Universitaire (LPU)', 'Master Professionnel', 'Diplôme Universitaire (DU)']
        },
        'École Nationale des Sciences Appliquées - Khouribga': {
            initiale: ['Cycle Préparatoire', 'Diplôme d\'Ingénieur d\'État', 'Master Spécialisé', 'Doctorat'],
            continue: ['Master Professionnel', 'Master d\'Université Spécialisé (MUS)', 'Diplôme Universitaire (DU)']
        },
        'École Supérieure de Technologie - Fkih Ben Salah': {
            initiale: ['DUT', 'Licence Professionnelle (LP)'],
            continue: ['Licence Professionnelle Universitaire (LPU)', 'Diplôme Universitaire (DU)', 'Certificat Universitaire']
        },
        'École Supérieure de Technologie - Khénifra': {
            initiale: ['DUT', 'Licence Professionnelle (LP)'],
            continue: ['Licence Professionnelle Universitaire (LPU)', 'Diplôme Universitaire (DU)', 'Certificat Universitaire']
        }
    };

    const motifsPredefinis = [
        "Relevé de notes manquant",
        "Copie de la CIN manquante",
        "Signature du Doyen illisible",
        "Photo non conforme",
        "Erreur sur le nom du lauréat",
        "Document endommagé"
    ];

    // ✅ FONCTION POUR OUVRIR L'OUTIL DE DESSIN
    const openDrawingTool = () => {
        if (pdfUrl) {
            setShowDrawingTool(true);
        } else {
            setMessage('❌ Veuillez d\'abord charger le PDF');
            setTimeout(() => setMessage(''), 3000);
        }
    };

    // ✅ FONCTION POUR SAUVEGARDER LES ANNOTATIONS
    const handleSaveAnnotations = (imageDataUrl, drawings) => {
        setAnnotatedImage(imageDataUrl);
        setDrawingData(drawings);
        setHasAnnotations(true);
        setMessage('✅ Annotations sauvegardées !');
        setTimeout(() => setMessage(''), 3000);

        console.log('📝 Annotations sauvegardées:', {
            diplomeId: selectedDiplome?.id,
            annotations: drawings.length
        });
    };

    // 📌 GÉNÉRER UN ID UNIQUE POUR LES NOTIFICATIONS
    const generateUniqueId = () => {
        return `presidence_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    };

    // 📌 CHARGER LES NOTIFICATIONS DEPUIS LE LOCALSTORAGE
    const loadNotificationsFromStorage = () => {
        const saved = localStorage.getItem('presidence_notifications');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const unique = [];
                const seen = new Set();
                for (const n of parsed) {
                    if (!seen.has(n.id)) {
                        seen.add(n.id);
                        unique.push(n);
                    }
                }
                setNotifications(unique);
                const unread = unique.filter(n => !n.read).length;
                setUnreadCount(unread);
                if (unique.length > 0) {
                    const maxId = Math.max(...unique.map(n => parseInt(n.id) || 0));
                    notificationIdRef.current = maxId + 1;
                }
                return unique;
            } catch (e) {
                console.error('Erreur chargement notifications:', e);
                return [];
            }
        }
        return [];
    };

    // 💾 SAUVEGARDER LES NOTIFICATIONS
    const saveNotificationsToStorage = (notifs) => {
        try {
            localStorage.setItem('presidence_notifications', JSON.stringify(notifs));
        } catch (e) {
            console.error('Erreur sauvegarde notifications:', e);
        }
    };

    // 🔔 ENVOYER UNE NOTIFICATION AU BO
    const sendNotificationToBO = (message, diplome, status) => {
        try {
            if (window.addBONotificationFromStatusChange) {
                window.addBONotificationFromStatusChange({
                    nouveauStatut: status,
                    nomLaureat: diplome.nomLaureat || 'Inconnu',
                    prenomLaureat: diplome.prenomLaureat || '',
                    typeDiplome: diplome.typeDiplome || 'Diplôme',
                    motif: diplome.motifRejet || null,
                    diplomeId: diplome.id
                });
                console.log('📤 Notification envoyée au BO:', message);
            } else {
                const boNotifs = localStorage.getItem('bo_notifications');
                let boNotifsArray = boNotifs ? JSON.parse(boNotifs) : [];
                const newBoNotif = {
                    id: `bo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    message: message,
                    icon: status === 'VALIDE' ? '✅' : status === 'INCOMPLET' ? '⚠️' : '📦',
                    date: new Date().toISOString(),
                    read: false,
                    status: status,
                    diplomeId: diplome.id,
                    type: 'status_change'
                };
                boNotifsArray = [newBoNotif, ...boNotifsArray];
                localStorage.setItem('bo_notifications', JSON.stringify(boNotifsArray));
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'bo_notifications',
                    newValue: JSON.stringify(boNotifsArray)
                }));
            }
        } catch (error) {
            console.error('❌ Erreur envoi notification au BO:', error);
        }
    };

    // 📝 AJOUTER UNE NOTIFICATION
    const addNotification = (text, diplomeId, status = null) => {
        const exists = notifications.some(n =>
            n.diplomeId === diplomeId &&
            n.text === text &&
            !n.read
        );

        if (exists) {
            console.log('⚠️ Notification déjà existante pour ce diplôme');
            return;
        }

        const newNotif = {
            id: generateUniqueId(),
            text: text,
            read: false,
            date: new Date().toISOString(),
            diplomeId: diplomeId,
            status: status
        };

        const updatedNotifs = [newNotif, ...notifications];
        setNotifications(updatedNotifs);
        setUnreadCount(prev => prev + 1);
        saveNotificationsToStorage(updatedNotifs);

        console.log('📝 Nouvelle notification ajoutée:', text);
    };

    // 🔔 MARQUER COMME LU
    const markAsRead = (notifId) => {
        const updatedNotifs = notifications.map(n =>
            n.id === notifId ? { ...n, read: true } : n
        );
        setNotifications(updatedNotifs);
        const unread = updatedNotifs.filter(n => !n.read).length;
        setUnreadCount(unread);
        saveNotificationsToStorage(updatedNotifs);
    };

    // 🔔 MARQUER TOUT COMME LU
    const markAllAsRead = () => {
        const updatedNotifs = notifications.map(n => ({ ...n, read: true }));
        setNotifications(updatedNotifs);
        setUnreadCount(0);
        saveNotificationsToStorage(updatedNotifs);
    };

    // 🗑️ EFFACER LES NOTIFICATIONS
    const clearNotifications = () => {
        setNotifications([]);
        setUnreadCount(0);
        localStorage.removeItem('presidence_notifications');
    };

    // 🔄 CHARGER LES NOTIFICATIONS AU MONTAGE
    useEffect(() => {
        loadNotificationsFromStorage();

        const handleDiplomeUploaded = (event) => {
            const { diplomeId, fichierPath } = event.detail || {};
            if (diplomeId && fichierPath) {
                console.log('🔄 Diplôme uploadé, mise à jour du cache:', diplomeId, fichierPath);
                if (selectedDiplome && selectedDiplome.id === diplomeId) {
                    loadPdf(diplomeId, true);
                }
                fetchDiplomes();
            }
        };

        window.addEventListener('diplomeUploaded', handleDiplomeUploaded);

        const handleStorageChange = (e) => {
            if (e.key === 'presidence_notifications') {
                loadNotificationsFromStorage();
            }
        };
        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('diplomeUploaded', handleDiplomeUploaded);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    // 📥 RÉCUPÉRER LES DIPLÔMES UNIQUEMENT AU CHARGEMENT
    useEffect(() => {
        fetchDiplomes();
        return () => {};
    }, []);

    const fetchPdfInfo = async (diplomeId) => {
        try {
            setPdfLoading(true);
            const response = await axios.get(`http://localhost:8081/api/diplomes/${diplomeId}/pdf-info`);
            setPdfFileInfo(response.data);
            setPdfLoading(false);
        } catch (error) {
            console.error("Erreur lors de la récupération des infos PDF :", error);
            setPdfError("Impossible de charger les informations du PDF.");
            setPdfLoading(false);
        }
    };

    // 📥 FONCTION DE RAFRAÎCHISSEMENT
    const fetchDiplomes = async () => {
        if (isRefreshingRef.current || isUploadingRef.current) return;

        isRefreshingRef.current = true;
        setLoading(true);

        try {
            const response = await axios.get('http://localhost:8081/api/diplomes');
            const rawData = response.data.content || response.data || [];

            console.log('📊 Données brutes:', rawData);

            const cleanedData = rawData.map(d => {
                const nomEtablissement = getEtablissementNom(d);
                const fichierPath = d.fichier_path || d.fichierPath || d.filePath || d.fichier || null;

                return {
                    ...d,
                    id: d.id,
                    nomLaureat: d.nom_laureat || d.nomLaureat || 'N/A',
                    prenomLaureat: d.prenom_laureat || d.prenomLaureat || '',
                    nomEtablissement: nomEtablissement,
                    typeDiplome: d.type_diplome || d.typeDiplome || 'Non spécifié',
                    statut: d.statut || 'DEPOSE',
                    fichierPath: fichierPath,
                    fichier_path: fichierPath,
                    numeroEnvoi: d.numero_envoi || d.numeroEnvoi || `N°${d.id}`,
                    cin: d.cin || '-',
                    cne: d.cne || '-',
                    dateDepotEtablissement: d.date_depot_etablissement || d.dateDepotEtablissement || d.date_depot || null,
                    dateValidationResponsable: d.date_validation_responsable || d.dateValidationResponsable || null,
                    dateSignatureVicePresident: d.date_signature_vice_president || d.dateSignatureVicePresident || null,
                    dateSignaturePresident: d.date_signature_president || d.dateSignaturePresident || null,
                    dateArchivage: d.date_archivage || d.dateArchivage || null,
                    motifRejet: d.motif_rejet || d.motifRejet || null,
                    numeroEnvoiEtablissement: d.numero_envoi_etablissement || d.numeroEnvoiEtablissement || null,
                    numeroEnvoiArriveePresidence: d.numero_envoi_arrivee_presidence || d.numeroEnvoiArriveePresidence || null,
                    numeroEnvoiRetourEtablissement: d.numero_envoi_retour_etablissement || d.numeroEnvoiRetourEtablissement || null
                };
            });

            const previousIds = new Set(previousDiplomesRef.current.map(d => d.id));
            const newDiplomes = cleanedData.filter(d => !previousIds.has(d.id));

            newDiplomes.forEach(d => {
                const key = `new_${d.id}`;
                if (!processedDiplomesRef.current.has(key)) {
                    processedDiplomesRef.current.add(key);
                    const message = `🚀 Nouveau dépôt : ${d.nomLaureat} - ${d.typeDiplome}`;
                    addNotification(message, d.id, 'NOUVEAU');
                }
            });

            previousDiplomesRef.current = cleanedData;
            setDiplomes(cleanedData);
        } catch (error) {
            console.error("Erreur lors du chargement:", error);
            setMessage('❌ Erreur de chargement des données');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setLoading(false);
            isRefreshingRef.current = false;
        }
    };

    // 📄 FONCTION POUR CHARGER LE PDF AVEC CACHE
    const loadPdf = async (diplomeId, forceReload = false) => {
        if (!diplomeId) {
            setPdfError('ID du diplôme manquant');
            return;
        }

        if (!forceReload && pdfCache[diplomeId]) {
            console.log('📄 PDF récupéré depuis le cache pour le diplôme:', diplomeId);
            const cached = pdfCache[diplomeId];
            setPdfUrl(cached.url);
            setPdfFileInfo(cached.fileInfo);
            setPdfError(null);
            setPdfLoading(false);
            return;
        }

        setPdfLoading(true);
        setPdfError(null);
        setPdfUrl(null);
        setPdfFileInfo(null);

        try {
            const pdfUrl = `http://localhost:8081/api/diplomes/${diplomeId}/pdf`;
            console.log('🔗 Récupération du PDF via API:', pdfUrl);

            const response = await axios.get(pdfUrl, {
                responseType: 'blob',
                timeout: 15000
            });

            if (response.data && response.data.size > 0) {
                console.log('✅ PDF chargé, taille:', response.data.size);
                const blob = new Blob([response.data], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);

                const fileInfo = {
                    path: `api/diplomes/${diplomeId}/pdf`,
                    name: `diplome_${diplomeId}.pdf`
                };

                setPdfUrl(url);
                setPdfFileInfo(fileInfo);
                setPdfError(null);

                setPdfCache(prev => ({
                    ...prev,
                    [diplomeId]: {
                        url: url,
                        fileInfo: fileInfo
                    }
                }));
                setPdfLoading(false);
                return;
            } else {
                setPdfError('Le fichier PDF est vide');
            }
        } catch (error) {
            console.error('❌ Erreur chargement PDF:', error);
            if (error.response?.status === 404) {
                setPdfError('Aucun fichier PDF n\'est associé à ce diplôme');
            } else {
                setPdfError('Impossible de charger le PDF: ' + (error.message || 'Erreur inconnue'));
            }
        } finally {
            setPdfLoading(false);
        }
    };

    // 📤 FONCTION POUR UPLOADER LE PDF
    const uploadPdf = async (diplomeId, file) => {
        if (!file) {
            setPdfError('Aucun fichier sélectionné');
            return;
        }

        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            setPdfError('Veuillez sélectionner un fichier PDF valide');
            return;
        }

        isUploadingRef.current = true;
        setUploadLoading(true);
        setPdfError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            console.log('📤 Upload du PDF en cours pour le diplôme:', diplomeId);
            console.log('📄 Fichier:', file.name, file.size, 'bytes');

            const uploadResponse = await axios.post(
                `http://localhost:8081/api/diplomes/${diplomeId}/upload-pdf`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    },
                    timeout: 30000
                }
            );

            console.log('✅ Upload réussi:', uploadResponse.data);

            const fichierPath = uploadResponse.data?.fichierPath ||
                               uploadResponse.data?.filePath ||
                               uploadResponse.data?.path;

            if (fichierPath) {
                console.log('📄 Chemin du PDF:', fichierPath);

                const blob = new Blob([file], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);

                const fileInfo = {
                    path: fichierPath,
                    name: file.name
                };

                setPdfUrl(url);
                setPdfFileInfo(fileInfo);
                setPdfError(null);

                setPdfCache(prev => ({
                    ...prev,
                    [diplomeId]: {
                        url: url,
                        fileInfo: fileInfo
                    }
                }));

                setMessage('✅ PDF téléchargé avec succès !');
                await fetchDiplomes();
            } else {
                await loadPdf(diplomeId, true);
                setMessage('✅ PDF téléchargé avec succès !');
            }

            setTimeout(() => setMessage(''), 5000);

        } catch (error) {
            console.error('❌ Erreur upload PDF:', error);
            setPdfError(`Erreur: ${error.message}`);
        } finally {
            isUploadingRef.current = false;
            setUploadLoading(false);
        }
    };

    // 📥 FONCTION POUR TÉLÉCHARGER LE PDF
    const handleDownloadPdf = async () => {
        if (!pdfUrl) {
            setPdfError('Aucun PDF à télécharger');
            return;
        }

        try {
            if (pdfUrl.startsWith('blob:')) {
                const link = document.createElement('a');
                link.href = pdfUrl;
                link.download = pdfFileInfo?.name || 'diplome.pdf';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                return;
            }

            const response = await axios.get(pdfUrl, {
                responseType: 'blob'
            });

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = pdfFileInfo?.name || 'diplome.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('❌ Erreur téléchargement PDF:', error);
            setPdfError('Erreur lors du téléchargement du PDF');
        }
    };

    // 🖨️ FONCTION POUR IMPRIMER LE DOSSIER
    const handlePrint = () => {
        if (!selectedDiplome) {
            setMessage('❌ Aucun diplôme sélectionné pour l\'impression');
            return;
        }

        const diplome = selectedDiplome;
        const etabNom = getEtablissementNom(diplome);
        const statusText = getStatusText(diplome.statut);
        const statusColor = getStatusColor(diplome.statut);

        const printWindow = window.open('', '_blank', 'width=900,height=700');
        if (!printWindow) {
            setMessage('❌ Veuillez autoriser les popups pour l\'impression');
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Dossier Diplôme - ${diplome.nomLaureat || ''} ${diplome.prenomLaureat || ''}</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1e293b; background: #ffffff; }
                    .header { text-align: center; border-bottom: 3px solid #1a5cb8; padding-bottom: 20px; margin-bottom: 30px; }
                    .header h1 { color: #1a5cb8; margin: 0; font-size: 24px; }
                    .header h2 { margin: 5px 0 0; font-weight: 400; font-size: 16px; color: #64748b; }
                    .header .subtitle { font-size: 12px; color: #94a3b8; margin-top: 5px; }
                    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 30px; }
                    .info-item { padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
                    .info-label { font-weight: 600; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
                    .info-value { font-size: 15px; margin-top: 4px; }
                    .status-badge { display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 500; background: ${statusColor.background}; color: ${statusColor.color}; }
                    .pdf-section { margin-top: 20px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background: #f8fafc; }
                    .pdf-section h3 { margin-top: 0; color: #1e293b; font-size: 16px; margin-bottom: 15px; }
                    .pdf-preview { text-align: center; padding: 30px; }
                    .pdf-preview .icon { font-size: 48px; margin-bottom: 10px; }
                    .pdf-preview .filename { font-size: 13px; color: #475569; }
                    .pdf-preview .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; background: #d6f0e2; color: #1a7a4a; font-size: 12px; margin-top: 8px; }
                    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
                    .footer .left { text-align: left; }
                    .footer .right { text-align: right; }
                    .no-pdf { text-align: center; padding: 30px; color: #94a3b8; }
                    .no-pdf .icon { font-size: 48px; margin-bottom: 10px; display: block; }
                    @media print {
                        body { padding: 20px; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>📄 Dossier de Diplôme</h1>
                    <h2>Service Présidence - DiplomaTrack</h2>
                    <div class="subtitle">Document officiel - ${new Date().toLocaleString('fr-FR')}</div>
                </div>

                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">N° Dossier</div>
                        <div class="info-value"><strong>${diplome.numeroEnvoi || `N°${diplome.id}`}</strong></div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Établissement</div>
                        <div class="info-value"><strong>${etabNom}</strong></div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Lauréat</div>
                        <div class="info-value"><strong>${diplome.nomLaureat || ''} ${diplome.prenomLaureat || ''}</strong></div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">CIN / CNE</div>
                        <div class="info-value">CIN: ${diplome.cin || '—'} | CNE: ${diplome.cne || '—'}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Type de Diplôme</div>
                        <div class="info-value"><strong>${diplome.typeDiplome || '-'}</strong></div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Date de Dépôt</div>
                        <div class="info-value">${formatDate(diplome.dateDepotEtablissement || diplome.dateDepot)}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Statut</div>
                        <div class="info-value"><span class="status-badge">${statusText}</span></div>
                    </div>
                    ${diplome.motifRejet ? `
                    <div class="info-item">
                        <div class="info-label">Motif de rejet</div>
                        <div class="info-value" style="color: #c0392b;">${diplome.motifRejet}</div>
                    </div>
                    ` : ''}
                </div>

                <div class="pdf-section">
                    <h3>📎 Pièce jointe - Diplôme numérisé</h3>
                    ${pdfUrl ? `
                        <div class="pdf-preview">
                            <embed src="http://localhost:8081/api/diplomes/${diplome.id}/pdf"
                                   type="application/pdf"
                                   width="100%"
                                   height="600px" />
                        </div>
                    ` : `
                        <div class="no-pdf">
                            <span class="icon">📄</span>
                            <div>Aucun PDF associé à ce diplôme</div>
                        </div>
                    `}
                </div>

                <div class="footer">
                    <div class="left">
                        <div>DiplomaTrack - Gestion des diplômes</div>
                        <div>Version 1.0</div>
                    </div>
                    <div class="right">
                        <div>Document imprimé le ${new Date().toLocaleString('fr-FR')}</div>
                        <div>${diplome.numeroEnvoi || `N°${diplome.id}`}</div>
                    </div>
                </div>

               <script>
                   window.onload = function() {
                       setTimeout(function() {
                           window.print();
                       }, 2000);
                   };
               </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    // ✅ VALIDER UN DIPLÔME
    const handleValidate = async (id) => {
        if (window.confirm('Confirmer la validation de ce diplôme ?')) {
            isRefreshingRef.current = true;
            setLoading(true);
            try {
                const diplome = diplomes.find(d => d.id === id);
                await axios.put(`http://localhost:8081/api/diplomes/${id}/decider`, { action: 'VALIDER' });

                if (diplome) {
                    const message = `✅ Diplôme validé pour ${diplome.nomLaureat || 'Inconnu'} (${diplome.typeDiplome || 'Diplôme'})`;
                    sendNotificationToBO(message, diplome, 'VALIDE');
                }

                setMessage('✅ Diplôme validé avec succès !');
                await fetchDiplomes();
                setShowViewModal(false);
                setSelectedDiplome(null);
                setPdfUrl(null);
                setPdfError(null);
                setHasAnnotations(false);
                setAnnotatedImage(null);
                setTimeout(() => setMessage(''), 3000);
            } catch (error) {
                console.error('Erreur validation:', error.response?.data || error.message);
                setMessage('❌ Erreur lors de la validation');
                setTimeout(() => setMessage(''), 3000);
            } finally {
                setLoading(false);
                isRefreshingRef.current = false;
            }
        }
    };

    // ⚠️ REJETER UN DIPLÔME
    const handleConfirmReject = async () => {
        const motifFinal = localMotifRejet || localMotifLibre;
        if (!motifFinal.trim()) {
            setMessage('Veuillez saisir un motif');
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        isRefreshingRef.current = true;
        setLoading(true);
        try {
            const diplome = selectedDiplome;
            await axios.put(`http://localhost:8081/api/diplomes/${diplome.id}/decider`, {
                action: 'REJETER',
                motif: motifFinal
            });

            if (diplome) {
                const message = `⚠️ Diplôme rejeté pour ${diplome.nomLaureat || 'Inconnu'} (${diplome.typeDiplome || 'Diplôme'}) - Motif: ${motifFinal}`;
                sendNotificationToBO(message, { ...diplome, motifRejet: motifFinal }, 'INCOMPLET');
            }

            setMessage('⚠️ Diplôme marqué comme incomplet');
            setShowRejectModal(false);
            setSelectedDiplome(null);
            setLocalMotifRejet('');
            setLocalMotifLibre('');
            await fetchDiplomes();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Erreur rejet:', error.response?.data || error.message);
            setMessage('❌ Erreur lors de l\'opération');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setLoading(false);
            isRefreshingRef.current = false;
        }
    };

    // 📦 ARCHIVER UN DIPLÔME
    const handleArchive = async (id) => {
        if (window.confirm('Confirmer l\'archivage de ce diplôme ?')) {
            isRefreshingRef.current = true;
            setLoading(true);
            try {
                const diplome = diplomes.find(d => d.id === id);
                await axios.put(`http://localhost:8081/api/diplomes/${id}/archive`);

                if (diplome) {
                    const message = `📦 Diplôme archivé pour ${diplome.nomLaureat || 'Inconnu'} (${diplome.typeDiplome || 'Diplôme'})`;
                    sendNotificationToBO(message, diplome, 'ARCHIVE');
                }

                setMessage('📦 Diplôme archivé avec succès !');
                await fetchDiplomes();
                setShowViewModal(false);
                setSelectedDiplome(null);
                setTimeout(() => setMessage(''), 3000);
            } catch (error) {
                console.error('Erreur archivage:', error.response?.data || error.message);
                setMessage('❌ Erreur lors de l\'archivage');
                setTimeout(() => setMessage(''), 3000);
            } finally {
                setLoading(false);
                isRefreshingRef.current = false;
            }
        }
    };

    // 🏛️ FONCTION POUR OBTENIR LE NOM DE L'ÉTABLISSEMENT
    const getEtablissementNom = (diplome) => {
        if (!diplome) return '-';

        const idFields = ['etablissementId', 'idEtablissement', 'etablissement_id', 'id_etablissement'];
        for (const field of idFields) {
            if (diplome[field]) {
                const id = parseInt(diplome[field]);
                if (!isNaN(id)) {
                    const etab = etablissements.find(e => e.id === id);
                    if (etab) return etab.nom;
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
                    if (fallbackMap[id]) return fallbackMap[id];
                    return `Établissement (ID: ${id})`;
                }
            }
        }

        const textFields = [
            'nomEtablissement', 'etablissementNom', 'etablissement',
            'nom_etablissement', 'etablissement_nom', 'etablissementName'
        ];

        for (const field of textFields) {
            if (diplome[field]) {
                if (typeof diplome[field] === 'string' && diplome[field].trim()) {
                    if (!isNaN(diplome[field]) && parseInt(diplome[field]) > 0) {
                        const etab = etablissements.find(e => e.id === parseInt(diplome[field]));
                        if (etab) return etab.nom;
                    }
                    return diplome[field];
                }
                if (typeof diplome[field] === 'object' && diplome[field].nom) {
                    return diplome[field].nom;
                }
            }
        }

        return '-';
    };

    // 🎯 FONCTION POUR OBTENIR LE NOM DE L'ÉTABLISSEMENT SÉLECTIONNÉ
    const getSelectedEtablissementNom = () => {
        if (!selectedEtab) return '';
        if (!isNaN(selectedEtab)) {
            const etab = etablissements.find(e => String(e.id) === String(selectedEtab));
            return etab ? etab.nom : '';
        }
        return selectedEtab;
    };

    // 🎯 FONCTION POUR OBTENIR LES TYPES DE DIPLÔMES DISPONIBLES
    const getAvailableDiplomeTypes = (etablissementNom) => {
        if (!etablissementNom) return [];
        const etabKey = Object.keys(catalogueTypesDiplomes).find(key =>
            key.toLowerCase().includes(etablissementNom.toLowerCase()) ||
            etablissementNom.toLowerCase().includes(key.toLowerCase())
        );
        if (etabKey && catalogueTypesDiplomes[etabKey]) {
            return [
                ...catalogueTypesDiplomes[etabKey]['initiale'],
                ...catalogueTypesDiplomes[etabKey]['continue']
            ];
        }
        return [];
    };

    // 🎯 GESTION DU CHANGEMENT D'ÉTABLISSEMENT
    const handleEtabChange = (e) => {
        const value = e.target.value;
        setSelectedEtab(value);
        setSelectedTypeDiplome('');
    };

    // 📊 FILTRER LES DIPLÔMES
    const getFilteredDiplomes = () => {
        let filtered = Array.isArray(diplomes) ? diplomes : [];

        if (selectedEtab && selectedEtab !== '') {
            filtered = filtered.filter(d => {
                const etabNom = getEtablissementNom(d);
                const isNumericId = !isNaN(selectedEtab);
                if (isNumericId) {
                    const etabId = d.etablissementId || d.idEtablissement || d.id_etablissement;
                    return String(etabId) === String(selectedEtab);
                }
                return etabNom.toLowerCase().includes(selectedEtab.toLowerCase()) ||
                       selectedEtab.toLowerCase().includes(etabNom.toLowerCase());
            });
        }

        if (selectedTypeDiplome && selectedTypeDiplome !== '') {
            filtered = filtered.filter(d => d.typeDiplome === selectedTypeDiplome);
        }

        return filtered;
    };

    const getStatusText = (statut) => {
        if (!statut) return '📤 Déposé';
        if (statut === 'DEPOSE_ETABLISSEMENT') return '📤 Déposé';
        if (statut === 'EN_VALIDATION') return '⏳ En vérification';
        if (statut === 'INCOMPLET') return '⚠️ Incomplet';
        if (statut === 'VALIDE') return '✅ Validé';
        if (statut === 'ARCHIVE') return '📦 Archivé';
        if (statut === 'SIGNE_VP') return '✍️ Chez le VP';
        if (statut === 'SIGNE_PRESIDENT') return '📜 Signé Président';
        return '📤 Déposé';
    };

    const getStatusColor = (statut) => {
        if (statut === 'EN_VALIDATION') return { background: '#fdf3d8', color: '#f39c12' };
        if (statut === 'INCOMPLET') return { background: '#fde8e6', color: '#c0392b' };
        if (statut === 'VALIDE') return { background: '#d6f0e2', color: '#1a7a4a' };
        if (statut === 'ARCHIVE') return { background: '#d6f0e2', color: '#1a7a4a' };
        if (statut === 'SIGNE_VP') return { background: '#f3e8ff', color: '#8e44ad' };
        if (statut === 'SIGNE_PRESIDENT') return { background: '#d5f0ec', color: '#16a085' };
        return { background: '#eef1f6', color: '#5a7095' };
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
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
            return dateString;
        }
    };

    // 👁️ FONCTION POUR VOIR LES DÉTAILS D'UN DIPLÔME
    const handleViewDetails = (diplome) => {
        console.log('🔍 Diplôme sélectionné pour visualisation:', diplome);
        setSelectedDiplome(diplome);
        setShowViewModal(true);
        // Réinitialiser les annotations pour ce diplôme
        setHasAnnotations(false);
        setAnnotatedImage(null);
        if (diplome && diplome.id) {
            loadPdf(diplome.id);
        }
    };

    // ⚠️ FONCTION POUR OUVRIR LE MODAL DE REJET
    const handleOpenRejectModal = (diplome) => {
        setSelectedDiplome(diplome);
        setShowRejectModal(true);
        setLocalMotifRejet('');
        setLocalMotifLibre('');
    };

    const filteredDiplomes = getFilteredDiplomes();

    const styles = {
        container: { display: 'flex', minHeight: '100vh', background: '#f5f7fa' },
        sidebar: { width: '260px', background: '#0d1b2e', color: 'white', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 10 },
        sidebarHeader: { padding: '30px 20px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' },
        sidebarLogo: { width: '50px', height: '50px', background: '#1a5cb8', borderRadius: '12px', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        sidebarTitle: { fontSize: '18px', fontWeight: '600', textAlign: 'center' },
        sidebarSubtitle: { fontSize: '11px', color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: '4px' },
        sidebarNav: { padding: '20px 15px' },
        navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 15px', borderRadius: '10px', cursor: 'pointer', marginBottom: '4px', color: 'rgba(255,255,255,0.7)' },
        navItemActive: { background: '#1a5cb8', color: 'white' },
        sidebarFooter: { padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', position: 'absolute', bottom: 0, left: 0, right: 0 },
        userInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
        userAvatar: { width: '40px', height: '40px', background: '#1a5cb8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
        userName: { fontSize: '13px', fontWeight: '600' },
        userRole: { fontSize: '10px', color: 'rgba(255,255,255,0.5)' },
        logoutIcon: { background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '20px', marginLeft: 'auto' },
        mainContent: { flex: 1, marginLeft: '260px', minWidth: 0 },
        header: { background: 'white', padding: '0 30px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eef1f6' },
        headerTitle: { fontSize: '18px', fontWeight: '600', color: '#0d1b2e' },
        notificationBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', position: 'relative' },
        contentArea: { padding: '30px' },
        infoText: { marginBottom: '20px', color: '#5a7095', fontSize: '13px' },
        filterBar: { display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' },
        select: { padding: '8px 16px', border: '1.5px solid #ccd7e8', borderRadius: '8px', fontSize: '13px', background: 'white', minWidth: '220px', cursor: 'pointer' },
        countText: { color: '#5a7095', fontSize: '13px', marginLeft: 'auto' },
        sectionTitle: { fontSize: '15px', fontWeight: '600', marginBottom: '20px', paddingBottom: '10px', borderBottom: '2px solid #eef1f6' },
        tableWrapper: { overflowX: 'auto', background: 'white', borderRadius: '12px', border: '1px solid #eef1f6' },
        table: { width: '100%', borderCollapse: 'collapse' },
        th: { padding: '12px 16px', textAlign: 'left', background: '#f8f9fa', color: '#5a7095', fontSize: '12px', fontWeight: '600', borderBottom: '1px solid #eef1f6' },
        td: { padding: '12px 16px', textAlign: 'left', borderBottom: '1px solid #eef1f6', fontSize: '13px', color: '#0d1b2e' },
        statusBadge: { display: 'inline-block', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' },
        btnSmall: { padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', border: 'none', marginRight: '5px' },
        btnSuccess: { backgroundColor: '#1a7a4a', color: 'white' },
        btnWarning: { backgroundColor: '#c0392b', color: 'white' },
        btnOutline: { backgroundColor: 'transparent', border: '1px solid #1a5cb8', color: '#1a5cb8' },
        overlay: { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
        modal: { background: 'white', borderRadius: '16px', width: '480px', maxWidth: '92vw' },
        mHeader: { padding: '20px 24px 16px', borderBottom: '1px solid #eef1f8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
        mTitle: { fontSize: '17px', fontWeight: '700', color: '#0d1b2e', margin: 0 },
        mClose: { background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#9aa5be' },
        mBody: { padding: '20px 24px' },
        mFooter: { padding: '16px 24px', borderTop: '1px solid #eef1f8', display: 'flex', justifyContent: 'flex-end', gap: '10px' },
        alertBox: { background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', display: 'flex', gap: '10px', fontSize: '13px', color: '#92400e' },
        motifLabel: { fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px', display: 'block' },
        motifSelect: { width: '100%', padding: '11px 14px', border: '1.5px solid #3b82f6', borderRadius: '9px', fontSize: '14px', background: 'white', cursor: 'pointer' },
        textarea: { width: '100%', padding: '11px 14px', border: '1.5px solid #d1d9e8', borderRadius: '9px', fontSize: '14px', minHeight: '90px', resize: 'vertical', fontFamily: 'inherit' },
        btnCancel: { padding: '10px 20px', background: 'transparent', border: '1.5px solid #d1d9e8', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', color: '#6b7a99' },
        btnOrange: { padding: '10px 20px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
        btnGreen: { padding: '10px 20px', background: '#22c55e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
        btnPrint: { padding: '10px 20px', background: '#1a5cb8', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' },
        detailModal: { background: 'white', borderRadius: '16px', width: '700px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' },
        detailRow: { display: 'flex', padding: '10px 0', borderBottom: '1px solid #f0f3f9' },
        detailLabel: { width: '140px', fontWeight: '600', color: '#6b7a99', fontSize: '13px' },
        detailValue: { flex: 1, color: '#0d1b2e', fontSize: '13px' },
        pdfContainer: {
            border: '1px solid #ccd7e8',
            borderRadius: '8px',
            padding: '10px',
            marginBottom: '16px',
            minHeight: '300px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#fafbfc',
            position: 'relative'
        },
        pdfIframe: { width: '100%', height: '400px', border: 'none', borderRadius: '4px' },
        pdfPlaceholder: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', color: '#8fa3bc' },
        pdfError: { color: '#c0392b', fontSize: '13px', textAlign: 'center', padding: '20px' },
        pdfLoading: { color: '#5a7095', fontSize: '13px', textAlign: 'center', padding: '20px' },
        pdfInfo: { fontSize: '11px', color: '#6b7a99', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' },
        notificationPanel: {
            position: 'absolute',
            right: '0',
            top: '45px',
            background: 'white',
            border: '1px solid #eef1f6',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            width: '380px',
            maxHeight: '450px',
            overflowY: 'auto',
            zIndex: 1000,
            padding: '12px',
            borderRadius: '12px'
        },
        notificationItem: { padding: '10px', borderBottom: '1px solid #eee', fontSize: '12px', borderRadius: '8px', marginBottom: '4px', transition: 'background 0.2s' },
        noNotification: { textAlign: 'center', color: '#9aa5be', padding: '20px 10px' }
    };

    const menuItems = [
        { id: 'verification', label: '✅ Vérification' },
        { id: 'historique', label: '📜 Historique' }
    ];

    const NotificationPanel = () => (
        <div style={styles.notificationPanel}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 0 12px 0',
                borderBottom: '1px solid #eef1f6',
                marginBottom: '8px'
            }}>
                <span style={{ fontWeight: '600', fontSize: '14px', color: '#0d1b2e' }}>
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
                                    color: '#1a5cb8',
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
                                    color: '#c0392b',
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
                            cursor: 'pointer',
                            borderLeft: n.read ? '3px solid transparent' : '3px solid #1a5cb8'
                        }}
                        onClick={() => markAsRead(n.id)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <span style={{ fontSize: '13px', color: '#0d1b2e' }}>{n.text}</span>
                            {!n.read && (
                                <span style={{
                                    color: '#1a5cb8',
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
                            color: '#9aa5be',
                            marginTop: '4px'
                        }}>
                            {formatDate(n.date)}
                            {n.status && (
                                <span style={{ marginLeft: '8px', padding: '1px 6px', borderRadius: '10px', background: '#f3f4f6', fontSize: '9px' }}>
                                    {n.status}
                                </span>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
    );

    // 📄 MODAL DE VISUALISATION
    const ViewModal = () => {
        if (!selectedDiplome) return null;

        const statusText = getStatusText(selectedDiplome.statut);
        const etabNom = getEtablissementNom(selectedDiplome);

        return (
            <div style={styles.overlay} onClick={() => setShowViewModal(false)}>
                <div style={styles.detailModal} onClick={e => e.stopPropagation()} id="print-content">
                    <div style={styles.mHeader}>
                        <h3 style={styles.mTitle}>📄 Consulter le diplôme</h3>
                        <button style={styles.mClose} onClick={() => setShowViewModal(false)}>×</button>
                    </div>
                    <div style={styles.mBody}>
                        {/* Section PDF avec bouton crayon */}
                        <div style={{
                            ...styles.pdfContainer,
                            position: 'relative'
                        }}>
                            {/* ✅ BOUTON CRAYON POUR ANNOTER LE PDF */}
                            <div style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                zIndex: 10,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px'
                            }}>
                                <button
                                    onClick={openDrawingTool}
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        background: hasAnnotations ? '#10b981' : '#8b5cf6',
                                        color: 'white',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '18px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                                        transition: 'all 0.3s ease',
                                        position: 'relative'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.transform = 'scale(1.1)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.transform = 'scale(1)';
                                    }}
                                    title={hasAnnotations ? 'Annotations sauvegardées' : 'Annoter le document'}
                                >
                                    ✏️
                                </button>

                                {hasAnnotations && (
                                    <div style={{
                                        width: '10px',
                                        height: '10px',
                                        background: '#10b981',
                                        borderRadius: '50%',
                                        margin: '-5px auto 0',
                                        border: '2px solid white'
                                    }} />
                                )}
                            </div>

                            {/* Contenu PDF */}
                            {pdfLoading ? (
                                <div style={styles.pdfLoading}>
                                    <div>⏳ Chargement du PDF...</div>
                                    <div style={{ marginTop: '8px', fontSize: '12px', color: '#8fa3bc' }}>
                                        Veuillez patienter
                                    </div>
                                </div>
                            ) : pdfError ? (
                                <div style={styles.pdfError}>
                                    <div style={{ fontSize: '40px', marginBottom: '10px' }}>📄</div>
                                    <div style={{ fontWeight: '500', marginBottom: '8px' }}>{pdfError}</div>
                                    <div style={{ fontSize: '12px', color: '#8fa3bc' }}>
                                        {selectedDiplome.fichierPath && selectedDiplome.fichierPath !== 'null' ?
                                            `Chemin du fichier: ${selectedDiplome.fichierPath}` :
                                            'Aucun fichier n\'est associé à ce diplôme'
                                        }
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '12px' }}>
                                        <button
                                            onClick={() => loadPdf(selectedDiplome.id, true)}
                                            style={{
                                                padding: '6px 16px',
                                                background: '#1a5cb8',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '12px'
                                            }}
                                        >
                                            Réessayer
                                        </button>
                                        <label
                                            htmlFor="pdf-upload-modal"
                                            style={{
                                                padding: '6px 16px',
                                                background: '#22c55e',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                display: 'inline-block'
                                            }}
                                        >
                                            {uploadLoading ? '⏳ Upload...' : '📤 Télécharger un PDF'}
                                        </label>
                                        <input
                                            id="pdf-upload-modal"
                                            type="file"
                                            accept=".pdf"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    uploadPdf(selectedDiplome.id, file);
                                                }
                                                e.target.value = '';
                                            }}
                                            disabled={uploadLoading}
                                        />
                                    </div>
                                </div>
                            ) : pdfUrl ? (
                                <>
                                    {annotatedImage && hasAnnotations ? (
                                        <img
                                            src={annotatedImage}
                                            alt="Document annoté"
                                            style={{
                                                width: '100%',
                                                height: '400px',
                                                objectFit: 'contain',
                                                borderRadius: '4px'
                                            }}
                                        />
                                    ) : (
                                        <iframe
                                            src={pdfUrl}
                                            style={styles.pdfIframe}
                                            title="PDF du diplôme"
                                            onError={() => {
                                                setPdfError('Erreur lors du chargement du PDF');
                                                setPdfUrl(null);
                                            }}
                                        />
                                    )}
                                    {pdfFileInfo && (
                                        <div style={styles.pdfInfo}>
                                            <span>📄 {pdfFileInfo.name}</span>
                                            <button
                                                onClick={handleDownloadPdf}
                                                style={{
                                                    padding: '4px 12px',
                                                    background: '#1a5cb8',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '11px'
                                                }}
                                            >
                                                ⬇️ Télécharger
                                            </button>
                                            <button
                                                onClick={() => loadPdf(selectedDiplome.id, true)}
                                                style={{
                                                    padding: '4px 12px',
                                                    background: '#f39c12',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '11px'
                                                }}
                                            >
                                                🔄 Recharger
                                            </button>
                                            {hasAnnotations && (
                                                <span style={{
                                                    padding: '2px 10px',
                                                    borderRadius: '12px',
                                                    background: '#d1fae5',
                                                    color: '#065f46',
                                                    fontSize: '11px',
                                                    fontWeight: '500'
                                                }}>
                                                    ✏️ Annoté
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div style={styles.pdfPlaceholder}>
                                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>📄</div>
                                    <div style={{ fontSize: '14px', fontWeight: '500' }}>
                                        Aucun PDF disponible
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#8fa3bc', marginTop: '4px' }}>
                                        Le fichier PDF n'est pas encore téléchargé pour ce diplôme
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '12px' }}>
                                        <button
                                            onClick={() => loadPdf(selectedDiplome.id, true)}
                                            style={{
                                                padding: '6px 16px',
                                                background: '#1a5cb8',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '12px'
                                            }}
                                        >
                                            Charger le PDF
                                        </button>
                                        <label
                                            htmlFor="pdf-upload-modal-empty"
                                            style={{
                                                padding: '6px 16px',
                                                background: '#22c55e',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                display: 'inline-block'
                                            }}
                                        >
                                            {uploadLoading ? '⏳ Upload...' : '📤 Télécharger un PDF'}
                                        </label>
                                        <input
                                            id="pdf-upload-modal-empty"
                                            type="file"
                                            accept=".pdf"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    uploadPdf(selectedDiplome.id, file);
                                                }
                                                e.target.value = '';
                                            }}
                                            disabled={uploadLoading}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Affichage de l'établissement */}
                        <div style={{
                            background: '#e8f0fe',
                            borderLeft: '4px solid #1a5cb8',
                            padding: '12px 16px',
                            borderRadius: '8px',
                            marginBottom: '16px'
                        }}>
                            <div style={{ fontSize: '13px', color: '#1a5cb8', fontWeight: '600' }}>
                                🏛️ {etabNom !== '-' ? etabNom : 'Établissement non défini'}
                            </div>
                        </div>

                        {/* Détails du diplôme */}
                        {[
                            ['Lauréat', `${selectedDiplome.nomLaureat || ''} ${selectedDiplome.prenomLaureat || ''}`.trim() || 'Non spécifié'],
                            ['CIN/CNE', selectedDiplome.cin || selectedDiplome.cne || '-'],
                            ['Type', selectedDiplome.typeDiplome || '-'],
                            ['Date dépôt', formatDate(selectedDiplome.dateDepotEtablissement || selectedDiplome.dateDepot)],
                            ['Statut', statusText]
                        ].map(([label, val], i) => (
                            <div key={i} style={styles.detailRow}>
                                <div style={styles.detailLabel}>{label} :</div>
                                <div style={styles.detailValue}>{val || '-'}</div>
                            </div>
                        ))}

                        {selectedDiplome.numeroEnvoi && (
                            <div style={styles.detailRow}>
                                <div style={styles.detailLabel}>N° Dossier :</div>
                                <div style={styles.detailValue}><strong>{selectedDiplome.numeroEnvoi}</strong></div>
                            </div>
                        )}
                    </div>
                    <div style={styles.mFooter}>
                        <button style={styles.btnPrint} onClick={handlePrint}>
                            🖨️ Imprimer
                        </button>
                        <button style={styles.btnCancel} onClick={() => setShowViewModal(false)}>
                            Fermer
                        </button>
                        <button style={styles.btnGreen} onClick={() => handleValidate(selectedDiplome.id)}>
                            ✓ Valider
                        </button>
                        <button style={styles.btnOrange} onClick={() => {
                            setShowViewModal(false);
                            handleOpenRejectModal(selectedDiplome);
                        }}>
                            ⚠ Incomplet
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // 📄 MODAL DE REJET
    const RejectModal = React.useMemo(() => {
        if (!showRejectModal || !selectedDiplome) return null;

        return (
            <div style={styles.overlay} onClick={() => setShowRejectModal(false)}>
                <div style={styles.modal} onClick={e => e.stopPropagation()}>
                    <div style={styles.mHeader}>
                        <h3 style={styles.mTitle}>Marquer comme incomplet</h3>
                        <button style={styles.mClose} onClick={() => setShowRejectModal(false)}>×</button>
                    </div>
                    <div style={styles.mBody}>
                        <div style={styles.alertBox}>
                            <span>⚠️</span>
                            <span>Indiquez précisément le motif d'incomplétude.</span>
                        </div>

                        <label style={styles.motifLabel}>Motif prédéfini</label>
                        <select
                            style={styles.motifSelect}
                            value={localMotifRejet}
                            onChange={(e) => {
                                const value = e.target.value;
                                setLocalMotifRejet(value);
                                if (value) setLocalMotifLibre('');
                            }}
                        >
                            <option value="">-- Choisir un motif --</option>
                            {motifsPredefinis.map((m, i) => (
                                <option key={i} value={m}>{m}</option>
                            ))}
                        </select>

                        <label style={{ ...styles.motifLabel, marginTop: '16px' }}>Ou saisir un motif libre *</label>
                        <textarea
                            value={localMotifLibre}
                            onChange={(e) => {
                                const value = e.target.value;
                                setLocalMotifLibre(value);
                                if (value) setLocalMotifRejet('');
                            }}
                            placeholder="Décrire précisément le problème..."
                            style={styles.textarea}
                            rows="4"
                            autoFocus={showRejectModal}
                        />
                    </div>
                    <div style={styles.mFooter}>
                        <button
                            style={styles.btnCancel}
                            onClick={() => {
                                setShowRejectModal(false);
                                setLocalMotifRejet('');
                                setLocalMotifLibre('');
                            }}
                        >
                            Annuler
                        </button>
                        <button
                            style={styles.btnOrange}
                            onClick={handleConfirmReject}
                            disabled={loading}
                        >
                            ⚠️ {loading ? 'Envoi...' : 'Confirmer'}
                        </button>
                    </div>
                </div>
            </div>
        );
    }, [showRejectModal, selectedDiplome, localMotifRejet, localMotifLibre, loading]);

    // 📄 PAGE VÉRIFICATION
    const VerificationPage = () => {
        const diplomesToShow = Array.isArray(filteredDiplomes) ? filteredDiplomes : [];
        const selectedEtabNom = getSelectedEtablissementNom();
        const availableTypes = selectedEtabNom ? getAvailableDiplomeTypes(selectedEtabNom) : [];

        return (
            <>
                <div style={{
                    ...styles.infoText,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}>
                    {selectedEtabNom ? (
                        <span>🏛️ <strong>Établissement sélectionné :</strong> {selectedEtabNom}</span>
                    ) : (
                        <span>Sélectionnez un établissement pour filtrer les dossiers</span>
                    )}
                    <span style={{ fontSize: '13px', color: '#5a7095', fontWeight: '500' }}>
                        📊 {diplomesToShow.length} dossier(s) trouvé(s)
                    </span>
                </div>

                <div style={styles.filterBar}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#5a7095' }}>Établissement :</label>
                        <select
                            style={styles.select}
                            value={selectedEtab}
                            onChange={handleEtabChange}
                        >
                            <option value="">— Tous les établissements —</option>
                            {etablissements.map(e => (
                                <option key={e.id} value={e.id}>{e.nom}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#5a7095' }}>Type de diplôme :</label>
                        <select
                            style={styles.select}
                            value={selectedTypeDiplome}
                            onChange={e => setSelectedTypeDiplome(e.target.value)}
                            disabled={!selectedEtab}
                        >
                            <option value="">— Tous les types —</option>
                            {availableTypes.map((type, index) => (
                                <option key={index} value={type}>{type}</option>
                            ))}
                        </select>
                        {!selectedEtab && (
                            <span style={{ fontSize: '11px', color: '#8fa3bc', marginTop: '4px' }}>
                                ⚠️ Veuillez d'abord sélectionner un établissement
                            </span>
                        )}
                    </div>
                </div>

                <div style={styles.sectionTitle}>📋 Dossiers à vérifier</div>
                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>N° DOSSIER</th>
                                <th style={styles.th}>ÉTABLISSEMENT</th>
                                <th style={styles.th}>CIN/CNE</th>
                                <th style={styles.th}>NOM & PRÉNOM</th>
                                <th style={styles.th}>TYPE</th>
                                <th style={styles.th}>DATE DÉPÔT</th>
                                <th style={styles.th}>STATUT</th>
                                <th style={styles.th}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}>⏳ Chargement...</td></tr>
                            ) : diplomesToShow.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#8fa3bc' }}>
                                    📭 Aucun dossier ne correspond aux critères de recherche
                                </td></tr>
                            ) : (
                                diplomesToShow.map((d, index) => {
                                    const uniqueKey = d.id ? `${d.id}-${index}` : `d-verif-${index}`;
                                    const statusColor = getStatusColor(d.statut);
                                    const statusText = getStatusText(d.statut);
                                    const etabNom = getEtablissementNom(d);
                                    return (
                                        <tr key={uniqueKey}>
                                            <td style={styles.td}><strong>{d.numeroEnvoi || `N°${d.id}`}</strong></td>
                                            <td style={styles.td}>
                                                <span style={{ color: '#1a5cb8', fontWeight: '500' }}>
                                                    {etabNom}
                                                </span>
                                            </td>
                                            <td style={styles.td}><span style={{ color: '#1a5cb8' }}>{d.cin || d.cne || '-'}</span></td>
                                            <td style={styles.td}>{d.nomLaureat || ''} {d.prenomLaureat || ''}</td>
                                            <td style={styles.td}><strong>{d.typeDiplome || '-'}</strong></td>
                                            <td style={styles.td}>{formatDate(d.dateDepotEtablissement || d.dateDepot)}</td>
                                            <td style={styles.td}>
                                                <span style={{ ...styles.statusBadge, background: statusColor.background, color: statusColor.color }}>
                                                    {statusText}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <button
                                                    style={{ ...styles.btnSmall, ...styles.btnOutline }}
                                                    onClick={() => handleViewDetails(d)}
                                                >
                                                    👁️ Voir
                                                </button>
                                                <button style={{ ...styles.btnSmall, ...styles.btnSuccess }} onClick={() => handleValidate(d.id)}>✅ Valider</button>
                                                <button style={{ ...styles.btnSmall, ...styles.btnWarning }} onClick={() => handleOpenRejectModal(d)}>⚠️ Incomplet</button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </>
        );
    };

    // 📄 PAGE HISTORIQUE
    const HistoriquePage = () => {
        const diplomesToShow = Array.isArray(filteredDiplomes) ? filteredDiplomes : [];

        return (
            <>
                <div style={styles.sectionTitle}>📋 Historique des vérifications</div>
                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>N° DOSSIER</th>
                                <th style={styles.th}>LAURÉAT</th>
                                <th style={styles.th}>ÉTABLISSEMENT</th>
                                <th style={styles.th}>TYPE</th>
                                <th style={styles.th}>DATE</th>
                                <th style={styles.th}>STATUT</th>
                                <th style={styles.th}>COMMENTAIRE</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>⏳ Chargement...</td></tr>
                            ) : diplomesToShow.length === 0 ? (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#8fa3bc' }}>📭 Aucun historique</td></tr>
                            ) : (
                                diplomesToShow.map((d, index) => {
                                    const uniqueKey = d.id ? `${d.id}-${index}` : `d-hist-${index}`;
                                    const etabNom = getEtablissementNom(d);
                                    return (
                                        <tr key={uniqueKey}>
                                            <td style={styles.td}><strong>{d.numeroEnvoi || `N°${d.id}`}</strong></td>
                                            <td style={styles.td}>{d.nomLaureat || ''} {d.prenomLaureat || ''}</td>
                                            <td style={styles.td}>
                                                <span style={{ color: '#1a5cb8', fontWeight: '500' }}>
                                                    {etabNom}
                                                </span>
                                            </td>
                                            <td style={styles.td}>{d.typeDiplome || '-'}</td>
                                            <td style={styles.td}>{formatDate(d.dateValidationResponsable || d.dateDepot)}</td>
                                            <td style={styles.td}>{getStatusText(d.statut)}</td>
                                            <td style={styles.td}>{d.motifRejet || 'Conforme'}</td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </>
        );
    };

    return (
        <div style={styles.container}>
            {/* Sidebar */}
            <div style={styles.sidebar}>
                <div style={styles.sidebarHeader}>
                    <div style={styles.sidebarLogo}>
                        <svg width="28" height="28" viewBox="0 0 20 20" fill="white">
                            <path d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"/>
                        </svg>
                    </div>
                    <div style={styles.sidebarTitle}>DiplomaTrack</div>
                    <div style={styles.sidebarSubtitle}>Service Présidence</div>
                </div>
                <div style={styles.sidebarNav}>
                    {menuItems.map(item => (
                        <div
                            key={item.id}
                            onClick={() => setActiveMenu(item.id)}
                            style={{
                                ...styles.navItem,
                                ...(activeMenu === item.id ? styles.navItemActive : {})
                            }}
                        >
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>
                <div style={styles.sidebarFooter}>
                    <div style={styles.userInfo}>
                        <div style={styles.userAvatar}>FZ</div>
                        <div>
                            <div style={styles.userName}>Fatima Zahra</div>
                            <div style={styles.userRole}>Service Présidence</div>
                        </div>
                        <button style={styles.logoutIcon} onClick={onLogout}>←</button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={styles.mainContent}>
                {/* Header */}
                <div style={styles.header}>
                    <h1 style={styles.headerTitle}>
                        {activeMenu === 'verification' ? 'Vérification des diplômes' : 'Historique de vérification'}
                    </h1>
                    <div style={{ position: 'relative' }}>
                        <button
                            style={styles.notificationBtn}
                            onClick={() => setShowNotifications(!showNotifications)}
                            title="Notifications"
                        >
                            🔔
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: '#e74c3c',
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
                </div>

                {/* Content */}
                <div style={styles.contentArea}>
                    {message && (
                        <div style={{
                            padding: '12px 16px',
                            background: (message?.includes('✅')) ? '#d6f0e2' : '#fde8e6',
                            color: (message?.includes('✅')) ? '#1a7a4a' : '#c0392b',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            borderLeft: `4px solid ${(message?.includes('✅')) ? '#1a7a4a' : '#c0392b'}`
                        }}>
                            {message}
                        </div>
                    )}
                    {activeMenu === 'verification' ? <VerificationPage /> : <HistoriquePage />}
                </div>
            </div>

            {/* Modals */}
            {showViewModal && <ViewModal />}
            {RejectModal}

            {/* Outil de dessin */}
            {showDrawingTool && (
                <PdfDrawingTool
                    onSave={handleSaveAnnotations}
                    onClose={() => setShowDrawingTool(false)}
                    pdfUrl={pdfUrl}
                    initialImage={annotatedImage}
                />
            )}
        </div>
    );
};

export default ResponsableDashboard;