package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ValidationService {

    @Autowired
    private DiplomeRepository diplomeRepository;

    public Diplome validerDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        // On passe à l'étape suivante : Signature Vice-Président
        diplome.setStatut(StatutDiplome.SIGNE_VICE_PRESIDENT);

        return diplomeRepository.save(diplome);
    }

    public Diplome rejeterDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id).orElseThrow();
        // Optionnel : vous pouvez ajouter un statut REJETE dans votre Enum
        // diplome.setStatut(StatutDiplome.REJETE);
        return diplomeRepository.save(diplome);
    }

    public Diplome marquerIncomplet(Long id, String motif) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        // Si tu as un champ 'motif' dans ton entité Diplome, décommente la ligne suivante :
        // diplome.setMotif(motif);

        diplome.setStatut(StatutDiplome.EN_ATTENTE_BO); // On le renvoie au début car incomplet
        return diplomeRepository.save(diplome);
    }
}