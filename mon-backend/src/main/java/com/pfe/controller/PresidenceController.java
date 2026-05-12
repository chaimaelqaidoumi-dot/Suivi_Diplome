package com.pfe.controller;

import com.pfe.model.Diplome;
import com.pfe.repository.DiplomeRepository;
import com.pfe.service.DiplomeService;
import com.pfe.service.ValidationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors; // Important pour le filtrage

@RestController
@RequestMapping("/api/presidence")
@CrossOrigin(origins = "http://localhost:3000")
public class PresidenceController {

    @Autowired
    private ValidationService validationService;

    @Autowired
    private DiplomeService diplomeService;

    @Autowired
    private DiplomeRepository diplomeRepository;

    // Lister les diplômes reçus par le bureau d'ordre pour un établissement précis
    @GetMapping("/diplomes/etablissement/{etabId}")
    public List<Diplome> getDiplomesParEtablissement(@PathVariable Long etabId) {
        return diplomeRepository.findAll().stream()
                .filter(d -> d.getEtablissement() != null && d.getEtablissement().getId().equals(etabId))

                .collect(Collectors.toList());
    }

    // Bouton VALIDER
    @PutMapping("/diplomes/{id}/valider")
    public Diplome valider(@PathVariable Long id) {
        return validationService.validerDiplome(id);
    }

    // Bouton INCOMPLET
    @PutMapping("/diplomes/{id}/incomplet")
    public Diplome rejeter(@PathVariable Long id, @RequestBody String motif) {
        return validationService.marquerIncomplet(id, motif);
    }

    @GetMapping("/api/presidence/bordereau")
    public List<Diplome> getListeSignature() {

        return diplomeService.getDiplomesPretsPourBordereau();
    }

    @PostMapping("/{id}/finaliser")
    public ResponseEntity<String> finaliserDossier(@PathVariable Long id) {
        diplomeService.archiverEtRetourner(id);
        return ResponseEntity.ok("Diplôme archivé et renvoyé à l'établissement avec succès.");
    }
}