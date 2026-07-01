package com.pfe.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String message;
    private String type;
    private String motif;

    private LocalDateTime dateCreation;

    private boolean lu = false;

    private String destinataireRole;

    @ManyToOne
    @JoinColumn(name = "etablissement_id")

    private Etablissement etablissement;

    @ManyToOne
    @JoinColumn(name = "diplome_id")

    private Diplome diplome;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
    }
}