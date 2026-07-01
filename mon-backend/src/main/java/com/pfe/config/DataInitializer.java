package com.pfe.config;

import com.pfe.model.RoleType;
import com.pfe.model.Utilisateur;
import com.pfe.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {

        // ✅ 1. ADMIN
        createUserIfNotExists("admin@example.com", "Admin", "System", "admin123", RoleType.ADMIN);

        // ✅ 2. VICE-PRESIDENT
        createUserIfNotExists("vp@example.com", "Berrada", "Karim", "vp123", RoleType.VICE_PRESIDENT);

        // ✅ 3. BO_ETABLISSEMENT
        createUserIfNotExists("bo@example.com", "BO", "Etablissement", "bo123", RoleType.BO_ETABLISSEMENT);

        // ✅ 4. RESPONSABLE_PRESIDENCE
        createUserIfNotExists("responsable@example.com", "Responsable", "Présidence", "responsable123", RoleType.RESPONSABLE_PRESIDENCE);

        // ✅ 5. BO_PRESIDENCE
        createUserIfNotExists("bo.presidence@example.com", "BO", "Présidence", "bopres123", RoleType.BO_PRESIDENCE);

        System.out.println("✅ Tous les utilisateurs de test ont été créés !");
    }

    private void createUserIfNotExists(String email, String nom, String prenom, String password, RoleType role) {
        if (!utilisateurRepository.findByEmail(email).isPresent()) {
            Utilisateur user = new Utilisateur();
            user.setEmail(email);
            user.setNom(nom);
            user.setPrenom(prenom);
            user.setMotDePasse(passwordEncoder.encode(password));
            user.setRole(role);
            utilisateurRepository.save(user);
            System.out.println("✅ Utilisateur créé: " + email + " / " + password + " (" + role + ")");
        }
    }
}