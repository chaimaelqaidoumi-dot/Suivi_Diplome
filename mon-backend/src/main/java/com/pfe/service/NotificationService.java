package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.Etablissement;
import com.pfe.model.Notification;
import com.pfe.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    // ==================== MÉTHODES EXISTANTES ====================

    @Transactional
    public Notification createNotification(Etablissement etablissement, Diplome diplome, String message, String type) {
        Notification notification = new Notification();
        notification.setEtablissement(etablissement);
        notification.setDiplome(diplome);
        notification.setMessage(message);
        notification.setType(type);
        notification.setLu(false);
        notification.setDateCreation(LocalDateTime.now());
        return notificationRepository.save(notification);
    }

    @Transactional
    public void notifierDiplomeIncomplet(Diplome diplome, String motif) {
        String message = String.format("⚠️ Diplôme %s marqué incomplet - Motif: %s",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(),
                motif);
        createNotification(diplome.getEtablissement(), diplome, message, "warning");
    }

    @Transactional
    public void notifierDiplomeArchive(Diplome diplome, String numEnvoi) {
        String message = String.format("✅ Diplôme %s a été archivé avec succès (N°: %s)",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(),
                numEnvoi);
        createNotification(diplome.getEtablissement(), diplome, message, "success");
    }

    @Transactional
    public void notifierLotValide(Diplome diplome) {
        String message = String.format("✅ Lot N° %s a été validé et transmis au Vice-Président.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId());
        createNotification(diplome.getEtablissement(), diplome, message, "success");
    }

    @Transactional
    public void notifierLotIncomplet(Diplome diplome, String motif) {
        String message = String.format("⚠️ Lot N° %s est incomplet. Motif: %s. Veuillez corriger et renvoyer.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(),
                motif);
        createNotification(diplome.getEtablissement(), diplome, message, "warning");
    }

    @Transactional
    public void notifierLotArchive(Diplome diplome, String numEnvoiPresidence) {
        String message = String.format("📦 Lot N° %s a été archivé. Numéro d'envoi présidence: %s.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(),
                numEnvoiPresidence);
        createNotification(diplome.getEtablissement(), diplome, message, "info");
    }

    // ==================== MÉTHODES POUR ÉTABLISSEMENT ====================

    public List<Notification> getNotificationsByEtablissement(Long etablissementId) {
        return notificationRepository.findByEtablissementIdOrderByDateCreationDesc(etablissementId);
    }

    public List<Notification> getNotificationsNonLues(Long etablissementId) {
        return notificationRepository.findByEtablissementIdAndLuFalse(etablissementId);
    }

    public long countNotificationsNonLues(Long etablissementId) {
        return notificationRepository.countByEtablissementIdAndLuFalse(etablissementId);
    }

    @Transactional
    public void marquerCommeLue(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification non trouvée"));
        notification.setLu(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void marquerToutCommeLu(Long etablissementId) {
        List<Notification> notifications = notificationRepository.findByEtablissementIdAndLuFalse(etablissementId);
        notifications.forEach(n -> n.setLu(true));
        notificationRepository.saveAll(notifications);
    }

    @Transactional
    public void supprimerNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }

    // ==================== NOUVELLES NOTIFICATIONS POUR RÔLES ====================

    @Transactional
    public void notifierNouveauDepotServicePresidence(Diplome diplome) {
        String message = String.format("📄 NOUVEAU DÉPÔT: Le diplôme %s a été déposé par l'établissement %s.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(),
                diplome.getEtablissement().getNom());

        Notification notification = new Notification();
        notification.setDestinataireRole("SERVICE_PRESIDENCE");
        notification.setDiplome(diplome);
        notification.setMessage(message);
        notification.setType("NOUVEAU_DEPOT");
        notification.setLu(false);
        notification.setDateCreation(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifierValidationAuVP(Diplome diplome) {
        String message = String.format("✅ VALIDATION: Le diplôme %s a été validé par le Service Présidence.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId());

        Notification notification = new Notification();
        notification.setDestinataireRole("VP");
        notification.setDiplome(diplome);
        notification.setMessage(message);
        notification.setType("VALIDATION");
        notification.setLu(false);
        notification.setDateCreation(LocalDateTime.now());
        notificationRepository.save(notification);

        notifierValidationEtablissement(diplome);
    }

    @Transactional
    public void notifierValidationEtablissement(Diplome diplome) {
        String message = String.format("✅ DIPLÔME VALIDÉ: Votre diplôme %s a été validé par la Présidence.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId());
        createNotification(diplome.getEtablissement(), diplome, message, "success");
    }

    @Transactional
    public void notifierSignatureAuBOPresidence(Diplome diplome) {
        String message = String.format("✍️ SIGNATURE VP: Le Vice-Président a signé le diplôme %s.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId());

        Notification notification = new Notification();
        notification.setDestinataireRole("BO_PRESIDENCE");
        notification.setDiplome(diplome);
        notification.setMessage(message);
        notification.setType("SIGNATURE");
        notification.setLu(false);
        notification.setDateCreation(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifierSignatureFinaleEtablissement(Diplome diplome) {
        String message = String.format("🎓 DIPLÔME SIGNÉ: Votre diplôme %s a été signé par la Présidence.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId());
        createNotification(diplome.getEtablissement(), diplome, message, "success");
    }

    @Transactional
    public void notifierRejetEtablissement(Diplome diplome, String motif, String rejetePar) {
        String message = String.format("❌ DIPLÔME REJETÉ: Votre diplôme %s a été rejeté par %s. Motif: %s.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(),
                rejetePar, motif);
        createNotification(diplome.getEtablissement(), diplome, message, "danger");
    }

    @Transactional
    public void notifierRejetParPresidence(Diplome diplome, String motif) {
        String message = String.format("❌ REJET PRÉSIDENCE: Votre diplôme %s a été rejeté. Motif: %s.",
                diplome.getNumeroEnvoi() != null ? diplome.getNumeroEnvoi() : "N°" + diplome.getId(), motif);
        createNotification(diplome.getEtablissement(), diplome, message, "danger");
    }

    @Transactional
    public void notifierDepotDiplomesBOPresidence(List<Diplome> diplomes, String numeroLot) {
        String message = String.format("📦 DÉPÔT DE DIPLÔMES: Lot de %d diplôme(s) (N°: %s) prêt pour traitement.",
                diplomes.size(), numeroLot);

        Notification notification = new Notification();
        notification.setDestinataireRole("BO_PRESIDENCE");
        notification.setMessage(message);
        notification.setType("DEPOT_DIPLOMES");
        notification.setLu(false);
        notification.setDateCreation(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    // ==================== MÉTHODES POUR RÔLES ====================

    public List<Notification> getNotificationsByRole(String role) {
        return notificationRepository.findByDestinataireRoleOrderByDateCreationDesc(role);
    }

    public List<Notification> getNonLuesByRole(String role) {
        return notificationRepository.findByDestinataireRoleAndLuFalse(role);
    }

    public long countNonLuesByRole(String role) {
        return notificationRepository.countByDestinataireRoleAndLuFalse(role);
    }

    @Transactional
    public void marquerToutLuParRole(String role) {
        List<Notification> notifications = notificationRepository.findByDestinataireRoleAndLuFalse(role);
        notifications.forEach(n -> n.setLu(true));
        notificationRepository.saveAll(notifications);
    }

    @Transactional
    public void notifierDepotAuServicePresidence(List<Diplome> diplomes, String numeroLot) {
        String message = String.format("📥 TRANSFERT SERVICE: Un lot de %d diplôme(s) (N°: %s) a été transmis pour vérification.",
                diplomes.size(), numeroLot);

        Notification notification = new Notification();
        notification.setDestinataireRole("SERVICE_PRESIDENCE");
        notification.setMessage(message);
        notification.setType("TRANSFERT_LOT");
        notification.setLu(false);
        notification.setDateCreation(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifierDiplomesPretsEtablissement(Diplome diplome) {
        String message = String.format("📦 RETRAIT DISPONIBLE: Le diplôme de %s %s est prêt à être récupéré.",
                diplome.getNomLaureat(), diplome.getPrenomLaureat());
        createNotification(diplome.getEtablissement(), diplome, message, "success");
    }

    @Transactional
    public void notifierArchivageEtablissement(Diplome diplome) {
        String message = String.format(
                "📦 Diplôme archivé - Établissement: %s - Lauréat: %s %s - N° Retour: %s",
                diplome.getEtablissement() != null ? diplome.getEtablissement().getNom() : "Inconnu",
                diplome.getPrenomLaureat(),
                diplome.getNomLaureat(),
                diplome.getNumeroEnvoiRetourEtablissement()
        );
    }
}