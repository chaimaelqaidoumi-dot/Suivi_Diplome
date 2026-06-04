package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.Etablissement;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import com.pfe.repository.EtablissementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
public class EtablissementService {

    @Autowired
    private EtablissementRepository etabRepository;

    @Autowired
    private DiplomeRepository diplomeRepository;


    public List<Diplome> getAllDiplomes() {
        return diplomeRepository.findAll();
    }

    public Diplome getDiplomeById(Long id) {
        return diplomeRepository.findById(id).orElse(null);
    }

    public Diplome creerDiplome(Diplome diplome) {
        // Correction de l'erreur String -> Enum
        diplome.setStatut(StatutDiplome. DEPOSE_ETABLISSEMENT);
        return diplomeRepository.save(diplome);
    }

    public void supprimerDiplome(Long id) {
        diplomeRepository.deleteById(id);
    }


    public Etablissement ajouter(Etablissement etb) {
        return etabRepository.save(etb);
    }

    public List<Etablissement> listerTous() {
        return etabRepository.findAll();
    }
}