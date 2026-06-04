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

    public Utilisateur sauvegarderUtilisateur(Utilisateur user) {
        // Correction : utiliser getMotDePasse() au lieu de getMot_de_passe()
        if (user.getMotDePasse() != null && !user.getMotDePasse().isEmpty()) {
            String mdp = user.getMotDePasse();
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