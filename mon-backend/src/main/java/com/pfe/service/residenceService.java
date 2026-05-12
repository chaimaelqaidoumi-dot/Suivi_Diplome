package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class residenceService {

    @Autowired
    private DiplomeRepository diplomeRepository;

    public List<Diplome> getDiplomesAValider() {
        // Récupère les diplômes qui attendent la signature de la présidence
        return diplomeRepository.findByStatut(StatutDiplome.SIGNE_VICE_PRESIDENT);
    }

    public Diplome signerParPresident(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        // Une fois signé ici, le Bureau d'Ordre pourra l'archiver
        diplome.setStatut(StatutDiplome.SIGNE_PRESIDENCE);

        return diplomeRepository.save(diplome);
    }
}