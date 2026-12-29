package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.java.life.smarthome.enums.CurrencyCode;

import java.math.BigDecimal;

/**
 * SKU 批次阶梯采购价请求参数。
 */
public record PriceTierRequest(
    @NotNull(message = "Minimum quantity is required")
    @Positive(message = "Minimum quantity must be greater than 0")
    Integer minQty,

    @Positive(message = "Maximum quantity must be greater than 0")
    Integer maxQty,

    @NotNull(message = "Unit price is required")
    @DecimalMin(value = "0.01", message = "Unit price must be at least 0.01")
    BigDecimal unitPrice,

    CurrencyCode currency
) {}
