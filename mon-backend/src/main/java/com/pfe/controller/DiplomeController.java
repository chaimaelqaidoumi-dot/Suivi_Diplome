package com.pfe.controller;

import com.pfe.model.Diplome;
import com.pfe.model.StatutDiplome;
import com.pfe.dto.DiplomeDTO;
import com.pfe.repository.DiplomeRepository;
import com.pfe.repository.EtablissementRepository;
import com.pfe.service.DiplomeService;
import com.pfe.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/diplomes")
@CrossOrigin(origins = "http://localhost:3000")
public class DiplomeController {

    private static final Logger log = LoggerFactory.getLogger(DiplomeController.class);

    @Autowired
    private DiplomeRepository diplomeRepository;

    @Autowired
    private EtablissementRepository etablissementRepository;

    @Autowired
    private DiplomeService diplomeService;

    @Autowired
    private NotificationService notificationService;

    private final String UPLOAD_DIR = "uploads/";

    @PostMapping("/upload-lot")
    public ResponseEntity<?> uploadLot(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "cin", required = false) String cin,
            @RequestParam(value = "cne", required = false) String cne,
            @RequestParam(value = "nomLaureat", required = false) String nomLaureat,
            @RequestParam(value = "prenomLaureat", required = false) String prenomLaureat,
            @RequestParam("typeDiplome") String typeDiplome,
            @RequestParam("numeroEnvoi") String numeroEnvoi,
            @RequestParam("idEtablissement") Long idEtablissement,
            @RequestParam(value = "dateSignatureDoyen", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateSignatureDoyen,
            @RequestParam(value = "dateDepot", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDepot) {

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path path = uploadPath.resolve(fileName);
            Files.write(path, file.getBytes());

            Diplome lot = new Diplome();
            lot.setCin(cin);
            lot.setCne(cne);
            lot.setNomLaureat(nomLaureat);
            lot.setPrenomLaureat(prenomLaureat);
            lot.setTypeDiplome(typeDiplome);
            lot.setNumeroEnvoi(numeroEnvoi);
            lot.setFichierPath(path.toString());
            lot.setStatut(StatutDiplome.DEPOSE_ETABLISSEMENT);

            String numeroDossier = "DOS-" + System.currentTimeMillis();
            lot.setNumeroDossier(numeroDossier);

            if (dateSignatureDoyen != null) {
                lot.setDateSignatureVicePresident(dateSignatureDoyen.atStartOfDay());
            }
            if (dateDepot != null) {
                lot.setDateDepotEtablissement(dateDepot.atStartOfDay());
            } else {
                lot.setDateDepotEtablissement(LocalDateTime.now());
            }

            etablissementRepository.findById(idEtablissement).ifPresent(lot::setEtablissement);

            Diplome saved = diplomeRepository.save(lot);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Lot depose avec succes");
            response.put("diplome", DiplomeDTO.fromEntity(saved));

            return ResponseEntity.ok(response);

        } catch (IOException e) {
            log.error("Erreur lors de l'enregistrement du fichier", e);
            return ResponseEntity.status(500).body("Erreur lors de l'enregistrement du fichier : " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<DiplomeDTO>> getAllDiplomes() {
        try {
            List<Diplome> diplomes = diplomeRepository.findAll();
            List<DiplomeDTO> dtos = new ArrayList<>();
            for (Diplome diplome : diplomes) {
                dtos.add(DiplomeDTO.fromEntity(diplome));
            }
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Erreur lors de la recuperation des diplomes", e);
            return ResponseEntity.ok(new ArrayList<>());
        }
    }
}