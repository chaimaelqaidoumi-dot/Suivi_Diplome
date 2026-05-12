package com.pfe.controller;

import com.pfe.model.Utilisateur;
import com.pfe.model.Etablissement;
import com.pfe.service.AdminService;
import com.pfe.service.EtablissementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000") // Pour permettre à React de communiquer avec Spring
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private EtablissementService etablissementService;

    // --- GESTION UTILISATEURS ---
    @PostMapping("/utilisateurs")
    public Utilisateur create(@RequestBody Utilisateur user) {
        return adminService.sauvegarderUtilisateur(user);
    }

    @GetMapping("/utilisateurs")
    public List<Utilisateur> getAll() {
        return adminService.listerTout();
    }

    @DeleteMapping("/utilisateurs/{id}")
    public void delete(@PathVariable Long id) {
        adminService.supprimer(id);
    }

    // --- GESTION ETABLISSEMENTS ---
    @PostMapping("/etablissements")
    public Etablissement addEtb(@RequestBody Etablissement etb) {
        return etablissementService.ajouter(etb);
    }

    @GetMapping("/etablissements")
    public List<Etablissement> getEtbs() {
        return etablissementService.listerTous();
    }
}