package com.revenueos.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.revenueos.dto.BusinessRequest;
import com.revenueos.dto.DayScheduleDto;
import com.revenueos.dto.ShiftDto;
import com.revenueos.model.Business;
import com.revenueos.repository.BusinessRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class BusinessControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private BusinessRepository businessRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    public void setUp() {
        businessRepository.deleteAll();
    }

    @Test
    public void testCreateBusinessSuccess() throws Exception {
        BusinessRequest request = new BusinessRequest("Controller Biz", "controller@biz.com");
        request.setIndustry("Consulting");
        request.setBusinessType("LLC");
        request.setPhone("+1234567890");
        request.setWhatsappNumber("+1234567890");
        request.setInstagramConnected(false); // Should be false initially
        request.setInstagramUsername("ig_controller_username");
        request.setCountry("India");
        request.setAiEnabled(true);
        request.setSubscriptionPlan("ENTERPRISE");

        Map<String, DayScheduleDto> hours = new HashMap<>();
        hours.put("monday", new DayScheduleDto(true, List.of(new ShiftDto("08:00", "18:00"))));
        request.setBusinessHours(hours);

        mockMvc.perform(post("/api/businesses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.businessName", is("Controller Biz")))
                .andExpect(jsonPath("$.email", is("controller@biz.com")))
                .andExpect(jsonPath("$.industry", is("Consulting")))
                .andExpect(jsonPath("$.instagramConnected", is(false))) // Segregated Instagram OAuth
                .andExpect(jsonPath("$.businessHours.monday.open", is(true)))
                .andExpect(jsonPath("$.businessHours.monday.openTime", is("08:00")))
                .andExpect(jsonPath("$.createdAt", notNullValue()))
                .andExpect(jsonPath("$.updatedAt", notNullValue()));
    }

    @Test
    public void testCreateBusinessValidationFailure() throws Exception {
        BusinessRequest request = new BusinessRequest("", "invalid-email"); // Blank name, invalid email
        request.setPhone("invalid-phone-format-abc");
        // Missing required industry, businessType, and country

        mockMvc.perform(post("/api/businesses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.businessName", notNullValue()))
                .andExpect(jsonPath("$.email", notNullValue()))
                .andExpect(jsonPath("$.industry", notNullValue()))
                .andExpect(jsonPath("$.businessType", notNullValue()))
                .andExpect(jsonPath("$.country", notNullValue()));
    }

    @Test
    public void testCreateBusinessInvalidHours() throws Exception {
        BusinessRequest request = new BusinessRequest("Invalid Hours Biz", "hours@biz.com");
        request.setIndustry("Consulting");
        request.setBusinessType("LLC");
        request.setCountry("India");
        request.setSubscriptionPlan("FREE");

        Map<String, DayScheduleDto> hours = new HashMap<>();
        hours.put("monday", new DayScheduleDto(true, List.of(new ShiftDto("18:00", "08:00")))); // Open time after close time
        request.setBusinessHours(hours);

        mockMvc.perform(post("/api/businesses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("Opening time must be before closing time")));
    }

    @Test
    public void testCreateBusinessDuplicateEmail() throws Exception {
        // Save first business
        Business existing = new Business();
        existing.setBusinessName("Existing");
        existing.setEmail("duplicate@biz.com");
        existing.setIndustry("Tech");
        existing.setBusinessType("LLC");
        existing.setCountry("India");
        existing.setSubscriptionPlan("FREE");
        businessRepository.saveAndFlush(existing);

        // Attempt to create second with same email
        BusinessRequest request = new BusinessRequest("New Biz", "duplicate@biz.com");
        request.setIndustry("Tech");
        request.setBusinessType("LLC");
        request.setCountry("India");

        mockMvc.perform(post("/api/businesses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("already registered")));
    }

    @Test
    public void testGetBusinessSuccess() throws Exception {
        Business business = new Business();
        business.setBusinessName("Get Biz");
        business.setEmail("get@biz.com");
        business.setIndustry("Tech");
        business.setBusinessType("LLC");
        business.setCountry("India");
        business.setSubscriptionPlan("FREE");
        Business saved = businessRepository.saveAndFlush(business);

        // Access with proper X-Business-ID header matching the ID (Authorized tenant)
        mockMvc.perform(get("/api/businesses/" + saved.getId())
                .header("X-Business-ID", saved.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(saved.getId().toString())))
                .andExpect(jsonPath("$.businessName", is("Get Biz")))
                .andExpect(jsonPath("$.email", is("get@biz.com")));
    }

    @Test
    public void testGetBusinessUnauthorizedMissingHeader() throws Exception {
        Business business = new Business();
        business.setBusinessName("Get Biz");
        business.setEmail("get@biz.com");
        business.setIndustry("Tech");
        business.setBusinessType("LLC");
        business.setCountry("India");
        business.setSubscriptionPlan("FREE");
        Business saved = businessRepository.saveAndFlush(business);

        // Access without any header (Unauthorized access)
        mockMvc.perform(get("/api/businesses/" + saved.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error", containsString("No authenticated tenant context")));
    }

    @Test
    public void testGetBusinessCrossTenantAccessDenied() throws Exception {
        Business business = new Business();
        business.setBusinessName("Get Biz");
        business.setEmail("get@biz.com");
        business.setIndustry("Tech");
        business.setBusinessType("LLC");
        business.setCountry("India");
        business.setSubscriptionPlan("FREE");
        Business saved = businessRepository.saveAndFlush(business);

        UUID attackerTenantId = UUID.randomUUID();

        // Access with mismatched X-Business-ID header (Cross-tenant access prevention)
        mockMvc.perform(get("/api/businesses/" + saved.getId())
                .header("X-Business-ID", attackerTenantId.toString()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error", containsString("Mismatched tenant context")));
    }

    @Test
    public void testUpdateBusinessSuccess() throws Exception {
        Business business = new Business();
        business.setBusinessName("Old Name");
        business.setEmail("old@email.com");
        business.setIndustry("Tech");
        business.setBusinessType("LLC");
        business.setCountry("India");
        business.setSubscriptionPlan("FREE");
        Business saved = businessRepository.saveAndFlush(business);

        BusinessRequest request = new BusinessRequest("Updated Name", "new@email.com");
        request.setIndustry("Services");
        request.setBusinessType("LLC");
        request.setCountry("India");

        mockMvc.perform(put("/api/businesses/" + saved.getId())
                .header("X-Business-ID", saved.getId().toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(saved.getId().toString())))
                .andExpect(jsonPath("$.businessName", is("Updated Name")))
                .andExpect(jsonPath("$.email", is("new@email.com")))
                .andExpect(jsonPath("$.industry", is("Services")));
    }

    @Test
    public void testUpdateBusinessCrossTenantAccessDenied() throws Exception {
        Business business = new Business();
        business.setBusinessName("Old Name");
        business.setEmail("old@email.com");
        business.setIndustry("Tech");
        business.setBusinessType("LLC");
        business.setCountry("India");
        business.setSubscriptionPlan("FREE");
        Business saved = businessRepository.saveAndFlush(business);

        BusinessRequest request = new BusinessRequest("Updated Name", "new@email.com");
        request.setIndustry("Services");
        request.setBusinessType("LLC");
        request.setCountry("India");

        UUID attackerTenantId = UUID.randomUUID();

        mockMvc.perform(put("/api/businesses/" + saved.getId())
                .header("X-Business-ID", attackerTenantId.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error", containsString("Mismatched tenant context")));
    }

    @Test
    public void testDeleteBusinessSuccess() throws Exception {
        Business business = new Business();
        business.setBusinessName("To Delete");
        business.setEmail("delete@biz.com");
        business.setIndustry("Tech");
        business.setBusinessType("LLC");
        business.setCountry("India");
        business.setSubscriptionPlan("FREE");
        Business saved = businessRepository.saveAndFlush(business);

        mockMvc.perform(delete("/api/businesses/" + saved.getId())
                .header("X-Business-ID", saved.getId().toString()))
                .andExpect(status().isNoContent());

        // Verify it was actually deleted from DB
        assertFalse(businessRepository.existsById(saved.getId()));
    }
}
