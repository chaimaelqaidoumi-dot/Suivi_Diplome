package com.pfe.repository;

import com.pfe.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // Récupérer les notifs non lues d'un établissement
    List<Notification> findByEtablissementIdAndLuFalse(Long etablissementId);
}