package com.pfe.converter;

import com.pfe.model.StatutDiplome;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatutDiplomeConverter implements AttributeConverter<StatutDiplome, String> {

    @Override
    public String convertToDatabaseColumn(StatutDiplome statut) {
        if (statut == null) return null;

        // On récupère le nom du statut (ex: "RECU_BO_PRESIDENCE")
        String fullValue = statut.name();

        // On le tronque manuellement à 10 ou 15 caractères
        // (selon la taille réelle de ta colonne en base)
        int maxLength = 10;
        return fullValue.length() > maxLength ? fullValue.substring(0, maxLength) : fullValue;
    }

    @Override
    public StatutDiplome convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;

        // Attention : Comme on a tronqué la valeur, on ne peut pas faire de "valueOf" direct.
        // On doit comparer avec les débuts de noms des enums.
        for (StatutDiplome s : StatutDiplome.values()) {
            String shortName = s.name().length() > 10 ? s.name().substring(0, 10) : s.name();
            if (shortName.equals(dbData)) {
                return s;
            }
        }
        return null;
    }
}