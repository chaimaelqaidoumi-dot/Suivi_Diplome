package com.pfe.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "diplome")
public class Diplome {

    @Id
    @JsonIgnore
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "type_formation")
    private String typeFormation;

    @Column(name = "annee_universitaire")
    private String anneeUniversitaire;

    @Column(name = "numero_envoi_etablissement")
    private String numeroEnvoiEtablissement;

    @Column(name = "numero_envoi_arrivee_presidence")
    private String numeroEnvoiArriveePresidence;

    @Column(name = "numero_envoi_retour_etablissement")
    private String numeroEnvoiRetourEtablissement;

    @Column(name = "motif_incomplet", length = 500)
    private String motifIncomplet;

    private String numeroDossier;
    private String numeroEnvoi;
    private String cin;
    private String cne;
    private String nomLaureat;
    private String prenomLaureat;
    private String typeDiplome;
    private String fichierPath;
    private String motifRejet;

    // Dans Diplome.java

// Ajoute les getters et setters correspondants si tu n'utilises pas @Data

    @Enumerated(EnumType.STRING)
    private StatutDiplome statut;

    private LocalDateTime dateDepotEtablissement;
    private LocalDateTime dateValidationResponsable;
    private LocalDateTime dateSignatureVicePresident;
    private LocalDateTime dateSignaturePresident;
    private LocalDateTime dateReceptionPresidence;
    private LocalDateTime dateArchivage;

    @ManyToOne
    @JoinColumn(name = "etablissement_id")

    private Etablissement etablissement;

    // Constructeurs
    public Diplome() {}

    // Getters et Setters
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

    // 🔥 ALIAS pour assurer la compatibilité avec la ligne 43 de ton DiplomeController
    public void setNomCompletLaurat(String nomComplet) {
        this.nomLaureat = nomComplet;
    }

    public String getPrenomLaureat() {
        return prenomLaureat;
    }

    public void setPrenomLaureat(String prenomLaureat) {
        this.prenomLaureat = prenomLaureat;
    }

    public String getTypeDiplome() {
        return typeDiplome;
    }

    public void setTypeDiplome(String typeDiplome) {
        this.typeDiplome = typeDiplome;
    }

    public String getFichierPath() {
        return fichierPath;
    }

    public void setFichierPath(String fichierPath) {
        this.fichierPath = fichierPath;
    }

    public String getMotifRejet() {
        return motifRejet;
    }

    public void setMotifRejet(String motifRejet) {
        this.motifRejet = motifRejet;
    }

    public StatutDiplome getStatut() {
        return statut;
    }

    public void setStatut(StatutDiplome statut) {
        this.statut = statut;
    }

    public LocalDateTime getDateDepotEtablissement() {
        return dateDepotEtablissement;
    }

    public void setDateDepotEtablissement(LocalDateTime dateDepotEtablissement) {
        this.dateDepotEtablissement = dateDepotEtablissement;
    }

    public LocalDateTime getDateValidationResponsable() {
        return dateValidationResponsable;
    }

    public void setDateValidationResponsable(LocalDateTime dateValidationResponsable) {
        this.dateValidationResponsable = dateValidationResponsable;
    }

    public LocalDateTime getDateSignatureVicePresident() {
        return dateSignatureVicePresident;
    }

    public void setDateSignatureVicePresident(LocalDateTime dateSignatureVicePresident) {
        this.dateSignatureVicePresident = dateSignatureVicePresident;
    }

    public LocalDateTime getDateSignaturePresident() {
        return dateSignaturePresident;
    }

    public void setDateSignaturePresident(LocalDateTime dateSignaturePresident) {
        this.dateSignaturePresident = dateSignaturePresident;
    }

    public LocalDateTime getDateReceptionPresidence() {
        return dateReceptionPresidence;
    }

    public void setDateReceptionPresidence(LocalDateTime dateReceptionPresidence) {
        this.dateReceptionPresidence = dateReceptionPresidence;
    }

    public LocalDateTime getDateArchivage() {
        return dateArchivage;
    }

    public void setDateArchivage(LocalDateTime dateArchivage) {
        this.dateArchivage = dateArchivage;
    }

    public Etablissement getEtablissement() {
        return etablissement;
    }

    public void setEtablissement(Etablissement etablissement) {
        this.etablissement = etablissement;
    }

    public String getNomEtablissement() {
        return etablissement != null ? etablissement.getNom() : "Non défini";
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

    // Ajoutez ces getters et setters dans votre classe Diplome.java

    public String getTypeFormation() {
        return typeFormation;
    }

    public void setTypeFormation(String typeFormation) {
        this.typeFormation = typeFormation;
    }

    public String getAnneeUniversitaire() {
        return anneeUniversitaire;
    }

    public void setAnneeUniversitaire(String anneeUniversitaire) {
        this.anneeUniversitaire = anneeUniversitaire;
    }
}