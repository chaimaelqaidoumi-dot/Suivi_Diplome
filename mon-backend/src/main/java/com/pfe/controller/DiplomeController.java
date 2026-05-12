package com.pfe.controller;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import com.pfe.repository.DiplomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/diplomes")
@CrossOrigin(origins = "http://localhost:3000")
public class DiplomeController {

    @Autowired
    private DiplomeRepository diplomeRepository;

    private final String UPLOAD_DIR = "uploads/";

    // 1. DÉPÔT PAR LOT (Bureau d'Ordre)
    @PostMapping("/upload")
    public ResponseEntity<?> uploadDiplome(
            @RequestParam("file") MultipartFile file,
            @RequestParam("intitule") String intitule,
            @RequestParam("nomEtudiant") String nomEtudiant,
            @RequestParam("filiere") String filiere,
            @RequestParam("numeroEnvoi") String numeroEnvoi) {

        try {
            // Sauvegarde du fichier physique
            byte[] bytes = file.getBytes();
            Path path = Paths.get(UPLOAD_DIR + file.getOriginalFilename());
            Files.write(path, bytes);

            Diplome diplome = new Diplome();
            diplome.setIntitule(intitule);
            diplome.setNomEtudiant(nomEtudiant);
            diplome.setFiliere(filiere);
            diplome.setNumeroEnvoi(numeroEnvoi);
            diplome.setFichierPath(path.toString());
            diplome.setStatut(StatutDiplome.EN_ATTENTE_VERIFICATION);
            diplome.setDateDepot(LocalDateTime.now());

            return ResponseEntity.ok(diplomeRepository.save(diplome));
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Erreur lors de l'upload du fichier");
        }
    }

    // 2. FILTRAGE POUR LES RESPONSABLES (Par établissement et statut)
    @GetMapping("/a-verifier")
    public List<Diplome> getDiplomesAVerifier() {
        return diplomeRepository.findAll(); // À améliorer plus tard avec le filtrage par établissement
    }

    // 3. ACTION : VALIDER OU INCOMPLET (Responsable Présidence)
    @PutMapping("/{id}/decider")
    public ResponseEntity<Diplome> deciderDiplome(
            @PathVariable Long id,
            @RequestBody Map<String, String> decision) {

        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Diplôme non trouvé"));

        String action = decision.get("action"); // "VALIDER" ou "INCOMPLET"

        if ("VALIDER".equals(action)) {
            diplome.setStatut(StatutDiplome.VALIDE_PRESIDENCE);
            diplome.setDateValidationPres(LocalDateTime.now());
        } else {
            diplome.setStatut(StatutDiplome.INCOMPLET);
            diplome.setMotifErreur(decision.get("motif"));
        }

        return ResponseEntity.ok(diplomeRepository.save(diplome));
    }

    // 4. STATISTIQUES (Vice-Président)
    @GetMapping("/stats")
    public Map<String, Long> getStats() {
        return Map.of(
                "valides", diplomeRepository.countByStatut(StatutDiplome.VALIDE_PRESIDENCE),
                "en_attente", diplomeRepository.countByStatut(StatutDiplome.EN_ATTENTE_VERIFICATION),
                "incomplets", diplomeRepository.countByStatut(StatutDiplome.INCOMPLET)
        );
    }
}