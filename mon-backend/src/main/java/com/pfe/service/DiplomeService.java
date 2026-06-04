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

@Service
public class DiplomeService {

    @Autowired
    private DiplomeRepository diplomeRepository;

    @Autowired
    private HistoriqueEtapeRepository historiqueRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Récupérer l'historique d'un diplôme
     */
    public List<HistoriqueEtape> getHistorique(Long diplomeId) {
        Diplome diplome = diplomeRepository.findById(diplomeId).orElse(null);
        if (diplome != null) {
            return historiqueRepository.findByDiplomeOrderByDateHeureAsc(diplome);
        }
        return List.of();
    }

    /**
     * Récupérer les diplômes prêts pour le bordereau (signés VP)
     */
    public List<Diplome> getDiplomesPretsPourBordereau() {
        return diplomeRepository.findByStatut(StatutDiplome.SIGNE_VP);
    }

    /**
     * Récupérer les diplômes à corriger par établissement
     */
    public List<Diplome> getDiplomesACorriger(Long etabId) {
        return diplomeRepository.findByEtablissementIdAndStatut(etabId, StatutDiplome.INCOMPLET);
    }

    /**
     * Récupérer tous les diplômes
     */
    public List<Diplome> getAllDiplomes() {
        return diplomeRepository.findAll();
    }

    /**
     * Récupérer les diplômes par statut
     */
    public List<Diplome> getDiplomesParStatut(String statutStr) {
        try {
            StatutDiplome statut = StatutDiplome.valueOf(statutStr);
            return diplomeRepository.findByStatut(statut);
        } catch (IllegalArgumentException e) {
            return List.of();
        }
    }

    /**
     * Modifier le statut d'un diplôme
     */
    @Transactional
    public void modifierStatut(Long id, String nouveauStatutStr) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable avec l'id : " + id));

