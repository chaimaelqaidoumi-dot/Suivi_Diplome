package com.pfe.repository;

import com.pfe.model.Diplome;
import com.pfe.model.Etablissement;
import com.pfe.model.StatutDiplome;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DiplomeRepository extends JpaRepository<Diplome, Long> {
    List<Diplome> findByEtablissement(Etablissement etablissement);
    List<Diplome> findByStatut(StatutDiplome statut);
    List<Diplome> findByEtablissementIdAndStatut(Long etablissementId, StatutDiplome statut);
}