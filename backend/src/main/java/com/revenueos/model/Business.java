package com.revenueos.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Entity representing a Business (Tenant) in the Revenue OS platform.
 * This entity serves as the root tenant for the multi-tenant SaaS architecture.
 *
 * NOTE: Sensitive authentication tokens, API credentials, and passwords must NOT
 * be stored in this table. They should reside in separate security-scoped tables.
 */
@Entity
@Table(name = "businesses")
public class Business {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @NotBlank(message = "Business name is required")
    @Size(max = 255, message = "Business name must be under 255 characters")
    @Column(name = "business_name", nullable = false)
    private String businessName;

    @NotBlank(message = "Industry is required")
    @Size(max = 100, message = "Industry name must be under 100 characters")
    @Column(name = "industry", nullable = false)
    private String industry;

    @NotBlank(message = "Business type is required")
    @Size(max = 50, message = "Business type must be under 50 characters")
    @Column(name = "business_type", nullable = false)
    private String businessType;

    @Size(max = 1000, message = "Description must be under 1000 characters")
    @Column(name = "description", length = 1000)
    private String description;

    @Pattern(regexp = "^[a-zA-Z0-9_.]*$", message = "Instagram username can only contain letters, numbers, underscores, and periods")
    @Size(max = 30, message = "Instagram username must be under 30 characters")
    @Column(name = "instagram_username")
    private String instagramUsername;

    @Size(max = 100, message = "Instagram User ID must be under 100 characters")
    @Column(name = "instagram_user_id", unique = true)
    private String instagramUserId;

    @NotNull(message = "Instagram connection status is required")
    @Column(name = "instagram_connected", nullable = false)
    private Boolean instagramConnected = false;

    @Pattern(regexp = "^\\+?[0-9\\-\\s()]+$", message = "Invalid phone number format")
    @Size(max = 30, message = "Phone number must be under 30 characters")
    @Column(name = "phone")
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Size(max = 255, message = "Email must be under 255 characters")
    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Pattern(regexp = "^\\+?[0-9\\-\\s()]+$", message = "Invalid WhatsApp number format")
    @Size(max = 30, message = "WhatsApp number must be under 30 characters")
    @Column(name = "whatsapp_number")
    private String whatsappNumber;

    @Size(max = 255, message = "Address must be under 255 characters")
    @Column(name = "address")
    private String address;

    @Size(max = 100, message = "City must be under 100 characters")
    @Column(name = "city")
    private String city;

    @Size(max = 100, message = "State must be under 100 characters")
    @Column(name = "state")
    private String state;

    @NotBlank(message = "Country is required")
    @Size(max = 100, message = "Country must be under 100 characters")
    @Column(name = "country", nullable = false)
    private String country;

    @Pattern(regexp = "^[a-zA-Z0-9\\-\\s]{3,10}$", message = "Invalid postal code format")
    @Size(max = 20, message = "Postal code must be under 20 characters")
    @Column(name = "postal_code")
    private String postalCode;

    @Convert(converter = BusinessHoursConverter.class)
    @Column(name = "business_hours", columnDefinition = "text")
    private Map<String, DaySchedule> businessHours;

    @Size(max = 100, message = "Timezone must be under 100 characters")
    @Column(name = "timezone")
    private String timezone;

    @Size(max = 10, message = "Currency must be under 10 characters")
    @Column(name = "currency")
    private String currency;

    @NotNull(message = "AI enabled status is required")
    @Column(name = "ai_enabled", nullable = false)
    private Boolean aiEnabled = false;

    @NotBlank(message = "Subscription plan is required")
    @Size(max = 50, message = "Subscription plan must be under 50 characters")
    @Column(name = "subscription_plan", nullable = false)
    private String subscriptionPlan = "FREE";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    // Constructors
    public Business() {
    }

    public Business(UUID id, String businessName, String email, String subscriptionPlan) {
        this.id = id;
        this.businessName = businessName;
        this.email = email;
        this.subscriptionPlan = (subscriptionPlan != null) ? subscriptionPlan : "FREE";
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getBusinessName() {
        return businessName;
    }

    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public String getIndustry() {
        return industry;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public String getBusinessType() {
        return businessType;
    }

    public void setBusinessType(String businessType) {
        this.businessType = businessType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getInstagramUsername() {
        return instagramUsername;
    }

    public void setInstagramUsername(String instagramUsername) {
        this.instagramUsername = instagramUsername;
    }

    public String getInstagramUserId() {
        return instagramUserId;
    }

    public void setInstagramUserId(String instagramUserId) {
        this.instagramUserId = instagramUserId;
    }

    public Boolean getInstagramConnected() {
        return instagramConnected;
    }

    public void setInstagramConnected(Boolean instagramConnected) {
        this.instagramConnected = instagramConnected;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getWhatsappNumber() {
        return whatsappNumber;
    }

    public void setWhatsappNumber(String whatsappNumber) {
        this.whatsappNumber = whatsappNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getPostalCode() {
        return postalCode;
    }

    public void setPostalCode(String postalCode) {
        this.postalCode = postalCode;
    }

    public Map<String, DaySchedule> getBusinessHours() {
        return businessHours;
    }

    public void setBusinessHours(Map<String, DaySchedule> businessHours) {
        this.businessHours = businessHours;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public Boolean getAiEnabled() {
        return aiEnabled;
    }

    public void setAiEnabled(Boolean aiEnabled) {
        this.aiEnabled = aiEnabled;
    }

    public String getSubscriptionPlan() {
        return subscriptionPlan;
    }

    public void setSubscriptionPlan(String subscriptionPlan) {
        this.subscriptionPlan = subscriptionPlan;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    /**
     * Inner class representing the schedule for a single day.
     * Supports multiple shifts/intervals to allow multiple shifts in the future.
     */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DaySchedule {
        private boolean open;
        private List<Shift> shifts;

        public DaySchedule() {
        }

        public DaySchedule(boolean open, List<Shift> shifts) {
            this.open = open;
            this.shifts = shifts;
        }

        public boolean isOpen() {
            return open;
        }

        public void setOpen(boolean open) {
            this.open = open;
        }

        public List<Shift> getShifts() {
            return shifts;
        }

        public void setShifts(List<Shift> shifts) {
            this.shifts = shifts;
        }

        @JsonIgnore
        public String getOpenTime() {
            return (shifts != null && !shifts.isEmpty()) ? shifts.get(0).getOpenTime() : null;
        }

        @JsonIgnore
        public String getCloseTime() {
            return (shifts != null && !shifts.isEmpty()) ? shifts.get(0).getCloseTime() : null;
        }
    }

    /**
     * Represents a single operating shift/interval.
     */
    public static class Shift {
        private String openTime;  // "HH:mm"
        private String closeTime; // "HH:mm"

        public Shift() {
        }

        public Shift(String openTime, String closeTime) {
            this.openTime = openTime;
            this.closeTime = closeTime;
        }

        public String getOpenTime() {
            return openTime;
        }

        public void setOpenTime(String openTime) {
            this.openTime = openTime;
        }

        public String getCloseTime() {
            return closeTime;
        }

        public void setCloseTime(String closeTime) {
            this.closeTime = closeTime;
        }
    }
}
