package com.revenueos.model;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.io.IOException;
import java.util.Map;

/**
 * JPA converter to serialize and deserialize the structured weekly business hours map
 * into a JSON string database representation with full type safety.
 */
@Converter(autoApply = true)
public class BusinessHoursConverter implements AttributeConverter<Map<String, Business.DaySchedule>, String> {

    private static final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public String convertToDatabaseColumn(Map<String, Business.DaySchedule> attribute) {
        if (attribute == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(attribute);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Error converting business hours map to JSON string", e);
        }
    }

    @Override
    public Map<String, Business.DaySchedule> convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.trim().isEmpty()) {
            return null;
        }
        try {
            return objectMapper.readValue(dbData, new TypeReference<Map<String, Business.DaySchedule>>() {});
        } catch (IOException e) {
            throw new IllegalArgumentException("Error parsing JSON string to business hours map", e);
        }
    }
}
