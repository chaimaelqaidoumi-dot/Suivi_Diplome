package com.pfe.service;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ValidationService {

    @Autowired
    private DiplomeRepository diplomeRepository;

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public Diplome validerDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.VALIDE);
        diplome.setDateValidationResponsable(LocalDateTime.now());

        Diplome saved = diplomeRepository.save(diplome);

        // Notifier l'établissement que le lot est validé
        notificationService.notifierLotValide(diplome);

        return saved;
    }

    @Transactional
    public Diplome marquerIncomplet(Long id, String motif) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme introuvable"));

        diplome.setStatut(StatutDiplome.INCOMPLET);
        diplome.setMotifRejet(motif);
        diplome.setDateValidationResponsable(LocalDateTime.now());

        Diplome saved = diplomeRepository.save(diplome);

        // Notifier l'établissement que le lot est incomplet
        notificationService.notifierLotIncomplet(diplome, motif);

        return saved;
    }
}