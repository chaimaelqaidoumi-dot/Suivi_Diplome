package com.pfe.model;

public enum StatutDiplome {

    // 1. FLUX ALLER : Dépôt et Transmissions initiales
    DEPOSE_ETABLISSEMENT( "DEPOSE_ETABLISSEMENT", "Déposé par l'établissement (BO Etab)"),

    // 🟢 AJOUT 1 : Le BO Présidence a reçu le pli physique et lui attribue son N° d'arrivée
    RECU_BO_PRESIDENCE("RECU_BO_PRESIDENCE", "Enregistré au Bureau d'Ordre Présidence"),

    // 🟢 AJOUT 2 : Le Service Présidence a pris le dossier en main pour l'étudier
    EN_VERIFICATION("EN_VERIFICATION", "En cours de vérification au Service Présidence"),

    EN_VALIDATION("EN_VALIDATION", "En cours de vérification au Service Présidence"),

    // 2. ÉVALUATION : Décisions du Service Présidence
    VALIDE("VALIDE", "Validé par le service présidence"),
    INCOMPLET("INCOMPLET", "Incomplet - renvoyé pour correction"),

    // 🟢 AJOUT 3 : L'établissement a rechuté le document corrigé (permet au BO d'identifier les corrections)
    CORRIGE_ETABLISSEMENT("CORRIGE_ETABLISSEMENT", "Corrigé par l'établissement - En attente de réévaluation"),

    // 3. SIGNATURES : Parcours des autorités (Manuel)
    EN_ATTENTE_SIGNATURE("EN_ATTENTE_SIGNATURE", "En attente de signature de la Présidence"),
    SIGNE_VP("SIGNE_VP", "Signé par le Vice-Président"),
    SIGNE_PRESIDENT("SIGNE_PRESIDENT", "Signé par le Président"),

    // 4. FLUX RETOUR & CLÔTURE
    // 🟢 AJOUT 4 : Les signatures sont prêtes, le diplôme redescend au BO Présidence pour le retour
    RETOUR_BO_PRESIDENCE("RETOUR_BO_PRESIDENCE", "Transmis au Bureau d'Ordre pour envoi de retour"),

    ARCHIVE("ARCHIVE", "Archivé à la Présidence et renvoyé à l'établissement");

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

    // Méthode pour retrouver l'enum depuis le code
    public static StatutDiplome fromCode(String code) {
        for (StatutDiplome s : StatutDiplome.values()) {
            if (s.code.equals(code)) return s;
        }
        return null;
    }
}