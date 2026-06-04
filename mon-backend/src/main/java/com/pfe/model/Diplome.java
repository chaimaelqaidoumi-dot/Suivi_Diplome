package com.pfe.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "diplome")
public class Diplome {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String numeroDossier;
    private String numeroEnvoi;
    private String cin;
    private String cne;
    private String nomLaureat;      // ← Vérifier ce nom
    private String prenomLaureat;   // ← Vérifier ce nom
    private String typeDiplome;
    private String fichierPath;
    private String motifRejet;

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

    // ← AJOUTER CES MÉTHODES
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
        return etablissement != null ? etablissement.getNom() : "Non defini";
    }
}