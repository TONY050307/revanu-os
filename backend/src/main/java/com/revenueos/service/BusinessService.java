package com.revenueos.service;

import com.revenueos.dto.BusinessRequest;
import com.revenueos.dto.BusinessResponse;
import com.revenueos.dto.DayScheduleDto;
import com.revenueos.dto.ShiftDto;
import com.revenueos.model.Business;
import com.revenueos.repository.BusinessRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class BusinessService {

    private final BusinessRepository businessRepository;

    @Autowired
    public BusinessService(BusinessRepository businessRepository) {
        this.businessRepository = businessRepository;
    }

    @Transactional
    public BusinessResponse createBusiness(BusinessRequest request) {
        if (businessRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("A business with email '" + request.getEmail() + "' is already registered.");
        }

        validateBusinessHours(request.getBusinessHours());

        Business business = mapToEntity(request);
        Business saved = businessRepository.saveAndFlush(business);
        return mapToResponse(saved);
    }

    public BusinessResponse getBusiness(UUID id) {
        Business business = businessRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Business with ID '" + id + "' not found."));
        return mapToResponse(business);
    }

    @Transactional
    public BusinessResponse updateBusiness(UUID id, BusinessRequest request) {
        Business business = businessRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Business with ID '" + id + "' not found."));

        // Check unique email constraint if email changes
        if (!business.getEmail().equalsIgnoreCase(request.getEmail()) &&
                businessRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("A business with email '" + request.getEmail() + "' is already registered.");
        }

        // Check unique instagramUserId constraint if ID changes
        if (request.getInstagramUserId() != null && !request.getInstagramUserId().equals(business.getInstagramUserId())) {
            Business other = businessRepository.findAll().stream()
                    .filter(b -> request.getInstagramUserId().equals(b.getInstagramUserId()) && !b.getId().equals(id))
                    .findFirst()
                    .orElse(null);
            if (other != null) {
                throw new IllegalArgumentException("An account with Instagram User ID '" + request.getInstagramUserId() + "' is already connected to another business.");
            }
        }

        validateBusinessHours(request.getBusinessHours());

        updateEntityFromRequest(request, business);
        Business updated = businessRepository.saveAndFlush(business);
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteBusiness(UUID id) {
        if (!businessRepository.existsById(id)) {
            throw new EntityNotFoundException("Business with ID '" + id + "' not found.");
        }
        businessRepository.deleteById(id);
    }

    // Old helper method in case internal services refer to the raw entity by ID
    public Business getBusinessById(UUID id) {
        return businessRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Business with ID '" + id + "' not found."));
    }

    // Business Hours Validator
    private void validateBusinessHours(Map<String, DayScheduleDto> hours) {
        if (hours == null) {
            return;
        }
        for (Map.Entry<String, DayScheduleDto> entry : hours.entrySet()) {
            String day = entry.getKey();
            DayScheduleDto sched = entry.getValue();
            if (sched != null && sched.isOpen()) {
                if (sched.getShifts() == null || sched.getShifts().isEmpty()) {
                    throw new IllegalArgumentException("Operating hours shifts list cannot be empty for open day: " + day);
                }
                for (ShiftDto shift : sched.getShifts()) {
                    if (shift.getOpenTime() == null || shift.getCloseTime() == null) {
                        throw new IllegalArgumentException("Opening and closing times must not be null for day: " + day);
                    }
                    if (shift.getOpenTime().compareTo(shift.getCloseTime()) >= 0) {
                        throw new IllegalArgumentException("Opening time must be before closing time for day: " + day);
                    }
                }
            }
        }
    }

    // Mappers
    private Business mapToEntity(BusinessRequest request) {
        Business business = new Business();
        business.setBusinessName(request.getBusinessName());
        business.setIndustry(request.getIndustry());
        business.setBusinessType(request.getBusinessType());
        business.setDescription(request.getDescription());
        business.setInstagramUsername(request.getInstagramUsername());
        business.setInstagramUserId(request.getInstagramUserId());
        business.setInstagramConnected(request.getInstagramConnected() != null ? request.getInstagramConnected() : false);
        business.setPhone(request.getPhone());
        business.setEmail(request.getEmail());
        business.setWhatsappNumber(request.getWhatsappNumber());
        business.setAddress(request.getAddress());
        business.setCity(request.getCity());
        business.setState(request.getState());
        business.setCountry(request.getCountry());
        business.setPostalCode(request.getPostalCode());
        business.setBusinessHours(mapToEntityHours(request.getBusinessHours()));
        business.setTimezone(request.getTimezone());
        business.setCurrency(request.getCurrency());
        business.setAiEnabled(request.getAiEnabled() != null ? request.getAiEnabled() : false);
        business.setSubscriptionPlan(request.getSubscriptionPlan() != null ? request.getSubscriptionPlan() : "FREE");
        return business;
    }

    private void updateEntityFromRequest(BusinessRequest request, Business business) {
        business.setBusinessName(request.getBusinessName());
        business.setIndustry(request.getIndustry());
        business.setBusinessType(request.getBusinessType());
        business.setDescription(request.getDescription());
        business.setInstagramUsername(request.getInstagramUsername());
        business.setInstagramUserId(request.getInstagramUserId());
        business.setInstagramConnected(request.getInstagramConnected() != null ? request.getInstagramConnected() : false);
        business.setPhone(request.getPhone());
        business.setEmail(request.getEmail());
        business.setWhatsappNumber(request.getWhatsappNumber());
        business.setAddress(request.getAddress());
        business.setCity(request.getCity());
        business.setState(request.getState());
        business.setCountry(request.getCountry());
        business.setPostalCode(request.getPostalCode());
        business.setBusinessHours(mapToEntityHours(request.getBusinessHours()));
        business.setTimezone(request.getTimezone());
        business.setCurrency(request.getCurrency());
        business.setAiEnabled(request.getAiEnabled() != null ? request.getAiEnabled() : false);
        business.setSubscriptionPlan(request.getSubscriptionPlan() != null ? request.getSubscriptionPlan() : "FREE");
    }

    private BusinessResponse mapToResponse(Business business) {
        BusinessResponse response = new BusinessResponse();
        response.setId(business.getId());
        response.setBusinessName(business.getBusinessName());
        response.setIndustry(business.getIndustry());
        response.setBusinessType(business.getBusinessType());
        response.setDescription(business.getDescription());
        response.setInstagramUsername(business.getInstagramUsername());
        response.setInstagramUserId(business.getInstagramUserId());
        response.setInstagramConnected(business.getInstagramConnected());
        response.setPhone(business.getPhone());
        response.setEmail(business.getEmail());
        response.setWhatsappNumber(business.getWhatsappNumber());
        response.setAddress(business.getAddress());
        response.setCity(business.getCity());
        response.setState(business.getState());
        response.setCountry(business.getCountry());
        response.setPostalCode(business.getPostalCode());
        response.setBusinessHours(mapToDtoHours(business.getBusinessHours()));
        response.setTimezone(business.getTimezone());
        response.setCurrency(business.getCurrency());
        response.setAiEnabled(business.getAiEnabled());
        response.setSubscriptionPlan(business.getSubscriptionPlan());
        response.setCreatedAt(business.getCreatedAt());
        response.setUpdatedAt(business.getUpdatedAt());
        return response;
    }

    private Map<String, Business.DaySchedule> mapToEntityHours(Map<String, DayScheduleDto> dtoHours) {
        if (dtoHours == null) {
            return null;
        }
        Map<String, Business.DaySchedule> entityHours = new HashMap<>();
        for (Map.Entry<String, DayScheduleDto> entry : dtoHours.entrySet()) {
            DayScheduleDto dto = entry.getValue();
            if (dto != null) {
                java.util.List<Business.Shift> shifts = null;
                if (dto.getShifts() != null) {
                    shifts = dto.getShifts().stream()
                            .map(s -> new Business.Shift(s.getOpenTime(), s.getCloseTime()))
                            .toList();
                }
                entityHours.put(entry.getKey(), new Business.DaySchedule(dto.isOpen(), shifts));
            }
        }
        return entityHours;
    }

    private Map<String, DayScheduleDto> mapToDtoHours(Map<String, Business.DaySchedule> entityHours) {
        if (entityHours == null) {
            return null;
        }
        Map<String, DayScheduleDto> dtoHours = new HashMap<>();
        for (Map.Entry<String, Business.DaySchedule> entry : entityHours.entrySet()) {
            Business.DaySchedule entity = entry.getValue();
            if (entity != null) {
                java.util.List<ShiftDto> shifts = null;
                if (entity.getShifts() != null) {
                    shifts = entity.getShifts().stream()
                            .map(s -> new ShiftDto(s.getOpenTime(), s.getCloseTime()))
                            .toList();
                }
                dtoHours.put(entry.getKey(), new DayScheduleDto(entity.isOpen(), shifts));
            }
        }
        return dtoHours;
    }
}
