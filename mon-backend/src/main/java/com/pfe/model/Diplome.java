package com.pfe.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
public class Diplome {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // --- INFORMATIONS DE BASE ---
    private String intitule;
    private String nomEtudiant;
    private String filiere;
    private String numeroEnvoi; // Ajouté pour le Bureau d'Ordre

    // --- GESTION DU WORKFLOW ---
    @Enumerated(EnumType.STRING)
    private StatutDiplome statut = StatutDiplome.BROUILLON;

    private String motifErreur; // Pour le motif si "Incomplet"
    private String fichierPath; // Chemin du diplôme scanné

    @ManyToOne
    @JoinColumn(name = "id_etablissement")
    private Etablissement etablissement;

    // --- TRAÇABILITÉ ET HISTORIQUE ---
    private LocalDateTime dateDepot;           // Bureau d'ordre
    private LocalDateTime dateValidationPres;   // Responsable présidence
    private LocalDateTime dateSignatureVP;      // Vice-Président
    private LocalDateTime dateArchivage;       // Bureau d'ordre Présidence

    private LocalDate dateSignatureDoyen;      // Signature manuelle initiale

    // --- LOGIQUE AUTOMATIQUE ---
    @PrePersist
    protected void onCreate() {
        // Cette date est enregistrée dès que le diplôme est créé dans le système
        this.dateDepot = LocalDateTime.now();
    }
}