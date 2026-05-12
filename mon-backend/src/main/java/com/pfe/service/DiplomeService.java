package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DiplomeService {

    @Autowired
    private DiplomeRepository diplomeRepository;

    public List<Diplome> getDiplomesPretsPourBordereau() {
        // On récupère ceux qui sont signés par le vice-président et attendent le président
        return diplomeRepository.findByStatut(StatutDiplome.SIGNE_VICE_PRESIDENT);
    }

    public List<Diplome> getDiplomesACorriger(Long etabId) {
        // On cherche les diplômes de l'établissement qui ont le statut EN_ATTENTE_BO
        // (car on les renvoie au début du flux quand ils sont incomplets)
        return diplomeRepository.findByEtablissementIdAndStatut(etabId, StatutDiplome.EN_ATTENTE_BO);
    }

    /**
     * Récupérer tous les diplômes
     */
    public List<Diplome> getAllDiplomes() {
        return diplomeRepository.findAll();
    }

    /**
     * Récupérer les diplômes par statut (utilisé par le Bureau d'Ordre)
     */
    public List<Diplome> getDiplomesParStatut(String statutStr) {
        StatutDiplome statut = StatutDiplome.valueOf(statutStr);
        return diplomeRepository.findByStatut(statut);
    }

    /**
     * Modifier le statut d'un diplôme (Méthode générique)
     */
    public void modifierStatut(Long id, String nouveauStatutStr) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable avec l'id : " + id));

        // Conversion du String en Enum
        StatutDiplome nouveauStatut = StatutDiplome.valueOf(nouveauStatutStr);
        diplome.setStatut(nouveauStatut);

        diplomeRepository.save(diplome);
    }

    /**
     * Étape finale : Archivage et renvoi à l'établissement
     */
    public void archiverEtRetourner(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        // On utilise l'enum créé précédemment
        diplome.setStatut(StatutDiplome.ARCHIVE_ET_RETOURNE);

        diplomeRepository.save(diplome);
    }

    /**
     * Récupérer un diplôme spécifique par son ID
     */
    public Diplome getDiplomeById(Long id) {
        return diplomeRepository.findById(id).orElse(null);
    }
}