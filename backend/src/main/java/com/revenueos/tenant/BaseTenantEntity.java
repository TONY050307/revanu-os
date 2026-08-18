package com.revenueos.tenant;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.PrePersist;

import java.util.UUID;

@MappedSuperclass
public abstract class BaseTenantEntity {

    @Column(name = "business_id", nullable = false, updatable = false)
    private UUID businessId;

    @PrePersist
    public void prePersist() {
        UUID tenantId = TenantContext.getCurrentTenant();
        if (tenantId == null) {
            throw new IllegalStateException("Tenant context not found. Cannot persist entity without business_id.");
        }
        this.businessId = tenantId;
    }

    public UUID getBusinessId() {
        return businessId;
    }

    public void setBusinessId(UUID businessId) {
        this.businessId = businessId;
    }
}
