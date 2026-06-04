package com.pfe.repository;

import com.pfe.model.Diplome;
import com.pfe.model.HistoriqueEtape;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HistoriqueEtapeRepository extends JpaRepository<HistoriqueEtape, Long> {

    // Utilise dateHeure au lieu de dateChangement
    List<HistoriqueEtape> findByDiplomeOrderByDateHeureAsc(Diplome diplome);

    List<HistoriqueEtape> findByDiplomeOrderByDateHeureDesc(Diplome diplome);
}