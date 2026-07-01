package com.pfe.gestion_diplomes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.pfe") // Alternative plus propre
@EnableJpaRepositories(basePackages = "com.pfe.repository")
@EntityScan(basePackages = "com.pfe.model")
public class GestionDiplomesApplication {

    public static void main(String[] args) {
        SpringApplication.run(GestionDiplomesApplication.class, args);
    }
}