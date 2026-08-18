package com.revenueos.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.Map;

/**
 * Data Transfer Object representing a request to create or update a Business.
 */
public class BusinessRequest {

    @NotBlank(message = "Business name is required")
    @Size(max = 255, message = "Business name must be under 255 characters")
    private String businessName;

    @NotBlank(message = "Industry is required")
    @Size(max = 100, message = "Industry name must be under 100 characters")
    private String industry;

    @NotBlank(message = "Business type is required")
    @Size(max = 50, message = "Business type must be under 50 characters")
    private String businessType;

    @Size(max = 1000, message = "Description must be under 1000 characters")
    private String description;

    @Pattern(regexp = "^[a-zA-Z0-9_.]*$", message = "Instagram username can only contain letters, numbers, underscores, and periods")
    @Size(max = 30, message = "Instagram username must be under 30 characters")
    private String instagramUsername;

    @Size(max = 100, message = "Instagram User ID must be under 100 characters")
    private String instagramUserId;

    private Boolean instagramConnected = false;

    @Pattern(regexp = "^\\+?[0-9\\-\\s()]+$", message = "Invalid phone number format")
    @Size(max = 30, message = "Phone number must be under 30 characters")
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Size(max = 255, message = "Email must be under 255 characters")
    private String email;

    @Pattern(regexp = "^\\+?[0-9\\-\\s()]+$", message = "Invalid WhatsApp number format")
    @Size(max = 30, message = "WhatsApp number must be under 30 characters")
    private String whatsappNumber;

    @Size(max = 255, message = "Address must be under 255 characters")
    private String address;

    @Size(max = 100, message = "City must be under 100 characters")
    private String city;

    @Size(max = 100, message = "State must be under 100 characters")
    private String state;

    @NotBlank(message = "Country is required")
    @Size(max = 100, message = "Country must be under 100 characters")
    private String country;

    @Pattern(regexp = "^[a-zA-Z0-9\\-\\s]{3,10}$", message = "Invalid postal code format")
    @Size(max = 20, message = "Postal code must be under 20 characters")
    private String postalCode;

    @Valid
    private Map<String, DayScheduleDto> businessHours;

    @Size(max = 100, message = "Timezone must be under 100 characters")
    private String timezone;

    @Size(max = 10, message = "Currency must be under 10 characters")
    private String currency;

    private Boolean aiEnabled = false;

    @Size(max = 50, message = "Subscription plan must be under 50 characters")
    private String subscriptionPlan = "FREE";

    // Constructors
    public BusinessRequest() {
    }

    public BusinessRequest(String businessName, String email) {
        this.businessName = businessName;
        this.email = email;
    }

    // Getters and Setters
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

    public Map<String, DayScheduleDto> getBusinessHours() {
        return businessHours;
    }

    public void setBusinessHours(Map<String, DayScheduleDto> businessHours) {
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
}
