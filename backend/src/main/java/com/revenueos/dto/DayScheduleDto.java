package com.revenueos.dto;

import jakarta.validation.Valid;
import java.util.List;

/**
 * Data Transfer Object representing the schedule for a single business day.
 */
public class DayScheduleDto {

    private boolean open;

    @Valid
    private List<ShiftDto> shifts;

    // Constructors
    public DayScheduleDto() {
    }

    public DayScheduleDto(boolean open, List<ShiftDto> shifts) {
        this.open = open;
        this.shifts = shifts;
    }

    // Getters and Setters
    public boolean isOpen() {
        return open;
    }

    public void setOpen(boolean open) {
        this.open = open;
    }

    public List<ShiftDto> getShifts() {
        return shifts;
    }

    public void setShifts(List<ShiftDto> shifts) {
        this.shifts = shifts;
    }

    // Convenience helpers for single-shift settings and backward compatibility
    public String getOpenTime() {
        return (shifts != null && !shifts.isEmpty()) ? shifts.get(0).getOpenTime() : null;
    }

    public String getCloseTime() {
        return (shifts != null && !shifts.isEmpty()) ? shifts.get(0).getCloseTime() : null;
    }
}
