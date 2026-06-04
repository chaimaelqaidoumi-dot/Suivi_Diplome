package com.pfe.controller;

import com.pfe.model.Notification;
import com.pfe.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/etablissement/{etabId}")
    public List<Notification> getNotifications(@PathVariable Long etabId) {
        return notificationService.getNotificationsNonLues(etabId);
    }

    @GetMapping("/etablissement/{etabId}/all")
    public List<Notification> getAllNotifications(@PathVariable Long etabId) {
        return notificationService.getNotificationsByEtablissement(etabId);
    }

    @GetMapping("/etablissement/{etabId}/count")
    public ResponseEntity<Map<String, Long>> countNonLues(@PathVariable Long etabId) {
        long count = notificationService.countNotificationsNonLues(etabId);
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/lire")
    public ResponseEntity<Void> marquerCommeLu(@PathVariable Long id) {
        notificationService.marquerCommeLue(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/etablissement/{etabId}/tout-lire")
    public ResponseEntity<Void> marquerToutCommeLu(@PathVariable Long etabId) {
        notificationService.marquerToutCommeLu(etabId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerNotification(@PathVariable Long id) {
        notificationService.supprimerNotification(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/service-presidence")
    public List<Notification> getNotificationsForServicePresidence() {
        return notificationService.getNotificationsByRole("SERVICE_PRESIDENCE");
    }

    @GetMapping("/service-presidence/non-lues")
    public List<Notification> getNotificationsNonLuesForServicePresidence() {
        return notificationService.getNonLuesByRole("SERVICE_PRESIDENCE");
    }

    @GetMapping("/service-presidence/count")
    public ResponseEntity<Map<String, Long>> countNonLuesForServicePresidence() {
        long count = notificationService.countNonLuesByRole("SERVICE_PRESIDENCE");
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vp")
    public List<Notification> getNotificationsForVP() {
        return notificationService.getNotificationsByRole("VP");
    }

    @GetMapping("/vp/non-lues")
    public List<Notification> getNotificationsNonLuesForVP() {
        return notificationService.getNonLuesByRole("VP");
    }

    @GetMapping("/vp/count")
    public ResponseEntity<Map<String, Long>> countNonLuesForVP() {
        long count = notificationService.countNonLuesByRole("VP");
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/bo-presidence")
    public List<Notification> getNotificationsForBOPresidence() {
        return notificationService.getNotificationsByRole("BO_PRESIDENCE");
    }

    @GetMapping("/bo-presidence/non-lues")
    public List<Notification> getNotificationsNonLuesForBOPresidence() {
        return notificationService.getNonLuesByRole("BO_PRESIDENCE");
    }

    @GetMapping("/bo-presidence/count")
    public ResponseEntity<Map<String, Long>> countNonLuesForBOPresidence() {
        long count = notificationService.countNonLuesByRole("BO_PRESIDENCE");
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/role/{role}/tout-lire")
    public ResponseEntity<Void> marquerToutCommeLuPourRole(@PathVariable String role) {
        notificationService.marquerToutLuParRole(role.toUpperCase());
        return ResponseEntity.ok().build();
    }
}