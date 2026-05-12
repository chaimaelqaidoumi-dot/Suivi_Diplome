package com.pfe.controller;

import com.pfe.model.Notification;
import com.pfe.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/etablissement/{etabId}")
    public List<Notification> getMesNotifications(@PathVariable Long etabId) {
        return notificationRepository.findByEtablissementIdAndLuFalse(etabId);
    }

    @PutMapping("/{id}/lire")
    public void marquerCommeLu(@PathVariable Long id) {
        Notification n = notificationRepository.findById(id).orElseThrow();
        n.setLu(true);
        notificationRepository.save(n);
    }
}