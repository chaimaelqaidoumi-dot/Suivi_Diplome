package com.pfe.controller;

import com.pfe.dto.EtablissementDTO;
import com.pfe.model.Diplome;
import com.pfe.model.Etablissement;
import com.pfe.model.Notification;
import com.pfe.service.DiplomeService;
import com.pfe.repository.NotificationRepository;
import com.pfe.service.EtablissementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/etablissement")
@CrossOrigin(origins = "http://localhost:3000")
public class EtablissementController {

    @Autowired
    private EtablissementService etablissementService;

    @Autowired
    private DiplomeService diplomeService;

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/etablissements")
    public ResponseEntity<List<EtablissementDTO>> getEtbs() {
        List<Etablissement> etablissements = etablissementService.listerTous();
        List<EtablissementDTO> dtos = etablissements.stream()
                .map(e -> new EtablissementDTO(e.getId(), e.getNom(), e.getAdresse()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * Endpoint pour récupérer les diplômes marqués comme "INCOMPLET"
     * pour un établissement spécifique.
     * URL : GET /api/etablissement/{etabId}/corrections
     */
    @GetMapping("/{etabId}/corrections")
    public List<Diplome> getCorrections(@PathVariable Long etabId) {
        return diplomeService.getDiplomesACorriger(etabId);
    }

    /**
     * Endpoint pour récupérer les notifications non lues.
     * Utile pour afficher le badge d'alerte sur l'interface de l'établissement.
     * URL : GET /api/etablissement/{etabId}/notifications
     */
    @GetMapping("/{etabId}/notifications")
    public List<Notification> getAlertes(@PathVariable Long etabId) {
        return notificationRepository.findByEtablissementIdAndLuFalse(etabId);
    }

    /**
     * Marquer une notification comme lue une fois que l'agent a cliqué dessus.
     * URL : PUT /api/etablissement/notifications/{id}/lire
     */
    @PutMapping("/notifications/{id}/lire")
    public void marquerLue(@PathVariable Long id) {
        Notification n = notificationRepository.findById(id).orElseThrow();
        n.setLu(true);
        notificationRepository.save(n);
    }
}