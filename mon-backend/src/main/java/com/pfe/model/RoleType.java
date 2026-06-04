package com.pfe.model;
public enum RoleType {
    ADMIN("ADMIN"),
    BO_ETABLISSEMENT("BO_ETABLISSEMENT"),
    RESPONSABLE_PRESIDENCE("RESPONSABLE_PRESIDENCE"),
    VICE_PRESIDENT("VICE_PRESIDENT"),
    BO_PRESIDENCE("BO_PRESIDENCE"),
    ADMIN_LOWERCASE("admin");  // Ajout pour accepter "admin" en minuscules

    private final String value;

    RoleType(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }

    public static RoleType fromValue(String value) {
        for (RoleType role : RoleType.values()) {
            if (role.value.equalsIgnoreCase(value)) {
                return role;
            }
        }
        throw new IllegalArgumentException("Unknown role: " + value);
    }
}