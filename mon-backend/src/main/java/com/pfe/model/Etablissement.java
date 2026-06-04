package com.pfe.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;


@Entity
@Table(name = "etablissement")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class Etablissement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nom; // Exemple: "FST", "EST", "ENSA"

    private String adresse;

    // Relation inverse : un établissement a plusieurs utilisateurs (BO, Responsables)
    @JsonIgnore
    @OneToMany(mappedBy = "etablissement")
    private List<Utilisateur> utilisateurs;

    // Relation inverse : un établissement a plusieurs diplômes
    @OneToMany(mappedBy = "etablissement")
    private List<Diplome> diplomes;
}