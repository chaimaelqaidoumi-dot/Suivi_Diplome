package com.pfe.service;

import com.pfe.model.Utilisateur;
import com.pfe.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;


@Service
public class AdminService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Créer ou Modifier (Hachage automatique si nouveau mdp)
    public Utilisateur sauvegarderUtilisateur(Utilisateur user) {
        // On vérifie si le mot de passe n'est pas nul
        if (user.getMotDePasse() != null) {
            // On convertit explicitement en String pour utiliser startsWith
            String mdp = user.getMotDePasse().toString();

            // Si le mot de passe ne commence pas par le préfixe de hachage BCrypt "$2a$"
            if (!mdp.startsWith("$2a$")) {
                user.setMotDePasse(passwordEncoder.encode(mdp));
            }
        }
        return utilisateurRepository.save(user);
    }

    public List<Utilisateur> listerTout() {
        return utilisateurRepository.findAll();
    }

    public void supprimer(Long id) {
        utilisateurRepository.deleteById(id);
    }

    public Utilisateur trouverParId(Long id) {
        return utilisateurRepository.findById(id).orElse(null);
    }
}