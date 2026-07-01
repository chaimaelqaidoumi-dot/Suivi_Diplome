package com.pfe.dto;

import com.pfe.model.Diplome;
import java.time.LocalDateTime;

public class DiplomeDTO {

    private String numeroEnvoiEtablissement;
    private String numeroEnvoiArriveePresidence;
    private String numeroEnvoiRetourEtablissement;
    private String motifIncomplet;

    private Long id;
    private String numeroDossier;
    private String numeroEnvoi;
    private String cin;
    private String cne;
    private String nomLaureat;
    private String prenomLaureat;
    private String typeDiplome;
    private String nomEtablissement;
    private Long etablissementId;
    private String statut;
    private String motifRejet;
    private LocalDateTime dateDepot;
    private LocalDateTime dateValidation;
    private LocalDateTime dateSignatureVP;
    private LocalDateTime dateSignaturePresident;
    private String fichierPath;

    // Constructeurs
    public DiplomeDTO() {}

    // Conversion depuis l'entité
    public static DiplomeDTO fromEntity(Diplome diplome) {
        DiplomeDTO dto = new DiplomeDTO();
        dto.setId(diplome.getId());
        dto.setNumeroDossier(diplome.getNumeroDossier());
        dto.setNumeroEnvoi(diplome.getNumeroEnvoi());
        dto.setCin(diplome.getCin());
        dto.setCne(diplome.getCne());
        dto.setNomLaureat(diplome.getNomLaureat());
        dto.setPrenomLaureat(diplome.getPrenomLaureat());
        dto.setTypeDiplome(diplome.getTypeDiplome());
        dto.setStatut(diplome.getStatut() != null ? diplome.getStatut().name() : null);
        dto.setMotifRejet(diplome.getMotifRejet());
        dto.setDateDepot(diplome.getDateDepotEtablissement());
        dto.setDateValidation(diplome.getDateValidationResponsable());
        dto.setDateSignatureVP(diplome.getDateSignatureVicePresident());
        dto.setDateSignaturePresident(diplome.getDateSignaturePresident());

        // ✅ AJOUTER LA RÉCUPÉRATION DU CHEMIN DU FICHIER
        dto.setFichierPath(diplome.getFichierPath());

        dto.setNumeroEnvoiEtablissement(diplome.getNumeroEnvoiEtablissement());
        dto.setNumeroEnvoiArriveePresidence(diplome.getNumeroEnvoiArriveePresidence());
        dto.setNumeroEnvoiRetourEtablissement(diplome.getNumeroEnvoiRetourEtablissement());
        dto.setMotifIncomplet(diplome.getMotifIncomplet());

        if (diplome.getEtablissement() != null) {
            dto.setNomEtablissement(diplome.getEtablissement().getNom());
            dto.setEtablissementId(diplome.getEtablissement().getId());
        }

        return dto;
    }

    // =========================================================
    // 🟢 GETTERS ET SETTERS
    // =========================================================

    // ✅ GETTER ET SETTER POUR fichierPath
    public String getFichierPath() {
        return fichierPath;
    }

    public void setFichierPath(String fichierPath) {
        this.fichierPath = fichierPath;
    }

    public String getNumeroEnvoiEtablissement() {
        return numeroEnvoiEtablissement;
    }

    public void setNumeroEnvoiEtablissement(String numeroEnvoiEtablissement) {
        this.numeroEnvoiEtablissement = numeroEnvoiEtablissement;
    }

    public String getNumeroEnvoiArriveePresidence() {
        return numeroEnvoiArriveePresidence;
    }

    public void setNumeroEnvoiArriveePresidence(String numeroEnvoiArriveePresidence) {
        this.numeroEnvoiArriveePresidence = numeroEnvoiArriveePresidence;
    }

    public String getNumeroEnvoiRetourEtablissement() {
        return numeroEnvoiRetourEtablissement;
    }

    public void setNumeroEnvoiRetourEtablissement(String numeroEnvoiRetourEtablissement) {
        this.numeroEnvoiRetourEtablissement = numeroEnvoiRetourEtablissement;
    }

    public String getMotifIncomplet() {
        return motifIncomplet;
    }

    public void setMotifIncomplet(String motifIncomplet) {
        this.motifIncomplet = motifIncomplet;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNumeroDossier() {
        return numeroDossier;
    }

    public void setNumeroDossier(String numeroDossier) {
        this.numeroDossier = numeroDossier;
    }

    public String getNumeroEnvoi() {
        return numeroEnvoi;
    }

    public void setNumeroEnvoi(String numeroEnvoi) {
        this.numeroEnvoi = numeroEnvoi;
    }

    public String getCin() {
        return cin;
    }

    public void setCin(String cin) {
        this.cin = cin;
    }

    public String getCne() {
        return cne;
    }

    public void setCne(String cne) {
        this.cne = cne;
    }

    public String getNomLaureat() {
        return nomLaureat;
    }

    public void setNomLaureat(String nomLaureat) {
        this.nomLaureat = nomLaureat;
    }

    public String getPrenomLaureat() {
        return prenomLaureat;
    }

    public void setPrenomLaureat(String prenomLaureat) {
        this.prenomLaureat = prenomLaureat;
    }

    public String getIdentifiant() {
        if (cin != null && !cin.isEmpty()) {
            return cin;
        } else if (cne != null && !cne.isEmpty()) {
            return cne;
        }
        return numeroDossier;
    }

    public String getTypeDiplome() {
        return typeDiplome;
    }

    public void setTypeDiplome(String typeDiplome) {
        this.typeDiplome = typeDiplome;
    }

    public String getNomEtablissement() {
        return nomEtablissement;
    }

    public void setNomEtablissement(String nomEtablissement) {
        this.nomEtablissement = nomEtablissement;
    }

    public Long getEtablissementId() {
        return etablissementId;
    }

    public void setEtablissementId(Long etablissementId) {
        this.etablissementId = etablissementId;
    }

    public String getStatut() {
        return statut;
    }

    public void setStatut(String statut) {
        this.statut = statut;
    }

    public String getMotifRejet() {
        return motifRejet;
    }

    public void setMotifRejet(String motifRejet) {
        this.motifRejet = motifRejet;
    }

    public LocalDateTime getDateDepot() {
        return dateDepot;
    }

    public void setDateDepot(LocalDateTime dateDepot) {
        this.dateDepot = dateDepot;
    }

    public LocalDateTime getDateValidation() {
        return dateValidation;
    }

    public void setDateValidation(LocalDateTime dateValidation) {
        this.dateValidation = dateValidation;
    }

    public LocalDateTime getDateSignatureVP() {
        return dateSignatureVP;
    }

    public void setDateSignatureVP(LocalDateTime dateSignatureVP) {
        this.dateSignatureVP = dateSignatureVP;
    }

    public LocalDateTime getDateSignaturePresident() {
        return dateSignaturePresident;
    }

    public void setDateSignaturePresident(LocalDateTime dateSignaturePresident) {
        this.dateSignaturePresident = dateSignaturePresident;
    }
}