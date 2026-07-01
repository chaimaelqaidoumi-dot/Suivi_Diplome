package com.pfe.repository;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DiplomeRepository extends JpaRepository<Diplome, Long> {

    // Utilisation de JOIN FETCH pour charger l'établissement en même temps que le diplôme
    @Query("SELECT d FROM Diplome d LEFT JOIN FETCH d.etablissement")
    List<Diplome> findAll();

    @Query("SELECT d FROM Diplome d LEFT JOIN FETCH d.etablissement WHERE d.id = :id")
    Optional<Diplome> findById(@Param("id") Long id);

    // Maintien des autres méthodes utiles
    List<Diplome> findByStatut(StatutDiplome statut);

    @Query("SELECT d FROM Diplome d LEFT JOIN FETCH d.etablissement WHERE d.etablissement.id = :etabId AND d.statut = :statut")
    List<Diplome> findByEtablissementIdAndStatut(@Param("etabId") Long etabId, @Param("statut") StatutDiplome statut);

    // Dans DiplomeRepository.java
    List<Diplome> findByEtablissement_NomAndTypeDiplome(String nomEtablissement, String typeDiplome);
}