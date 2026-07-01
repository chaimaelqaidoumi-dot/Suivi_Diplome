import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/dashboard.css';

const DepotForm = ({ etablissements, user, onSuccess }) => {
    const [formData, setFormData] = useState({
        file: null,
        cin: '',
        cne: '',
        nomLaureat: '',
        prenomLaureat: '',
        typeDiplome: '',
        typeFormation: 'Initiale',
        anneeUniversitaire: '',
        numeroEnvoi: '',
        idEtablissement: '',
        dateSignatureDoyen: '',
        observations: '',
        dateDepot: new Date().toISOString().split('T')[0]
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isHoveringFile, setIsHoveringFile] = useState(false);

    // 🗺️ Cartographie complète avec intégration du Doctorat là où il est dispensé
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

    const getSelectedEtabNom = () => {
        const selectedEtab = etablissements.find(etab => etab.id === parseInt(formData.idEtablissement));
        return selectedEtab ? selectedEtab.nom : '';
    };

    const etabNom = getSelectedEtabNom();
    const natureFormationKey = formData.typeFormation === 'Continue' ? 'continue' : 'initiale';

    const diplomesDisponibles = etabNom && catalogueTypesDiplomes[etabNom]
        ? catalogueTypesDiplomes[etabNom][natureFormationKey]
        : [];

    useEffect(() => {
        setFormData(prev => ({ ...prev, typeDiplome: '' }));
    }, [formData.idEtablissement, formData.typeFormation]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData(prev => ({ ...prev, file }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.file) {
            setMessage('Veuillez joindre le diplôme numérisé (PDF)');
            setMessageType('error');
            return;
        }
        if (!formData.idEtablissement) {
            setMessage('Veuillez sélectionner un établissement');
            setMessageType('error');
            return;
        }
        if (!formData.typeDiplome) {
            setMessage('Veuillez sélectionner le type de diplôme');
            setMessageType('error');
            return;
        }
        if (!formData.numeroEnvoi) {
            setMessage('Veuillez saisir le numéro de bordereau');
            setMessageType('error');
            return;
        }

        setLoading(true);
        setMessage('');

        const data = new FormData();
        data.append('fichier', formData.file);
        data.append('cin', formData.cin.trim());
        data.append('cne', formData.cne.trim());
        data.append('nomLaureat', formData.nomLaureat.trim());
        data.append('prenomLaureat', formData.prenomLaureat.trim());
        data.append('typeDiplome', formData.typeDiplome);
        data.append('typeFormation', formData.typeFormation);
        data.append('anneeUniversitaire', formData.anneeUniversitaire.trim());
        data.append('numeroEnvoi', formData.numeroEnvoi.trim());
        data.append('idEtablissement', formData.idEtablissement);
        data.append('etablissementNom', etabNom);
        data.append('dateSignatureDoyen', formData.dateSignatureDoyen);
        data.append('observations', formData.observations);
        data.append('dateDepot', formData.dateDepot);

        try {
             const response = await axios.post('http://localhost:8081/api/diplomes/upload-lot', data, {
                        headers: {
                            'Content-Type': 'multipart/form-data'
                        }
                    });

                    console.log('✅ Réponse du serveur:', response.data);

                     // ✅ Vérifier le chemin du fichier dans la réponse
                            let fichierPath = response.data?.fichierPath ||
                                             response.data?.diplome?.fichierPath ||
                                             response.data?.fichier_path ||
                                             response.data?.filePath;

                            if (fichierPath) {
                                console.log('📄 Chemin du PDF stocké:', fichierPath);
                                setMessage(`Dossier envoyé avec succès ! PDF: ${fichierPath}`);

                                // 🔥 Émettre un événement pour notifier le dashboard de mise à jour
                                const event = new CustomEvent('diplomeUploaded', {
                                    detail: {
                                        diplomeId: response.data?.diplome?.id || response.data?.id,
                                        fichierPath: fichierPath
                                    }
                                });
                                window.dispatchEvent(event);
                            } else {
                                setMessage('Dossier envoyé avec succès !');
                            }
                            setMessageType('success');

            setFormData({
                file: null,
                cin: '',
                cne: '',
                nomLaureat: '',
                prenomLaureat: '',
                typeDiplome: '',
                typeFormation: 'Initiale',
                anneeUniversitaire: '',
                numeroEnvoi: '',
                idEtablissement: '',
                dateSignatureDoyen: '',
                observations: '',
                dateDepot: new Date().toISOString().split('T')[0]
            });

            const fileInput = document.getElementById('file-input');
            if (fileInput) fileInput.value = '';

            if (onSuccess) onSuccess();
            setTimeout(() => setMessage(''), 4000);

        } catch (error) {
            console.error("❌ Erreur lors de la soumission :", error);
            const errorMsg = error.response?.data?.message || error.response?.data || 'Erreur lors du dépôt';
            setMessage(typeof errorMsg === 'string' ? errorMsg : 'Erreur serveur lors de l\'envoi du lot');
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: { maxWidth: '1000px', margin: '0 auto', background: '#fff', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
        header: { padding: '24px 32px', borderBottom: '1px solid #eef2f6' },
        headerTitle: { fontSize: '24px', fontWeight: '600', color: '#1a2c3e', marginBottom: '4px' },
        headerSubtitle: { fontSize: '14px', color: '#6c7a8e' },
        form: { padding: '32px' },
        section: { marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid #eef2f6' },
        sectionTitle: { fontSize: '16px', fontWeight: '600', color: '#1a2c3e', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' },
        sectionIcon: { fontSize: '20px' },
        grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' },
        field: { display: 'flex', flexDirection: 'column', gap: '6px' },
        label: { fontSize: '13px', fontWeight: '500', color: '#4a5a72', marginBottom: '2px' },
        required: { color: '#e74c3c', marginLeft: '4px' },
        input: { padding: '10px 14px', border: '1px solid #dce3ec', borderRadius: '8px', fontSize: '14px', outline: 'none', fontFamily: 'inherit' },
        select: { padding: '10px 14px', border: '1px solid #dce3ec', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#fff', cursor: 'pointer' },
        textarea: { padding: '10px 14px', border: '1px solid #dce3ec', borderRadius: '8px', fontSize: '14px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' },
        fileArea: { border: '2px dashed #dce3ec', borderRadius: '12px', padding: '40px 20px', textAlign: 'center', background: '#fafbfd', cursor: 'pointer', transition: 'all 0.2s' },
        fileAreaHover: { borderColor: '#1a5cb8', background: '#f0f4fa' },
        fileIcon: { fontSize: '48px', marginBottom: '12px' },
        fileText: { fontSize: '14px', color: '#4a5a72', marginBottom: '8px' },
        fileHint: { fontSize: '12px', color: '#8c9ab0' },
        fileName: { marginTop: '12px', fontSize: '13px', color: '#1a5cb8', fontWeight: '500' },
        actions: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '16px' },
        btnReset: { padding: '10px 20px', background: '#fff', border: '1px solid #dce3ec', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', color: '#6c7a8e' },
        btnSubmit: { padding: '10px 28px', background: '#1a5cb8', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', color: '#fff' },
        userInfo: { marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #eef2f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#6c7a8e' },
        messageBox: { padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px' },
        successBox: { backgroundColor: '#e8f5e9', color: '#2e7d32', border: '1px solid #c8e6c9' },
        errorBox: { backgroundColor: '#ffebee', color: '#c62828', border: '1px solid #ffcdd2' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.headerTitle}>Déposer un lot de diplômes</h2>
                <p style={styles.headerSubtitle}>Remplissez tous les champs obligatoires (*)</p>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
                {message && (
                    <div style={{ ...styles.messageBox, ...(messageType === 'success' ? styles.successBox : styles.errorBox) }}>
                        {message}
                    </div>
                )}

                {/* Section 1: Informations du lot */}
                <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                        <span style={styles.sectionIcon}>📦</span>
                        INFORMATIONS DU LOT / ÉTABLISSEMENT
                    </div>

                    <div style={styles.grid2}>
                        <div style={styles.field}>
                            <label style={styles.label}>Établissement <span style={styles.required}>*</span></label>
                            <select
                                name="idEtablissement"
                                value={formData.idEtablissement}
                                onChange={handleChange}
                                style={styles.select}
                                required
                            >
                                <option value="">-- Sélectionner --</option>
                                {etablissements && etablissements.map(etab => (
                                    <option key={etab.id} value={etab.id}>
                                        {etab.nom}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Type de formation <span style={styles.required}>*</span></label>
                            <select
                                name="typeFormation"
                                value={formData.typeFormation}
                                onChange={handleChange}
                                style={styles.select}
                                required
                            >
                                <option value="">-- Sélectionner la Formation --</option>
                                <option value="Initiale">Formation Initiale</option>
                                <option value="Continue">Formation Continue</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.grid2}>
                        <div style={styles.field}>
                            <label style={styles.label}>Type de diplôme <span style={styles.required}>*</span></label>
                            <select
                                name="typeDiplome"
                                value={formData.typeDiplome}
                                onChange={handleChange}
                                style={styles.select}
                                disabled={!formData.idEtablissement}
                                required
                            >
                                <option value="">-- Sélectionner le diplôme --</option>
                                {diplomesDisponibles.map((diplome, i) => (
                                    <option key={i} value={diplome}>{diplome}</option>
                                ))}
                            </select>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Année Universitaire <span style={styles.required}>*</span></label>
                            <input
                                type="text"
                                name="anneeUniversitaire"
                                value={formData.anneeUniversitaire}
                                onChange={handleChange}
                                placeholder="Ex: 2025/2026"
                                style={styles.input}
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.grid2}>
                        <div style={styles.field}>
                            <label style={styles.label}>Date de signature du Doyen</label>
                            <input
                                type="date"
                                name="dateSignatureDoyen"
                                value={formData.dateSignatureDoyen}
                                onChange={handleChange}
                                style={styles.input}
                            />
                        </div>
                    </div>
                </div>

                {/* Section 2: Informations du lauréat */}
                <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                        <span style={styles.sectionIcon}>🎓</span>
                        INFORMATIONS DU LAURÉAT
                    </div>

                    <div style={styles.grid2}>
                        <div style={styles.field}>
                            <label style={styles.label}>Nom du lauréat <span style={styles.required}>*</span></label>
                            <input
                                type="text"
                                name="nomLaureat"
                                value={formData.nomLaureat}
                                onChange={handleChange}
                                placeholder="Nom de famille"
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Prénom du lauréat <span style={styles.required}>*</span></label>
                            <input
                                type="text"
                                name="prenomLaureat"
                                value={formData.prenomLaureat}
                                onChange={handleChange}
                                placeholder="Prénom"
                                style={styles.input}
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.grid2}>
                        <div style={styles.field}>
                            <label style={styles.label}>CIN <span style={styles.required}>*</span></label>
                            <input
                                type="text"
                                name="cin"
                                value={formData.cin}
                                onChange={handleChange}
                                placeholder="Ex: AA123456"
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>CNE <span style={styles.required}>*</span></label>
                            <input
                                type="text"
                                name="cne"
                                value={formData.cne}
                                onChange={handleChange}
                                placeholder="Ex: M123456789"
                                style={styles.input}
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Section 3: Pièces jointes */}
                <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                        <span style={styles.sectionIcon}>📎</span>
                        PIÈCES JOINTES
                    </div>

                    <div
                        style={{
                            ...styles.fileArea,
                            ...(isHoveringFile ? styles.fileAreaHover : {})
                        }}
                        onMouseEnter={() => setIsHoveringFile(true)}
                        onMouseLeave={() => setIsHoveringFile(false)}
                        onClick={() => document.getElementById('file-input').click()}
                    >
                        <div style={styles.fileIcon}>📄</div>
                        <div style={styles.fileText}>Cliquer pour joindre le diplôme numérisé (PDF)</div>
                        <div style={styles.fileHint}>Format accepté : PDF — Max 10 Mo</div>
                        <input
                            id="file-input"
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        {formData.file && (
                            <div style={styles.fileName}>✓ {formData.file.name}</div>
                        )}
                    </div>
                </div>

                {/* Section 4: Informations complémentaires */}
                <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                        <span style={styles.sectionIcon}>🏷️</span>
                        INFORMATIONS COMPLÉMENTAIRES
                    </div>

                    <div style={styles.grid2}>
                        <div style={styles.field}>
                            <label style={styles.label}>Numéro de bordereau <span style={styles.required}>*</span></label>
                            <input
                                type="text"
                                name="numeroEnvoi"
                                value={formData.numeroEnvoi}
                                onChange={handleChange}
                                placeholder="N° du bordereau de dépôt physique"
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Date de dépôt</label>
                            <input
                                type="date"
                                name="dateDepot"
                                value={formData.dateDepot}
                                onChange={handleChange}
                                style={styles.input}
                            />
                        </div>
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Observations</label>
                        <textarea
                            name="observations"
                            value={formData.observations}
                            onChange={handleChange}
                            placeholder="Remarques éventuelles..."
                            rows="3"
                            style={styles.textarea}
                        />
                    </div>
                </div>

                {/* Actions du formulaire */}
                <div style={styles.userInfo}>
                    <div></div>
                    <div style={styles.actions}>
                        <button type="button" style={styles.btnReset} onClick={() => {
                            setFormData({
                                file: null,
                                cin: '',
                                cne: '',
                                nomLaureat: '',
                                prenomLaureat: '',
                                typeDiplome: '',
                                typeFormation: 'Initiale',
                                anneeUniversitaire: '',
                                numeroEnvoi: '',
                                idEtablissement: '',
                                dateSignatureDoyen: '',
                                observations: '',
                                dateDepot: new Date().toISOString().split('T')[0]
                            });
                            const fileInput = document.getElementById('file-input');
                            if (fileInput) fileInput.value = '';
                        }}>
                            Réinitialiser
                        </button>
                        <button type="submit" style={styles.btnSubmit} disabled={loading}>
                            {loading ? "Envoi en cours..." : "Envoyer le dossier"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default DepotForm;