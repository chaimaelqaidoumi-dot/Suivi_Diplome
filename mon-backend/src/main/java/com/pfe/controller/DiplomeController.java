package com.pfe.controller;

import com.pfe.dto.DiplomeDTO;
import com.pfe.model.Diplome;
import com.pfe.model.Etablissement;
import com.pfe.model.HistoriqueEtape;
import com.pfe.model.StatutDiplome;
import com.pfe.service.DiplomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.pfe.repository.EtablissementRepository;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/diplomes")
@CrossOrigin(
        origins = "http://localhost:3000",
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS},
        allowCredentials = "true"
)
public class DiplomeController {

    @Autowired
    private DiplomeService diplomeService;

    @Autowired
    private EtablissementRepository etablissementRepository;

    // ============================================
    // 1️⃣ METHODES AVEC CHEMINS STATIQUES (SANS {id})
    // ============================================

    /**
     * GET : Récupérer tous les diplômes
     */
    @GetMapping
    public ResponseEntity<List<DiplomeDTO>> getAllDiplomes() {
        List<Diplome> diplomes = diplomeService.getAllDiplomes();
        List<DiplomeDTO> dtos = diplomes.stream()
                .map(DiplomeDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * GET : Récupérer les diplômes à signer par le Vice-Président
     */
    @GetMapping("/a-signer-vp")
    public ResponseEntity<?> getDiplomesASigner() {
        try {
            List<Diplome> diplomes = diplomeService.getDiplomesParStatut("VALIDE");
            return ResponseEntity.ok(diplomes);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * GET : Recherche de diplômes
     */
    @GetMapping("/recherche")
    public ResponseEntity<List<DiplomeDTO>> rechercherDiplomes(
            @RequestParam(required = false) String etablissement,
            @RequestParam(required = false) String typeDiplome) {

        List<Diplome> resultats = diplomeService.rechercherDiplomes(etablissement, typeDiplome);
        List<DiplomeDTO> dtos = resultats.stream()
                .map(DiplomeDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * GET : Notifications (dernières modifications)
     */
    @GetMapping("/notifications")
    public ResponseEntity<?> getRecentChanges() {
        try {
            List<Diplome> diplomes = diplomeService.findRecentUpdates();
            return ResponseEntity.ok(diplomes);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "❌ " + e.getMessage()));
        }
    }

    /**
     * GET : Servir un fichier depuis le dossier uploads
     */
    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<?> serveFile(@PathVariable String filename) {
        try {
            System.out.println("📄 Demande de fichier: " + filename);

            String filePath = "uploads/" + filename;
            File file = new File(filePath);

            if (!file.exists()) {
                File uploadDir = new File("uploads");
                File[] files = uploadDir.listFiles();
                if (files != null) {
                    for (File f : files) {
                        if (f.getName().equals(filename) || f.getName().contains(filename)) {
                            file = f;
                            break;
                        }
                    }
                }

                if (!file.exists()) {
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(Map.of("error", "Fichier non trouvé: " + filename));
                }
            }

            byte[] fileBytes = Files.readAllBytes(file.toPath());

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getName() + "\"")
                    .body(fileBytes);

        } catch (Exception e) {
            System.err.println("❌ Erreur: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    /**
     * POST : Upload d'un lot de diplômes
     */
    @PostMapping(value = "/upload-lot", consumes = {"multipart/form-data"})
    public ResponseEntity<?> uploadLot(
            @RequestParam("fichier") MultipartFile fichier,
            @RequestParam("cin") String cin,
            @RequestParam("cne") String cne,
            @RequestParam("nomLaureat") String nomLaureat,
            @RequestParam("prenomLaureat") String prenomLaureat,
            @RequestParam("typeDiplome") String typeDiplome,
            @RequestParam(value = "typeFormation", required = false) String typeFormation,
            @RequestParam(value = "anneeUniversitaire", required = false) String anneeUniversitaire,
            @RequestParam("numeroEnvoi") String numeroEnvoi,
            @RequestParam("idEtablissement") Long idEtablissement,
            @RequestParam(value = "etablissementNom", required = false) String etablissementNom,
            @RequestParam(value = "dateSignatureDoyen", required = false) String dateSignatureDoyen,
            @RequestParam(value = "observations", required = false) String observations,
            @RequestParam(value = "dateDepot", required = false) String dateDepot) {

        try {
            System.out.println("📥 Requête reçue - Nom: " + nomLaureat + " | Prénom: " + prenomLaureat);

            // 1. SAUVEGARDER LE FICHIER
            String fichierPath = null;
            if (fichier != null && !fichier.isEmpty()) {
                try {
                    String uploadDir = "uploads/";
                    File directory = new File(uploadDir);
                    if (!directory.exists()) {
                        boolean created = directory.mkdirs();
                        System.out.println("📁 Dossier uploads créé: " + created);
                    }

                    String originalName = fichier.getOriginalFilename();
                    String extension = "";
                    if (originalName != null && originalName.contains(".")) {
                        extension = originalName.substring(originalName.lastIndexOf("."));
                    }
                    String uniqueFileName = "diplome_" + System.currentTimeMillis() + extension;
                    String filePath = uploadDir + uniqueFileName;

                    Path path = Paths.get(filePath);
                    Files.write(path, fichier.getBytes());
                    fichierPath = filePath;

                    System.out.println("✅ Fichier sauvegardé: " + fichierPath);

                } catch (IOException e) {
                    System.err.println("❌ Erreur sauvegarde fichier: " + e.getMessage());
                    return ResponseEntity.status(500).body("Erreur lors de la sauvegarde du fichier: " + e.getMessage());
                }
            }

            // 2. CRÉER LE DIPLÔME
            Diplome diplome = new Diplome();
            diplome.setNomLaureat(nomLaureat.trim());
            diplome.setPrenomLaureat(prenomLaureat.trim());
            diplome.setCin(cin != null ? cin.trim() : "");
            diplome.setCne(cne != null ? cne.trim() : "");
            diplome.setTypeDiplome(typeDiplome);

            if (typeFormation != null) {
                diplome.setTypeFormation(typeFormation);
            }
            if (anneeUniversitaire != null) {
                diplome.setAnneeUniversitaire(anneeUniversitaire);
            }

            diplome.setNumeroEnvoi(numeroEnvoi);
            diplome.setStatut(StatutDiplome.DEPOSE_ETABLISSEMENT);
            diplome.setDateDepotEtablissement(LocalDateTime.now());

            if (fichierPath != null) {
                diplome.setFichierPath(fichierPath);
                System.out.println("🔍 Chemin ajouté au diplôme: " + fichierPath);
            }

            if (idEtablissement != null) {
                Etablissement etab = etablissementRepository.findById(idEtablissement)
                        .orElseThrow(() -> new RuntimeException("Établissement non trouvé"));
                diplome.setEtablissement(etab);
            }

            // 3. SAUVEGARDER LE DIPLÔME
            Diplome sauvegarde = diplomeService.deposerDiplome(diplome, numeroEnvoi);

            Map<String, Object> response = new HashMap<>();
            response.put("id", sauvegarde.getId());
            response.put("fichierPath", fichierPath);
            response.put("diplome", sauvegarde);
            response.put("message", "Dossier envoyé avec succès");
            response.put("success", true);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("❌ Erreur: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur interne du serveur : " + e.getMessage());
        }
    }

    // ============================================
    // 2️⃣ METHODES AVEC {id} (DOIVENT ÊTRE APRÈS)
    // ============================================

    /**
     * GET : Récupérer un diplôme par ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<DiplomeDTO> getDiplomeById(@PathVariable Long id) {
        Diplome diplome = diplomeService.getDiplomeById(id);
        if (diplome == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(DiplomeDTO.fromEntity(diplome));
    }

    /**
     * GET : Récupérer l'historique d'un diplôme
     */
    @GetMapping("/{id}/historique")
    public ResponseEntity<?> getHistorique(@PathVariable Long id) {
        try {
            List<HistoriqueEtape> historique = diplomeService.getHistorique(id);
            return ResponseEntity.ok(historique);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * GET : Récupérer le PDF d'un diplôme
     */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> getPdf(@PathVariable Long id) {
        try {
            Diplome diplome = diplomeService.getDiplomeById(id);
            if (diplome == null || diplome.getFichierPath() == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Diplôme ou chemin introuvable");
            }

            Path path = Paths.get(diplome.getFichierPath());

            if (!Files.exists(path)) {
                path = Paths.get("uploads", path.getFileName().toString());
            }

            if (!Files.exists(path)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Fichier physique introuvable");
            }

            byte[] pdfBytes = Files.readAllBytes(path);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + path.getFileName().toString() + "\"")
                    .body(pdfBytes);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur: " + e.getMessage());
        }
    }

    /**
     * GET : Informations sur le PDF
     */
    @GetMapping("/{id}/pdf-info")
    public ResponseEntity<?> getPdfInfo(@PathVariable Long id) {
        try {
            System.out.println("📄 Récupération des infos PDF pour l'ID: " + id);

            Diplome diplome = diplomeService.getDiplomeById(id);
            if (diplome == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Diplôme non trouvé"));
            }

            String fichierPath = diplome.getFichierPath();
            boolean hasPdf = fichierPath != null &&
                    !fichierPath.isEmpty() &&
                    !fichierPath.equals("null") &&
                    !fichierPath.equals("NULL");

            Map<String, Object> info = new HashMap<>();
            info.put("id", id);
            info.put("fichierPath", fichierPath);
            info.put("hasPdf", hasPdf);
            info.put("nomLaureat", diplome.getNomLaureat());
            info.put("prenomLaureat", diplome.getPrenomLaureat());
            info.put("typeDiplome", diplome.getTypeDiplome());

            if (hasPdf) {
                File pdfFile = new File(fichierPath);
                if (!pdfFile.exists()) {
                    String fileName = fichierPath.contains("/") ?
                            fichierPath.substring(fichierPath.lastIndexOf("/") + 1) : fichierPath;
                    File fallbackFile = new File("uploads/" + fileName);
                    info.put("fileExists", fallbackFile.exists());
                    info.put("filePath", fallbackFile.exists() ? fallbackFile.getAbsolutePath() : null);
                } else {
                    info.put("fileExists", true);
                    info.put("filePath", pdfFile.getAbsolutePath());
                }
                info.put("fileSize", pdfFile.exists() ? pdfFile.length() : 0);
            } else {
                info.put("fileExists", false);
            }

            return ResponseEntity.ok(info);

        } catch (Exception e) {
            System.err.println("❌ Erreur dans getPdfInfo: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    /**
     * GET : Télécharger le PDF (force le téléchargement)
     */
    @GetMapping("/{id}/download-pdf")
    public ResponseEntity<?> downloadPdf(@PathVariable Long id) {
        try {
            Diplome diplome = diplomeService.getDiplomeById(id);
            if (diplome == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Diplôme non trouvé"));
            }

            String fichierPath = diplome.getFichierPath();
            if (fichierPath == null || fichierPath.isEmpty() || fichierPath.equals("null")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Aucun PDF n'est associé à ce diplôme"));
            }

            File pdfFile = new File(fichierPath);
            if (!pdfFile.exists()) {
                String fileName = fichierPath.contains("/") ?
                        fichierPath.substring(fichierPath.lastIndexOf("/") + 1) : fichierPath;
                File fallbackFile = new File("uploads/" + fileName);
                if (fallbackFile.exists()) {
                    pdfFile = fallbackFile;
                } else {
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(Map.of("error", "Le fichier PDF n'existe pas"));
                }
            }

            byte[] pdfBytes = Files.readAllBytes(pdfFile.toPath());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", pdfFile.getName());

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    /**
     * PUT : Modifier le statut d'un diplôme
     */
    @PutMapping("/{id}/statut")
    public ResponseEntity<?> modifierStatut(@PathVariable Long id, @RequestParam String statut) {
        try {
            diplomeService.modifierStatut(id, statut);
            return ResponseEntity.ok("Statut mis à jour avec succès vers : " + statut);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * PUT : Recevoir un diplôme au BO Présidence
     */
    @PutMapping("/{id}/recevoir-bo")
    public ResponseEntity<?> recevoirArriveePresidence(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String numeroArrivee = request.get("numeroEnvoiArriveePresidence");
            if (numeroArrivee == null || numeroArrivee.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Le numéro d'arrivée est requis");
            }

            diplomeService.recevoirArriveePresidence(id, numeroArrivee);
            return ResponseEntity.ok("Arrivée enregistrée avec succès");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }

    /**
     * PUT : Décider du sort d'un diplôme (Valider ou Rejeter)
     */
    @PutMapping("/{id}/decider")
    public ResponseEntity<?> deciderDiplome(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String action = request.get("action");
            String motif = request.get("motif");

            if (action == null || action.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("L'action est requise (VALIDER ou REJETER)");
            }

            diplomeService.deciderDiplome(id, action, motif);
            return ResponseEntity.ok("Décision enregistrée avec succès");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }

    /**
     * PUT : Archiver un diplôme (BO Présidence)
     */
    @PutMapping("/{id}/archiver-bo")
    public ResponseEntity<?> archiverDiplomeBO(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String numeroRetour = request.get("numeroEnvoiRetourEtablissement");
            diplomeService.archiverDiplomeAvecRetour(id, numeroRetour);
            return ResponseEntity.ok("Diplôme archivé avec succès");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }

    /**
     * POST : Upload d'un PDF pour un diplôme
     */
    @PostMapping(value = "/{id}/upload-pdf", consumes = {"multipart/form-data"})
    public ResponseEntity<?> uploadPdf(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {

        try {
            System.out.println("📤 Upload PDF pour le diplôme ID: " + id);

            Diplome diplome = diplomeService.getDiplomeById(id);
            if (diplome == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Diplôme non trouvé"));
            }

            String uploadDir = "uploads/";
            File directory = new File(uploadDir);
            if (!directory.exists()) {
                directory.mkdirs();
            }

            String uniqueFileName = "diplome_" + id + "_" + System.currentTimeMillis() + ".pdf";
            String filePath = uploadDir + uniqueFileName;

            File destinationFile = new File(filePath);
            Files.write(destinationFile.toPath(), file.getBytes());

            Diplome updatedDiplome = diplomeService.updateFichierPath(id, filePath);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "PDF uploadé avec succès");
            response.put("fichierPath", filePath);
            response.put("fileName", uniqueFileName);
            response.put("id", id);
            response.put("success", true);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("❌ Erreur: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    // ============================================
    // 3️⃣ NOUVEAUX ENDPOINTS POUR LE VP ET LA PRÉSIDENCE
    // ============================================

    /**
     * PUT : Signer un diplôme par le Vice-Président
     */
    @PutMapping("/{id}/signer-vp")
    public ResponseEntity<?> signerParVP(@PathVariable Long id) {
        try {
            diplomeService.signerParVP(id);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Diplôme signé par le Vice-Président");
            response.put("diplome", diplome);
            response.put("dateSignature", diplome.getDateSignatureVicePresident());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Archiver un diplôme
     */
    @PutMapping("/{id}/archiver")
    public ResponseEntity<?> archiverDiplome(@PathVariable Long id) {
        try {
            diplomeService.archiverDiplome(id);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Diplôme archivé avec succès");
            response.put("diplome", diplome);
            response.put("dateArchivage", diplome.getDateArchivage());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Archiver avec numéro de retour
     */
    @PutMapping("/{id}/archiver-avec-retour")
    public ResponseEntity<?> archiverAvecRetour(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            String numeroRetour = body.get("numeroRetour");
            if (numeroRetour == null || numeroRetour.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "❌ Le numéro de retour est requis");
                return ResponseEntity.badRequest().body(error);
            }

            diplomeService.archiverDiplomeAvecRetour(id, numeroRetour);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Diplôme archivé avec retour N°: " + numeroRetour);
            response.put("diplome", diplome);
            response.put("dateArchivage", diplome.getDateArchivage());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Signer par le Président
     */
    @PutMapping("/{id}/signer-president")
    public ResponseEntity<?> signerParPresident(@PathVariable Long id) {
        try {
            diplomeService.signerParPresident(id);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Diplôme signé par le Président");
            response.put("diplome", diplome);
            response.put("dateSignature", diplome.getDateSignaturePresident());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Valider un diplôme (Service Présidence)
     */
    @PutMapping("/{id}/valider")
    public ResponseEntity<?> validerDiplome(@PathVariable Long id) {
        try {
            diplomeService.validerDiplome(id);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Diplôme validé avec succès");
            response.put("diplome", diplome);
            response.put("dateValidation", diplome.getDateValidationResponsable());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Rejeter un diplôme (Service Présidence)
     */
    @PutMapping("/{id}/rejeter")
    public ResponseEntity<?> rejeterDiplome(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String motif = body != null ? body.get("motif") : null;
            if (motif == null || motif.isEmpty()) {
                motif = "Diplôme rejeté par le Service Présidence";
            }

            diplomeService.rejeterDiplome(id, motif);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "⚠️ Diplôme rejeté");
            response.put("motif", motif);
            response.put("diplome", diplome);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Rejeter un diplôme par le Vice-Président
     */
    @PutMapping("/{id}/rejeter-vp")
    public ResponseEntity<?> rejeterParVP(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String motif = body != null ? body.get("motif") : null;
            if (motif == null || motif.isEmpty()) {
                motif = "Diplôme rejeté par le Vice-Président";
            }

            diplomeService.rejeterParVP(id, motif);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "⚠️ Diplôme rejeté par le Vice-Président");
            response.put("motif", motif);
            response.put("diplome", diplome);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Rejeter un diplôme par le Président
     */
    @PutMapping("/{id}/rejeter-president")
    public ResponseEntity<?> rejeterParPresident(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String motif = body != null ? body.get("motif") : null;
            if (motif == null || motif.isEmpty()) {
                motif = "Diplôme rejeté par le Président";
            }

            diplomeService.rejeterParPresident(id, motif);
            Diplome diplome = diplomeService.getDiplomeById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "⚠️ Diplôme rejeté par le Président");
            response.put("motif", motif);
            response.put("diplome", diplome);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "❌ " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * PUT : Transmettre un lot à la présidence
     */
    @PutMapping("/transmettre-lot")
    public ResponseEntity<?> transmettreLotPresidence(@RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            List<Long> diplomeIds = (List<Long>) request.get("diplomeIds");
            String numeroLot = (String) request.get("numeroLot");

            if (diplomeIds == null || diplomeIds.isEmpty()) {
                return ResponseEntity.badRequest().body("La liste des IDs est requise");
            }

            diplomeService.transmettreLotPresidence(diplomeIds, numeroLot);
            return ResponseEntity.ok("Lot transmis avec succès");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }
}