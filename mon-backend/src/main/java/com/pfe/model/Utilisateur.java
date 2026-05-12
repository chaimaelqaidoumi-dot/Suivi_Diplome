package com.pfe.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String motDePasse;

    @Enumerated(EnumType.STRING)
    private RoleType role; // Utilisation d'une Enum pour plus de sécurité

    @ManyToOne
    @JoinColumn(name = "id_etablissement")
    private Etablissement etablissement;

    // L'énumération pour gérer tes différents acteurs
    public enum RoleType {
        BO_ETABLISSEMENT,      // Bureau d'ordre Établissement
        RESPONSABLE_PRESIDENCE, // Responsables FST, EST, etc.
        VICE_PRESIDENT,         // Signature et stats
        BO_PRESIDENCE           // Archivage et envoi final
    }
}