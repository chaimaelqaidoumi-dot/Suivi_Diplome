package com.pfe.model;

public enum StatutDiplome {

    DEPOSE_ETABLISSEMENT("DEPOSE_ETABLISSEMENT", "Déposé par l'établissement"),
    RECU_PRESIDENCE("RECU_PRESIDENCE", "Reçu à la présidence"),
    VALIDE("VALIDE", "Validé par le service présidence"),
    INCOMPLET("INCOMPLET", "Incomplet - à corriger"),
    SIGNE_VP("SIGNE_VP", "Signé par le Vice-Président"),
    SIGNE_PRESIDENT("SIGNE_PRESIDENT", "Signé par le Président"),
    EN_ATTENTE_SIGNATURE("EN_ATTENTE_SIGNATURE", "En attente de signature de la Présidence"),  // ← AJOUTER CETTE LIGNE
    ARCHIVE("ARCHIVE", "Archivé");

    private final String code;
    private final String libelle;

    StatutDiplome(String code, String libelle) {
        this.code = code;
        this.libelle = libelle;
    }

    public String getCode() {
        return code;
    }

    public String getLibelle() {
        return libelle;
    }
}