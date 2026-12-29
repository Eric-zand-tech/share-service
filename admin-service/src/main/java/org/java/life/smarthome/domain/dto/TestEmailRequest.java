package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TestEmailRequest(
    @Email(message = "Valid recipient email is required")
    @NotBlank(message = "Recipient email is required")
    @Size(max = 150)
    String toEmail
) {}
