package com.pfe.gestion_diplomes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories; // Import important
import org.springframework.boot.autoconfigure.domain.EntityScan; // Import important

@SpringBootApplication
@ComponentScan(basePackages = "com.pfe") // Scanne les Services et Controllers
@EnableJpaRepositories(basePackages = "com.pfe.repository") // Scanne les Repositories
@EntityScan(basePackages = "com.pfe.model") // Scanne les Entités (Utilisateur, Diplome)
public class GestionDiplomesApplication {

    public static void main(String[] args) {
        SpringApplication.run(GestionDiplomesApplication.class, args);
    }

}