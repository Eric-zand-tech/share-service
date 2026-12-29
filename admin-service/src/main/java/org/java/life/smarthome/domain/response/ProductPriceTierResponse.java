package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.enums.CurrencyCode;

import java.math.BigDecimal;

/**
 * SKU 批次阶梯采购价响应模型。
 */
public record ProductPriceTierResponse(
    Long id,
    Integer minQty,
    Integer maxQty,
    BigDecimal unitPrice,
    CurrencyCode currency
) {}
