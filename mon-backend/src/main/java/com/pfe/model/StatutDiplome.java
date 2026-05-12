package com.pfe.model; // Vérifiez que le package correspond bien au vôtre

public enum StatutDiplome {



    EN_ATTENTE_BO,
    RECU_BUREAU_ORDRE,
    VALIDE, ACTIF,  EN_ATTENTE,
    SIGNE_VICE_PRESIDENT,
    SIGNE_PRESIDENCE,
    ARCHIVE,  // Terminé et envoyé à l'établissement



    BROUILLON,
    EN_ATTENTE_VERIFICATION, // Envoyé à la présidence
    VALIDE_PRESIDENCE,       // Validé par le responsable de zone
    INCOMPLET,              // Renvoyé au BO pour correction
    SIGNE_VP, ARCHIVE_ET_RETOURNE,               // Signé par le Vice-Président



    }