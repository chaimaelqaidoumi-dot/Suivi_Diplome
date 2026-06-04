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
    private String prenom;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "mot_de_passe", nullable = false)
    private String motDePasse;

    @Enumerated(EnumType.STRING)
    private RoleType role;  // Utilise l'enum externe

    @ManyToOne
    @JoinColumn(name = "id_etablissement")
    private Etablissement etablissement;

    public String getMot_de_passe() {
        return this.motDePasse;
    }

    // ⚠️ Supprimez l'enum interne qui est ici !
    // Ne gardez que l'import de l'enum externe
}