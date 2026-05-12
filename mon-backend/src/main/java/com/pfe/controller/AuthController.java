package com.pfe.controller;

import com.pfe.dto.LoginRequest;
import com.pfe.model.Utilisateur;
import com.pfe.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // Autorise toutes les connexions (React port 3000 ou 3001)
public class AuthController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        // Recherche de l'utilisateur par son email
        Optional<Utilisateur> userOpt = utilisateurRepository.findByEmail(loginRequest.getEmail());

        if (userOpt.isPresent()) {
            Utilisateur user = userOpt.get();

            // Vérification du mot de passe (comparaison directe pour tes tests)
            if (user.getMotDePasse().equals(loginRequest.getMotDePasse())) {
                // Succès : on renvoie l'objet utilisateur complet (avec son rôle et établissement)
                return ResponseEntity.ok(user);
            }
        }

        // Échec : identifiants incorrects
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Email ou mot de passe incorrect");
    }
}