        try {
            StatutDiplome nouveauStatut = StatutDiplome.valueOf(nouveauStatutStr);
            StatutDiplome ancienStatut = diplome.getStatut();
            diplome.setStatut(nouveauStatut);

            // Mettre à jour les dates correspondantes
            switch (nouveauStatut) {
                case RECU_PRESIDENCE:
                    diplome.setDateReceptionPresidence(LocalDateTime.now());
                    // Notification: Diplôme reçu à la présidence
                    if (notificationService != null) {
                        notificationService.notifierValidationAuVP(diplome);
                    }
                    break;
                case VALIDE:
                    diplome.setDateValidationResponsable(LocalDateTime.now());
                    break;
                case SIGNE_VP:
                    diplome.setDateSignatureVicePresident(LocalDateTime.now());
                    // Notification: Signature VP → BO Présidence
                    if (notificationService != null) {
                        notificationService.notifierSignatureAuBOPresidence(diplome);
                        notificationService.notifierValidationEtablissement(diplome);
                    }
                    break;
                case SIGNE_PRESIDENT:
                    diplome.setDateSignaturePresident(LocalDateTime.now());
                    // Notification: Signature Président → BO Établissement
                    if (notificationService != null) {
                        notificationService.notifierSignatureFinaleEtablissement(diplome);
                    }
                    break;
                case ARCHIVE:
                    diplome.setDateArchivage(LocalDateTime.now());
                    break;
                case INCOMPLET:
                    // Notification de rejet déjà gérée dans rejeterDiplome
                    break;
                default:
                    break;
            }

            diplomeRepository.save(diplome);

            // Ajouter à l'historique
            HistoriqueEtape historique = new HistoriqueEtape();
            historique.setDiplome(diplome);
            historique.setStatut(nouveauStatut);
            historique.setDateHeure(LocalDateTime.now());
            historiqueRepository.save(historique);

        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Statut invalide: " + nouveauStatutStr);
        }
    }

    /**
     * Archiver et retourner à l'établissement
     */
    @Transactional
    public void archiverEtRetourner(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.ARCHIVE);
        diplome.setDateArchivage(LocalDateTime.now());

        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.ARCHIVE);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);
    }

    /**
     * Valider un diplôme (par le responsable)
     */
    @Transactional
    public void validerDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.VALIDE);
        diplome.setDateValidationResponsable(LocalDateTime.now());

        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.VALIDE);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Notification: Validation → VP
        if (notificationService != null) {
            notificationService.notifierValidationAuVP(diplome);
        }
    }

    /**
     * Rejeter un diplôme (incomplet)
     */
    @Transactional
    public void rejeterDiplome(Long id, String motif) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.INCOMPLET);
        diplome.setMotifRejet(motif);
        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.INCOMPLET);
        historique.setCommentaire(motif);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Envoyer notification au BO de l'établissement
        if (notificationService != null) {
            notificationService.notifierRejetEtablissement(diplome, motif, "Service Présidence");
        }
    }

    /**
     * Signer un diplôme (par VP)
     */
    @Transactional
    public void signerParVP(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.SIGNE_VP);
        diplome.setDateSignatureVicePresident(LocalDateTime.now());

        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.SIGNE_VP);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Notifications
        if (notificationService != null) {
            notificationService.notifierSignatureAuBOPresidence(diplome);
            notificationService.notifierValidationEtablissement(diplome);
        }
    }

    /**
     * Signer un diplôme (par Président)
     */
    @Transactional
    public void signerParPresident(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.SIGNE_PRESIDENT);
        diplome.setDateSignaturePresident(LocalDateTime.now());

        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.SIGNE_PRESIDENT);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Notification: Signature Président → BO Établissement
        if (notificationService != null) {
            notificationService.notifierSignatureFinaleEtablissement(diplome);
        }
    }

    /**
     * Archiver un diplôme
     */
    @Transactional
    public void archiverDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.ARCHIVE);
        diplome.setDateArchivage(LocalDateTime.now());

        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.ARCHIVE);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);
    }

    /**
     * Recevoir un diplôme à la présidence
     */
    @Transactional
    public void recevoirDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.RECU_PRESIDENCE);
        diplome.setDateReceptionPresidence(LocalDateTime.now());

        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.RECU_PRESIDENCE);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Notification: Diplôme reçu à la présidence → VP
        if (notificationService != null) {
            notificationService.notifierValidationAuVP(diplome);
        }
    }

    /**
     * Récupérer un diplôme spécifique par son ID
     */
    public Diplome getDiplomeById(Long id) {
        return diplomeRepository.findById(id).orElse(null);
    }

    /**
     * Rejeter un diplôme par le VP avec motif
     */
    @Transactional
    public void rejeterParVP(Long id, String motif) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.INCOMPLET);
        diplome.setMotifRejet(motif);
        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.INCOMPLET);
        historique.setCommentaire(motif);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Notification: Rejet par VP → BO Établissement
        if (notificationService != null) {
            notificationService.notifierRejetEtablissement(diplome, motif, "Vice-Président");
        }
    }

    /**
     * Rejeter un diplôme par le Président avec motif
     */
    @Transactional
    public void rejeterParPresident(Long id, String motif) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.INCOMPLET);
        diplome.setMotifRejet(motif);
        diplomeRepository.save(diplome);

        // Ajouter à l'historique
        HistoriqueEtape historique = new HistoriqueEtape();
        historique.setDiplome(diplome);
        historique.setStatut(StatutDiplome.INCOMPLET);
        historique.setCommentaire(motif);
        historique.setDateHeure(LocalDateTime.now());
        historiqueRepository.save(historique);

        // Notification: Rejet par Président → BO Établissement
        if (notificationService != null) {
            notificationService.notifierRejetParPresidence(diplome, motif);
        }
    }

    /**
     * Transmettre un lot de diplômes à la présidence
     */
    @Transactional
    public void transmettreLotPresidence(List<Long> diplomeIds, String numeroLot) {
        List<Diplome> diplomes = diplomeRepository.findAllById(diplomeIds);

        for (Diplome diplome : diplomes) {
            diplome.setStatut(StatutDiplome.EN_ATTENTE_SIGNATURE);
            diplomeRepository.save(diplome);

            // Ajouter à l'historique
            HistoriqueEtape historique = new HistoriqueEtape();
            historique.setDiplome(diplome);
            historique.setStatut(StatutDiplome.EN_ATTENTE_SIGNATURE);
            historique.setCommentaire("Transmis à la présidence - Lot: " + numeroLot);
            historique.setDateHeure(LocalDateTime.now());
            historiqueRepository.save(historique);
        }

        // Notification: Dépôt des diplômes → BO Présidence
        if (notificationService != null) {
            notificationService.notifierDepotDiplomesBOPresidence(diplomes, numeroLot);
        }
    }
}