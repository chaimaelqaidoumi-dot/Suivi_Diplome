package com.pfe.repository;

import com.pfe.model.Diplome;
import com.pfe.model.Etablissement;
import com.pfe.model.StatutDiplome;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiplomeRepository extends JpaRepository<Diplome, Long> {

    // Pour le Responsable de Présidence : Filtrer par établissement et statut
    List<Diplome> findByEtablissementAndStatut(Etablissement etablissement, StatutDiplome statut);

    // Pour le Bureau d'Ordre : Voir les diplômes d'un lot spécifique
    List<Diplome> findByNumeroEnvoi(String numeroEnvoi);

    // Pour le Vice-Président : Compter les diplômes par statut (pour les stats)
    long countByStatut(StatutDiplome statut);

    // Pour la recherche d'historique par nom d'étudiant
    List<Diplome> findByNomEtudiantContainingIgnoreCase(String nom);

    List<Diplome> findByStatut(StatutDiplome statutDiplome);

    List<Diplome> findByEtablissementIdAndStatut(Long etabId, StatutDiplome statutDiplome);
}