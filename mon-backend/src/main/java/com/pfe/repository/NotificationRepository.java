package com.pfe.repository;

import com.pfe.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Récupérer les notifications non lues d'un établissement
    List<Notification> findByEtablissementIdAndLuFalse(Long etablissementId);

    // Récupérer toutes les notifications d'un établissement (triées par date)
    List<Notification> findByEtablissementIdOrderByDateCreationDesc(Long etablissementId);

    // Compter les notifications non lues
    long countByEtablissementIdAndLuFalse(Long etablissementId);

    List<Notification> findByDestinataireRoleOrderByDateCreationDesc(String role);
    List<Notification> findByDestinataireRoleAndLuFalse(String role);

    long countByDestinataireRoleAndLuFalse(String role);
}