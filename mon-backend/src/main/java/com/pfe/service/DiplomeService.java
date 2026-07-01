package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.HistoriqueEtape;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import com.pfe.repository.HistoriqueEtapeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class DiplomeService {

    @Autowired
    private DiplomeRepository diplomeRepository;

    @Autowired
    private HistoriqueEtapeRepository historiqueRepository;

    @Autowired
    private NotificationService notificationService;

    // --- LECTURE ---

    public List<Diplome> getAllDiplomes() {
        return diplomeRepository.findAll();
    }

    public Diplome getDiplomeById(Long id) {
        return diplomeRepository.findById(id).orElse(null);
    }

    public List<Diplome> getDiplomesPretsPourBordereau() {
        return diplomeRepository.findByStatut(StatutDiplome.SIGNE_VP);
    }

    public List<Diplome> getDiplomesACorriger(Long etabId) {
        return diplomeRepository.findByEtablissementIdAndStatut(etabId, StatutDiplome.INCOMPLET);
    }

    public List<HistoriqueEtape> getHistorique(Long diplomeId) {
        Diplome diplome = diplomeRepository.findById(diplomeId).orElse(null);
        return (diplome != null) ? historiqueRepository.findByDiplomeOrderByDateHeureAsc(diplome) : List.of();
    }

    public List<Diplome> getDiplomesParStatut(String statutStr) {
        try {
            return diplomeRepository.findByStatut(StatutDiplome.valueOf(statutStr));
        } catch (IllegalArgumentException e) {
            return List.of();
        }
    }

    // --- OUTILS INTERNES ---

    private Diplome decollerDiplome(Long id) {
        return diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable avec l'id : " + id));
    }

    private void enregistrerHistorique(Diplome diplome, StatutDiplome statut, String commentaire) {
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(statut);
        historique.setCommentaire(commentaire);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);
    }

    // ========== 📤 MÉTHODE DE MISE À JOUR DU FICHIER PATH ==========

    /**
     * Met à jour le chemin du fichier PDF pour un diplôme
     */
    @Transactional
    public Diplome updateFichierPath(Long id, String fichierPath) {
        System.out.println("🔍 updateFichierPath - ID: " + id);
        System.out.println("🔍 updateFichierPath - fichierPath: " + fichierPath);

        Diplome diplome = decollerDiplome(id);
        diplome.setFichierPath(fichierPath);

        Diplome updated = diplomeRepository.save(diplome);

        System.out.println("🔍 Après save - ID: " + updated.getId());
        System.out.println("🔍 Après save - fichierPath: " + updated.getFichierPath());

        // Ajouter un historique pour tracer la modification
        enregistrerHistorique(updated, updated.getStatut(),
                "PDF uploadé - Chemin: " + fichierPath);

        return updated;
    }

    /**
     * Mettre à jour un diplôme (pour le fichierPath et autres champs)
     * Cette méthode est utilisée par l'upload de PDF
     */
    public Diplome updateDiplome(Diplome diplome) {
        // Vérifier que le diplôme existe
        if (diplome.getId() == null || !diplomeRepository.existsById(diplome.getId())) {
            throw new RuntimeException("Diplôme introuvable avec l'id : " + diplome.getId());
        }

        // Sauvegarder les modifications
        Diplome updatedDiplome = diplomeRepository.save(diplome);

        // Ajouter un historique pour tracer la modification
        enregistrerHistorique(updatedDiplome, updatedDiplome.getStatut(),
                "Mise à jour du diplôme - Fichier: " + diplome.getFichierPath());

        return updatedDiplome;
    }

    // --- METIER & NOTIFICATIONS ---


    /**
     * 1. Action : Nouveau dépôt de lot par le BO Établissement
     */
    public Diplome deposerDiplome(Diplome diplome, String numeroLot) {
        // 🔥 IMPORTANT: Utiliser l'objet diplôme reçu, pas en créer un nouveau
        System.out.println("🔍 deposerDiplome - Début");
        System.out.println("🔍 deposerDiplome - Nom: " + diplome.getNomLaureat());
        System.out.println("🔍 deposerDiplome - FichierPath reçu: " + diplome.getFichierPath());

        // Mettre à jour le statut et la date
        diplome.setStatut(StatutDiplome.DEPOSE_ETABLISSEMENT);
        diplome.setDateDepotEtablissement(LocalDateTime.now());

        // 🔥 NE PAS ÉCRASER LE fichierPath
        // Sauvegarder le diplôme avec toutes ses informations
        Diplome sauve = diplomeRepository.save(diplome);

        System.out.println("🔍 deposerDiplome - Après save ID: " + sauve.getId());
        System.out.println("🔍 deposerDiplome - Après save FichierPath: " + sauve.getFichierPath());

        // Enregistrer l'historique
        enregistrerHistorique(sauve, StatutDiplome.DEPOSE_ETABLISSEMENT, "Nouveau dépôt - Lot: " + numeroLot);

        // Notifier
        notificationService.notifierDepotDiplomesBOPresidence(List.of(sauve), numeroLot);

        return sauve;
    }

    /**
     * 2. Action : Le BO Présidence envoie le diplôme au Service Présidence
     */
    public void transmettreLotPresidence(List<Long> diplomeIds, String numeroLot) {
        List<Diplome> diplomes = diplomeRepository.findAllById(diplomeIds);
        for (Diplome diplome : diplomes) {
            diplome.setStatut(StatutDiplome.EN_VALIDATION);
            diplomeRepository.save(diplome);
            enregistrerHistorique(diplome, StatutDiplome.EN_VALIDATION, "Transmis au Service Présidence - Lot: " + numeroLot);
        }
        notificationService.notifierDepotAuServicePresidence(diplomes, numeroLot);
    }

    /**
     * 3. Action : Enregistrer l'arrivée à la présidence (recevoir-bo)
     */
    public void recevoirArriveePresidence(Long id, String numeroArrivee) {
        try {
            Diplome diplome = decollerDiplome(id);
            diplome.setNumeroEnvoiArriveePresidence(numeroArrivee);
            diplome.setStatut(StatutDiplome.RECU_BO_PRESIDENCE);
            diplome.setDateReceptionPresidence(LocalDateTime.now());
            diplomeRepository.save(diplome);
            enregistrerHistorique(diplome, StatutDiplome.RECU_BO_PRESIDENCE,
                    "Arrivée enregistrée à la présidence - N°: " + numeroArrivee);
        } catch (Exception e) {
            throw new RuntimeException("Erreur critique dans recevoirArriveePresidence: " + e.getMessage());
        }
    }

    /**
     * 4. Action : Décision du Service Présidence (Valider ou Rejeter)
     */
    public void deciderDiplome(Long id, String action, String motif) {
        Diplome diplome = decollerDiplome(id);

        if ("VALIDER".equals(action)) {
            diplome.setStatut(StatutDiplome.VALIDE);
            diplome.setDateValidationResponsable(LocalDateTime.now());
            enregistrerHistorique(diplome, StatutDiplome.VALIDE, "Diplôme validé par le Service Présidence");
            notificationService.notifierValidationAuVP(diplome);
        } else if ("REJETER".equals(action)) {
            diplome.setStatut(StatutDiplome.INCOMPLET);
            diplome.setMotifRejet(motif);
            enregistrerHistorique(diplome, StatutDiplome.INCOMPLET, motif);
            notificationService.notifierRejetEtablissement(diplome, motif, "Service Présidence");
        }
        diplomeRepository.save(diplome);
    }

    /**
     * 5. Action : Signature par le Vice-Président
     */
    public void signerParVP(Long id) {
        Diplome diplome = decollerDiplome(id);
        if (diplome.getStatut() != StatutDiplome.VALIDE) {
            throw new RuntimeException("Ce diplôme n'est pas en attente de signature VP (statut actuel: " + diplome.getStatut() + ")");
        }
        diplome.setStatut(StatutDiplome.SIGNE_VP);
        diplome.setDateSignatureVicePresident(LocalDateTime.now());
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.SIGNE_VP, "Signé par le Vice-Président");
        notificationService.notifierSignatureAuBOPresidence(diplome);
    }

    /**
     * 6. Action : Archivage depuis le BO Présidence (avec étape intermédiaire)
     */
    public void archiverDiplomeAvecRetour(Long id, String numeroRetour) {
        Diplome diplome = decollerDiplome(id);
        diplome.setNumeroEnvoiRetourEtablissement(numeroRetour);
        diplome.setStatut(StatutDiplome.SIGNE_PRESIDENT);
        diplome.setDateSignaturePresident(LocalDateTime.now());
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.SIGNE_PRESIDENT,
                "Signé par le Président - Envoi retour N°: " + numeroRetour);
        diplome.setStatut(StatutDiplome.ARCHIVE);
        diplome.setDateArchivage(LocalDateTime.now());
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.ARCHIVE, "Diplôme archivé définitivement");
        notificationService.notifierDiplomeArchive(diplome, numeroRetour);
    }

    /**
     * 7. Action : Gestion manuelle des rejets par acteur
     */
    private void gererRejet(Long id, String motif, String acteur) {
        Diplome diplome = decollerDiplome(id);
        diplome.setStatut(StatutDiplome.INCOMPLET);
        diplome.setMotifRejet(motif);
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.INCOMPLET, motif);
        notificationService.notifierRejetEtablissement(diplome, motif, acteur);
    }

    public void rejeterDiplome(Long id, String motif) {
        gererRejet(id, motif, "Service Présidence");
    }

    public void rejeterParVP(Long id, String motif) {
        gererRejet(id, motif, "Vice-Président");
    }

    public void rejeterParPresident(Long id, String motif) {
        gererRejet(id, motif, "Président");
    }

    /**
     * 8. Action : Archivage final d'un diplôme individuel
     */
    public void archiverDiplome(Long id) {
        Diplome diplome = decollerDiplome(id);
        diplome.setStatut(StatutDiplome.ARCHIVE);
        diplome.setDateArchivage(LocalDateTime.now());
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.ARCHIVE, "Diplôme archivé");
        notificationService.notifierDiplomesPretsEtablissement(diplome);
    }

    public void archiverEtRetourner(Long id) {
        Diplome diplome = decollerDiplome(id);
        diplome.setStatut(StatutDiplome.ARCHIVE);
        diplome.setDateArchivage(LocalDateTime.now());
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.ARCHIVE, "Diplôme archivé et retourné");
        notificationService.notifierDiplomesPretsEtablissement(diplome);
    }

    public void recevoirDiplome(Long id) {
        Diplome diplome = decollerDiplome(id);
        diplome.setStatut(StatutDiplome.RECU_BO_PRESIDENCE);
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.RECU_BO_PRESIDENCE, "Reçu au BO Présidence");
    }

    public void validerDiplome(Long id) {
        deciderDiplome(id, "VALIDER", null);
    }

    public void signerParPresident(Long id) {
        Diplome diplome = decollerDiplome(id);
        diplome.setStatut(StatutDiplome.SIGNE_PRESIDENT);
        diplome.setDateSignaturePresident(LocalDateTime.now());
        diplomeRepository.save(diplome);
        enregistrerHistorique(diplome, StatutDiplome.SIGNE_PRESIDENT, "Signé par le Président");
        notificationService.notifierSignatureFinaleEtablissement(diplome);
    }

    public Diplome save(Diplome diplome) {
        return diplomeRepository.save(diplome);
    }

    public void modifierStatut(Long id, String statut) {
        Diplome diplome = decollerDiplome(id);
        StatutDiplome nouveauStatut;
        try {
            nouveauStatut = StatutDiplome.valueOf(statut);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Statut invalide: " + statut);
        }
        diplome.setStatut(nouveauStatut);
        diplomeRepository.save(diplome);
    }

    public List<Diplome> findRecentUpdates() {
        return null;
    }

    public List<Diplome> rechercherDiplomes(String etablissement, String typeDiplome) {
        return diplomeRepository.findAll().stream()
                .filter(d -> (etablissement == null || etablissement.isEmpty() ||
                        getEtablissementNom(d).equals(etablissement)))
                .filter(d -> (typeDiplome == null || typeDiplome.isEmpty() ||
                        d.getTypeDiplome().equals(typeDiplome)))
                .collect(Collectors.toList());
    }

    private String getEtablissementNom(Diplome d) {
        return (d.getEtablissement() != null) ? d.getEtablissement().getNom() : "";
    }


}