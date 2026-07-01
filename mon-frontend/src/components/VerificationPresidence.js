import React, { useState, useEffect } from 'react';
import axios from 'axios';

const VerificationPresidence = ({ user, onVerificationComplete }) => {
    const [diplomes, setDiplomes] = useState([]);
    const [selectedDiplome, setSelectedDiplome] = useState(null);
    const [loading, setLoading] = useState(false);
    const [etablissementFilter, setEtablissementFilter] = useState('all');
    const [showRejetModal, setShowRejetModal] = useState(false);
    const [diplomeToReject, setDiplomeToReject] = useState(null);
    const [motifRejet, setMotifRejet] = useState('');
    const [motifLibre, setMotifLibre] = useState('');

    const motifsPredefinis = [F
        "Relevé de notes manquant",
        "Copie de la CIN manquante",
        "Signature du Doyen illisible",
        "Photo non conforme",
        "Erreur sur le nom du lauréat",
        "Document endommagé"
    ];

    const mockDiplomes = [
        { id: 1, numeroEnvoiEtablissement: 'D-001', etudiantNom: 'Youssef', etudiantPrenom: 'Amrani', typeDiplome: 'Licence', filiere: 'Informatique', statut: 'DEPOSE_ETABLISSEMENT', dateDepotEtablissement: '2025-01-14', etablissement: 'FST', doyenNom: 'Pr. Ahmed Benjelloun' },
        { id: 2, numeroEnvoiEtablissement: 'D-002', etudiantNom: 'Nadia', etudiantPrenom: 'Bouchta', typeDiplome: 'Master', filiere: 'Gestion', statut: 'EN_VALIDATION', dateDepotEtablissement: '2025-01-14', etablissement: 'FST', doyenNom: 'Pr. Ahmed Benjelloun' }
    ];

    useEffect(() => { fetchDiplomes(); }, []);

    const fetchDiplomes = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8081/api/diplomes/a-verifier');
            setDiplomes(response.data?.length > 0 ? response.data : mockDiplomes);
        } catch {
            setDiplomes(mockDiplomes);
        } finally {
            setLoading(false);
        }
    };

    const handleDecision = async (id, action, motif = null) => {
        setLoading(true);
        try {
            await axios.put(`http://localhost:8081/api/diplomes/${id}/decider`, { action, motif });
            await fetchDiplomes();
            if (onVerificationComplete) onVerificationComplete();
        } catch {
            alert('Erreur lors du traitement');
        } finally {
            setLoading(false);
        }
    };

    const handleRejetClick = (diplome) => {
        setDiplomeToReject(diplome);
        setMotifRejet('');
        setMotifLibre('');
        setShowRejetModal(true);
    };

    const handleConfirmerRejet = async () => {
        const motifFinal = motifRejet || motifLibre;
        if (!motifFinal.trim()) { alert('Veuillez saisir un motif'); return; }
        await handleDecision(diplomeToReject.id, 'REJETER', motifFinal);
        setShowRejetModal(false);
        setDiplomeToReject(null);
    };

    const filteredDiplomes = diplomes.filter(d =>
        etablissementFilter === 'all' || d.etablissement === etablissementFilter
    );

    // ─── Styles ───────────────────────────────────────────────────────────────
    const s = {
        container:    { padding: '24px', maxWidth: '1400px', margin: '0 auto', fontFamily: "'Segoe UI', Arial, sans-serif", direction: 'ltr' },
        title:        { fontSize: '22px', fontWeight: '700', color: '#0d1b2e', marginBottom: '6px' },
        subtitle:     { fontSize: '13px', color: '#6b7a99', marginBottom: '24px' },
        filterBar:    { background: '#f4f6fb', borderRadius: '12px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
        filterLabel:  { fontSize: '13px', fontWeight: '600', color: '#4a5568', whiteSpace: 'nowrap' },
        filterSelect: { padding: '9px 14px', border: '1.5px solid #d1d9e8', borderRadius: '8px', fontSize: '14px', background: 'white', color: '#0d1b2e', cursor: 'pointer' },
        statsBadge:   { background: '#e8edf8', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', color: '#1a5cb8', fontWeight: '500', whiteSpace: 'nowrap' },
        sectionTitle: { fontSize: '15px', fontWeight: '600', color: '#0d1b2e', marginBottom: '14px' },
        tableWrapper: { overflowX: 'auto', borderRadius: '12px', border: '1px solid #e8edf5' },
        table:        { width: '100%', borderCollapse: 'collapse' },
        th:           { padding: '12px 16px', textAlign: 'left', background: '#f8f9fc', borderBottom: '1px solid #e8edf5', fontWeight: '600', color: '#6b7a99', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' },
        td:           { padding: '14px 16px', textAlign: 'left', borderBottom: '1px solid #f0f3f9', fontSize: '13px', color: '#0d1b2e' },
        badge:        { display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', background: '#fff3cd', color: '#b7791f' },
        btnSee:       { padding: '6px 14px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', background: 'transparent', border: '1.5px solid #3b82f6', color: '#3b82f6', marginRight: '6px' },
        btnValidate:  { padding: '6px 14px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', background: '#22c55e', border: 'none', color: 'white', marginRight: '6px' },
        btnIncomplete:{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', background: '#ef4444', border: 'none', color: 'white' },

        // ── Modal partagé ──
        overlay:      { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
        modal:        { background: 'white', borderRadius: '16px', width: '480px', maxWidth: '92vw', boxShadow: '0 20px 60px rgba(0,0,0,0.18)', direction: 'ltr' },
        mHeader:      { padding: '20px 24px 16px', borderBottom: '1px solid #eef1f8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
        mTitle:       { fontSize: '17px', fontWeight: '700', color: '#0d1b2e', margin: 0 },
        mClose:       { background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#9aa5be', lineHeight: 1 },
        mBody:        { padding: '20px 24px' },
        mFooter:      { padding: '16px 24px', borderTop: '1px solid #eef1f8', display: 'flex', justifyContent: 'flex-end', gap: '10px' },

        // ── Alerte jaune ──
        alertBox:     { background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '13px', color: '#92400e' },

        // ── Motif ──
        motifLabel:   { fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px', display: 'block' },
        motifSelect:  { width: '100%', padding: '11px 14px', border: '1.5px solid #3b82f6', borderRadius: '9px', fontSize: '14px', color: '#0d1b2e', background: 'white', cursor: 'pointer', outline: 'none', boxSizing: 'border-box' },
        orLabel:      { fontSize: '13px', fontWeight: '600', color: '#374151', margin: '16px 0 8px', display: 'block' },

        // ── TEXTAREA CORRIGÉ : direction ltr + text-align left ──
        textarea:     {
            width: '100%',
            padding: '11px 14px',
            border: '1.5px solid #d1d9e8',
            borderRadius: '9px',
            fontSize: '14px',
            minHeight: '90px',
            resize: 'vertical',
            fontFamily: "'Segoe UI', Arial, sans-serif",
            color: '#0d1b2e',
            direction: 'ltr',        // ← corrige l'écriture inversée
            textAlign: 'left',       // ← force l'alignement gauche
            boxSizing: 'border-box',
            outline: 'none'
        },

        btnCancel:    { padding: '10px 20px', background: 'transparent', border: '1.5px solid #d1d9e8', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', color: '#6b7a99', fontWeight: '500' },
        btnConfirmOrange: { padding: '10px 20px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' },
        btnConfirmGreen:  { padding: '10px 20px', background: '#22c55e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },

        // ── Détail modal ──
        detailModal:  { background: 'white', borderRadius: '16px', width: '500px', maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.18)', direction: 'ltr' },
        detailRow:    { display: 'flex', padding: '10px 0', borderBottom: '1px solid #f0f3f9' },
        detailLabel:  { width: '140px', fontWeight: '600', color: '#6b7a99', fontSize: '13px', flexShrink: 0 },
        detailValue:  { flex: 1, color: '#0d1b2e', fontSize: '13px' },
    };

    // ─── Modal Détails ────────────────────────────────────────────────────────
    const DetailsModal = () => {
        if (!selectedDiplome) return null;
        return (
            <div style={s.overlay} onClick={() => setSelectedDiplome(null)}>
                <div style={s.detailModal} onClick={e => e.stopPropagation()}>
                    <div style={s.mHeader}>
                        <h3 style={s.mTitle}>📄 Consulter le diplôme</h3>
                        <button style={s.mClose} onClick={() => setSelectedDiplome(null)}>×</button>
                    </div>
                    <div style={s.mBody}>
                        {[
                            ['N° Dossier', <strong>{selectedDiplome.numeroEnvoiEtablissement}</strong>],
                            ['Lauréat', `${selectedDiplome.nomLaureat || ''} ${selectedDiplome.prenomLaureat || ''}`],
                            ['Établissement', selectedDiplome.nomEtablissement || 'Non défini'],
                            ['Type', selectedDiplome.typeDiplome || '-'],
                            ['Date dépôt', selectedDiplome.dateDepot?.split('T')[0] || '-'],
                        ].map(([label, val], i) => (
                            <div key={i} style={s.detailRow}>
                                <div style={s.detailLabel}>{label} :</div>
                                <div style={s.detailValue}>{val}</div>
                            </div>
                        ))}
                    </div>
                        ))}
                    </div>
                    <div style={s.mFooter}>
                        <button style={s.btnCancel} onClick={() => setSelectedDiplome(null)}>Fermer</button>
                        <button style={s.btnConfirmGreen} onClick={() => { handleDecision(selectedDiplome.id, 'VALIDER'); setSelectedDiplome(null); }}>✓ Valider</button>
                        <button style={s.btnConfirmOrange} onClick={() => { setSelectedDiplome(null); handleRejetClick(selectedDiplome); }}>⚠ Incomplet</button>
                    </div>
                </div>
            </div>
        );
    };

    // ─── Modal Incomplet ──────────────────────────────────────────────────────
    const RejetModal = () => {
        if (!diplomeToReject) return null;
        return (
            <div style={s.overlay} onClick={() => setShowRejetModal(false)}>
                <div style={s.modal} onClick={e => e.stopPropagation()}>
                    <div style={s.mHeader}>
                        <h3 style={s.mTitle}>Marquer comme incomplet</h3>
                        <button style={s.mClose} onClick={() => setShowRejetModal(false)}>×</button>
                    </div>
                    <div style={s.mBody}>
                        {/* Alerte jaune */}
                        <div style={s.alertBox}>
                            <span style={{ fontSize: '16px' }}>⚠️</span>
                            <span>Indiquez précisément le motif d'incomplétude. Une notification sera envoyée à l'établissement.</span>
                        </div>

                        {/* Motif prédéfini — vrai <select> natif */}
                        <label style={s.motifLabel}>Motif prédéfini</label>
                        <select
                            style={s.motifSelect}
                            value={motifRejet}
                            onChange={e => { setMotifRejet(e.target.value); if (e.target.value) setMotifLibre(''); }}
                        >
                            <option value="">-- Choisir un motif --</option>
                            {motifsPredefinis.map((m, i) => <option key={i} value={m}>{m}</option>)}
                        </select>

                        {/* Motif libre */}
                        <label style={s.orLabel}>Ou saisir un motif libre *</label>
                        <textarea
                            value={motifLibre}
                            onChange={e => { setMotifLibre(e.target.value); if (e.target.value) setMotifRejet(''); }}
                            placeholder="Décrire précisément le problème..."
                            style={s.textarea}
                            dir="ltr"   // ← attribut HTML en plus du style
                        />
                    </div>
                    <div style={s.mFooter}>
                        <button style={s.btnCancel} onClick={() => setShowRejetModal(false)}>Annuler</button>
                        <button style={s.btnConfirmOrange} onClick={handleConfirmerRejet} disabled={loading}>
                            <span>⚠</span>
                            {loading ? 'Envoi...' : 'Confirmer'}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // ─── Rendu principal ──────────────────────────────────────────────────────
    return (
        <div style={s.container}>
            <h1 style={s.title}>Vérification des diplômes</h1>
            <p style={s.subtitle}>Sélectionnez l'établissement dont vous êtes responsable, puis consultez et vérifiez chaque diplôme avant validation.</p>

            <div style={s.filterBar}>
                <label style={s.filterLabel}>Établissement :</label>
                <select style={s.filterSelect} value={etablissementFilter} onChange={e => setEtablissementFilter(e.target.value)}>
                    <option value="all">— Tous les établissements —</option>
                    <option value="FST">FST</option>
                    <option value="EST">EST</option>
                </select>
                <div style={s.statsBadge}>📋 {filteredDiplomes.length} dossier(s) en attente</div>
            </div>

            <h3 style={s.sectionTitle}>📁 Dossiers en attente de vérification</h3>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#6b7a99' }}>Chargement...</div>
            ) : filteredDiplomes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#6b7a99' }}>✅ Aucun dossier en attente</div>
            ) : (
                <div style={s.tableWrapper}>
                    <table style={s.table}>
                        <thead>
                            <tr>
                                {['N° DOSSIER', 'LAURÉAT', 'ÉTABLISSEMENT', 'FILIÈRE', 'STATUT', 'ACTIONS'].map(h => (
                                    <th key={h} style={s.th}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDiplomes.map(d => (
                                <tr key={d.id}>
                                    {/* Utilisation des champs correspondants au DTO */}
                                    <td style={s.td}><strong>{d.numeroEnvoiEtablissement || `D-${d.id}`}</strong></td>

                                    {/* Utilisation de nomLaureat et prenomLaureat du DTO */}
                                    <td style={s.td}>{d.nomLaureat} {d.prenomLaureat}</td>

                                    {/* Utilisation de nomEtablissement du DTO */}
                                    <td style={s.td}>{d.nomEtablissement || 'Non défini'}</td>

                                    <td style={s.td}>
                                        <span style={s.badge}>📤 {d.statut || 'Déposé'}</span>
                                    </td>

                                    <td style={s.td}>
                                        <button style={s.btnSee}       onClick={() => setSelectedDiplome(d)}>👁️ Voir</button>
                                        <button style={s.btnValidate}  onClick={() => handleDecision(d.id, 'VALIDER')}>✓ Valider</button>
                                        <button style={s.btnIncomplete} onClick={() => handleRejetClick(d)}>⚠ Incomplet</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedDiplome && <DetailsModal />}
            {showRejetModal && <RejetModal />}
        </div>
    );
};

export default VerificationPresidence;