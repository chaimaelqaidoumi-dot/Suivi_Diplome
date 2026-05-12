package com.pfe.controller;

import com.pfe.model.Diplome;
import com.pfe.service.DiplomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bureau-ordre")
@CrossOrigin(origins = "http://localhost:3000") // Permet la connexion avec React
public class BureauOrdreController {

    @Autowired
    private DiplomeService diplomeService;

    /**
     * Étape 1 : Réceptionner le dossier physique de l'établissement
     */
    @PutMapping("/{id}/receptionner")
    public ResponseEntity<String> receptionnerDossier(@PathVariable Long id) {
        // Cette méthode doit mettre le statut à RECU_BUREAU_ORDRE
        diplomeService.modifierStatut(id, "RECU_BUREAU_ORDRE");
        return ResponseEntity.ok("Dossier réceptionné par le Bureau d'Ordre.");
    }

    /**
     * Étape Finale : Archiver et renvoyer à l'établissement (votre demande spécifique)
     */
    @PutMapping("/{id}/archiver")
    public ResponseEntity<String> archiverEtRenvoyer(@PathVariable Long id) {
        diplomeService.archiverEtRetourner(id);
        return ResponseEntity.ok("Diplôme enregistré, archivé et renvoyé à l'établissement.");
    }

    /**
     * Liste des dossiers en attente d'archivage (déjà signés par la présidence)
     */
    @GetMapping("/en-attente-archivage")
    public List<Diplome> getDiplomesASigner() {
        // On récupère les diplômes qui ont le statut SIGNE_PRESIDENCE
        return diplomeService.getDiplomesParStatut("SIGNE_PRESIDENCE");
    }
}