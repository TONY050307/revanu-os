package com.revenueos.model;

import com.revenueos.repository.BusinessRepository;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class BusinessEntityTest {

    @Autowired
    private BusinessRepository businessRepository;

    private Validator validator;

    @BeforeEach
    public void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    public void testValidBusinessPersistence() {
        Business business = new Business();
        business.setBusinessName("Test Business");
        business.setEmail("test@business.com");
        business.setIndustry("Technology");
        business.setBusinessType("LLC");
        business.setDescription("A technology company");
        business.setInstagramUsername("test_biz");
        business.setInstagramUserId("ig_123456");
        business.setInstagramConnected(true);
        business.setPhone("+1 (234) 567-8900");
        business.setWhatsappNumber("+1-234-567-8900");
        business.setAddress("123 Tech St");
        business.setCity("San Francisco");
        business.setState("CA");
        business.setCountry("USA");
        business.setPostalCode("94107");
        business.setTimezone("America/Los_Angeles");
        business.setCurrency("USD");
        business.setAiEnabled(true);
        business.setSubscriptionPlan("GROWTH");

        // Structured Business Hours
        Map<String, Business.DaySchedule> hours = new HashMap<>();
        hours.put("monday", new Business.DaySchedule(true, List.of(new Business.Shift("09:00", "17:00"))));
        hours.put("tuesday", new Business.DaySchedule(true, List.of(new Business.Shift("09:00", "17:00"))));
        hours.put("sunday", new Business.DaySchedule(false, List.of()));
        business.setBusinessHours(hours);

        // Validation should succeed
        Set<ConstraintViolation<Business>> violations = validator.validate(business);
        assertTrue(violations.isEmpty(), "There should be no validation violations");

        // Save
        Business saved = businessRepository.saveAndFlush(business);
        assertNotNull(saved.getId(), "ID should be generated");
        assertNotNull(saved.getCreatedAt(), "createdAt should be automatically set");
        assertNotNull(saved.getUpdatedAt(), "updatedAt should be automatically set");

        Business retrieved = businessRepository.findById(saved.getId()).orElse(null);
        assertNotNull(retrieved);
        assertEquals("Test Business", retrieved.getBusinessName());
        assertEquals("test@business.com", retrieved.getEmail());
        assertTrue(retrieved.getInstagramConnected());
        assertTrue(retrieved.getAiEnabled());
        assertEquals("GROWTH", retrieved.getSubscriptionPlan());

        // Verify JSON mapping for businessHours
        Map<String, Business.DaySchedule> retrievedHours = retrieved.getBusinessHours();
        assertNotNull(retrievedHours);
        assertEquals(3, retrievedHours.size());
        assertTrue(retrievedHours.get("monday").isOpen());
        assertEquals("09:00", retrievedHours.get("monday").getOpenTime());
        assertEquals("17:00", retrievedHours.get("monday").getCloseTime());
        assertFalse(retrievedHours.get("sunday").isOpen());
    }

    @Test
    public void testValidationConstraints() {
        Business business = new Business();
        // Invalid properties
        business.setBusinessName("   "); // blank
        business.setEmail("invalid-email"); // invalid email format
        business.setPhone("abc-12345"); // invalid phone format matching regex ^\+?[0-9\-\s()]+$
        business.setInstagramConnected(null); // null not allowed
        business.setAiEnabled(null); // null not allowed
        business.setSubscriptionPlan("   "); // blank

        Set<ConstraintViolation<Business>> violations = validator.validate(business);
        assertFalse(violations.isEmpty(), "Should fail validation due to invalid fields");
        
        boolean nameViolation = false;
        boolean emailViolation = false;
        boolean phoneViolation = false;
        boolean igViolation = false;
        boolean aiViolation = false;
        boolean planViolation = false;

        for (ConstraintViolation<Business> violation : violations) {
            String path = violation.getPropertyPath().toString();
            if ("businessName".equals(path)) nameViolation = true;
            if ("email".equals(path)) emailViolation = true;
            if ("phone".equals(path)) phoneViolation = true;
            if ("instagramConnected".equals(path)) igViolation = true;
            if ("aiEnabled".equals(path)) aiViolation = true;
            if ("subscriptionPlan".equals(path)) planViolation = true;
        }

        assertTrue(nameViolation, "Should validate blank businessName");
        assertTrue(emailViolation, "Should validate invalid email format");
        assertTrue(phoneViolation, "Should validate invalid phone format");
        assertTrue(igViolation, "Should validate null instagramConnected");
        assertTrue(aiViolation, "Should validate null aiEnabled");
        assertTrue(planViolation, "Should validate blank subscriptionPlan");
    }

    @Test
    public void testUniqueConstraints() {
        Business business1 = new Business();
        business1.setBusinessName("Biz 1");
        business1.setEmail("unique@biz.com");
        business1.setInstagramUserId("ig_unique");
        business1.setIndustry("Tech");
        business1.setBusinessType("LLC");
        business1.setCountry("India");
        businessRepository.saveAndFlush(business1);

        Business business2 = new Business();
        business2.setBusinessName("Biz 2");
        business2.setEmail("unique@biz.com"); // Duplicate email
        business2.setInstagramUserId("ig_other");
        business2.setIndustry("Tech");
        business2.setBusinessType("LLC");
        business2.setCountry("India");

        assertThrows(DataIntegrityViolationException.class, () -> {
            businessRepository.saveAndFlush(business2);
        }, "Saving business with duplicate email should throw DataIntegrityViolationException");
    }
}
