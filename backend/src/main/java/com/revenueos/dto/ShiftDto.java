package com.revenueos.dto;

import jakarta.validation.constraints.Pattern;

/**
 * Data Transfer Object representing a specific shift time window.
 */
public class ShiftDto {

    @Pattern(regexp = "^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$", message = "Invalid open time format. Must be HH:mm")
    private String openTime;

    @Pattern(regexp = "^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$", message = "Invalid close time format. Must be HH:mm")
    private String closeTime;

    // Constructors
    public ShiftDto() {
    }

    public ShiftDto(String openTime, String closeTime) {
        this.openTime = openTime;
        this.closeTime = closeTime;
    }

    // Getters and Setters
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
