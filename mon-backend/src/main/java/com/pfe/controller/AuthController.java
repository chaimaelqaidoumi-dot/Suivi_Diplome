package com.pfe.controller;

import com.pfe.dto.LoginRequest;
import com.pfe.model.Utilisateur;
import com.pfe.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        System.out.println("Tentative de connexion pour : " + loginRequest.getEmail());

        Optional<Utilisateur> userOpt = utilisateurRepository.findByEmail(loginRequest.getEmail());

        if (userOpt.isPresent()) {
            Utilisateur user = userOpt.get();
            System.out.println("Utilisateur trouvé avec rôle: " + user.getRole());

            // Version SIMPLE - comparaison directe (si vous n'utilisez pas BCrypt)
            if (user.getMotDePasse().equals(loginRequest.getMotDePasse())) {
                Map<String, Object> response = new HashMap<>();
                response.put("id", user.getId());
                response.put("email", user.getEmail());
                response.put("nom", user.getNom());
                response.put("prenom", user.getPrenom());
                response.put("role", user.getRole().toString());
                response.put("message", "Connexion réussie");

                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(401).body("Mot de passe incorrect");
            }
        } else {
            return ResponseEntity.status(404).body("Utilisateur non trouvé");
        }
    }
}