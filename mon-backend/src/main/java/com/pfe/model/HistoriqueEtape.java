package com.pfe.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "historique_etape")
public class HistoriqueEtape {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "diplome_id")

    private Diplome diplome;
    @Enumerated(EnumType.STRING)
    private StatutDiplome statut;

    private String commentaire;

    @Column(name = "date_changement")
    private LocalDateTime dateHeure;  // ← Utiliser dateHeure au lieu de dateChangement

    // Constructeurs
    public HistoriqueEtape() {}

    // Getters et Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Diplome getDiplome() {
        return diplome;
    }

    public void setDiplome(Diplome diplome) {
        this.diplome = diplome;
    }

    public StatutDiplome getStatut() {
        return statut;
    }

    public void setStatut(StatutDiplome statut) {
        this.statut = statut;
    }

    public String getCommentaire() {
        return commentaire;
    }

    public void setCommentaire(String commentaire) {
        this.commentaire = commentaire;
    }

    public LocalDateTime getDateHeure() {
        return dateHeure;
    }

    public void setDateHeure(LocalDateTime dateHeure) {
        this.dateHeure = dateHeure;
    }
}