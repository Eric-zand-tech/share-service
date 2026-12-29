package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.*;

import java.util.List;

/**
 * 前台客户多选产品发送采购询价邮件请求参数（无需 inquiry 表，直接发送邮件并记入 mail_record）。
 */
public record SendProductInquiryEmailRequest(
    @NotEmpty(message = "Please select at least one product")
    List<@NotNull Long> productIds,

    @Positive(message = "Estimated quantity must be greater than 0")
    Integer estimatedQuantity,

    @Size(max = 160)
    String companyName,

    @NotBlank(message = "Contact name is required")
    @Size(max = 120)
    String contactName,

    @Email(message = "Valid email address is required")
    @NotBlank(message = "Email is required")
    @Size(max = 255)
    String email,

    @Size(max = 64)
    String country,

    @NotBlank(message = "Message is required")
    @Size(max = 2000)
    String message
) {}
