package com.pfe.dto;

import java.time.LocalDateTime;

/**
 * DTO pour le transfert des données de notification entre le backend et le frontend
 */
public class NotificationDTO {

    private Long id;
    private String destinataireRole; // "BO_ETABLISSEMENT", "SERVICE_PRESIDENCE", "VP", "BO_PRESIDENCE"
    private String type; // "REJET", "VALIDATION", "NOUVEAU_DEPOT", "SIGNATURE"
    private String message;
    private String motif; // pour les rejets uniquement
    private Long diplomeId;
    private String diplomeNom; // optionnel : nom du diplôme concerné
    private boolean lu;
    private LocalDateTime dateCreation;

    // Constructeur par défaut
    public NotificationDTO() {
    }

    // Constructeur avec tous les champs
    public NotificationDTO(Long id, String destinataireRole, String type, String message,
                           String motif, Long diplomeId, String diplomeNom, boolean lu,
                           LocalDateTime dateCreation) {
        this.id = id;
        this.destinataireRole = destinataireRole;
        this.type = type;
        this.message = message;
        this.motif = motif;
        this.diplomeId = diplomeId;
        this.diplomeNom = diplomeNom;
        this.lu = lu;
        this.dateCreation = dateCreation;
    }

    // Getters et Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDestinataireRole() {
        return destinataireRole;
    }

    public void setDestinataireRole(String destinataireRole) {
        this.destinataireRole = destinataireRole;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getMotif() {
        return motif;
    }

    public void setMotif(String motif) {
        this.motif = motif;
    }

    public Long getDiplomeId() {
        return diplomeId;
    }

    public void setDiplomeId(Long diplomeId) {
        this.diplomeId = diplomeId;
    }

    public String getDiplomeNom() {
        return diplomeNom;
    }

    public void setDiplomeNom(String diplomeNom) {
        this.diplomeNom = diplomeNom;
    }

    public boolean isLu() {
        return lu;
    }

    public void setLu(boolean lu) {
        this.lu = lu;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(LocalDateTime dateCreation) {
        this.dateCreation = dateCreation;
    }

    // Méthode toString pour le débogage
    @Override
    public String toString() {
        return "NotificationDTO{" +
                "id=" + id +
                ", destinataireRole='" + destinataireRole + '\'' +
                ", type='" + type + '\'' +
                ", message='" + message + '\'' +
                ", motif='" + motif + '\'' +
                ", diplomeId=" + diplomeId +
                ", diplomeNom='" + diplomeNom + '\'' +
                ", lu=" + lu +
                ", dateCreation=" + dateCreation +
                '}';
    }

    // Builder pattern pour une construction plus fluide
    public static NotificationDTOBuilder builder() {
        return new NotificationDTOBuilder();
    }

    public static class NotificationDTOBuilder {
        private Long id;
        private String destinataireRole;
        private String type;
        private String message;
        private String motif;
        private Long diplomeId;
        private String diplomeNom;
        private boolean lu;
        private LocalDateTime dateCreation;

        public NotificationDTOBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public NotificationDTOBuilder destinataireRole(String destinataireRole) {
            this.destinataireRole = destinataireRole;
            return this;
        }

        public NotificationDTOBuilder type(String type) {
            this.type = type;
            return this;
        }

        public NotificationDTOBuilder message(String message) {
            this.message = message;
            return this;
        }

        public NotificationDTOBuilder motif(String motif) {
            this.motif = motif;
            return this;
        }

        public NotificationDTOBuilder diplomeId(Long diplomeId) {
            this.diplomeId = diplomeId;
            return this;
        }

        public NotificationDTOBuilder diplomeNom(String diplomeNom) {
            this.diplomeNom = diplomeNom;
            return this;
        }

        public NotificationDTOBuilder lu(boolean lu) {
            this.lu = lu;
            return this;
        }

        public NotificationDTOBuilder dateCreation(LocalDateTime dateCreation) {
            this.dateCreation = dateCreation;
            return this;
        }

        public NotificationDTO build() {
            return new NotificationDTO(id, destinataireRole, type, message,
                    motif, diplomeId, diplomeNom, lu, dateCreation);
        }
    }
}