package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CertificationUpsertRequest(
    @NotBlank(message = "Certification name is required")
    @Size(max = 64, message = "Certification name must be at most 64 characters")
    String name,

    @NotBlank(message = "Certification full name is required")
    @Size(max = 200, message = "Certification full name must be at most 200 characters")
    String fullName,

    @Size(max = 120, message = "Certificate number must be at most 120 characters")
    String certificateNo
) {}
