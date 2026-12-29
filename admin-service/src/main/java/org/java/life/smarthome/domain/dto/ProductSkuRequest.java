package org.java.life.smarthome.domain.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * 商品 SKU 请求参数（仅维护 skuCode 与排序，内嵌该 SKU 的多级起订量与阶梯单价）。
 */
public record ProductSkuRequest(
    Long id,

    @NotBlank(message = "SKU code is required")
    @Size(max = 64, message = "SKU code must be at most 64 characters")
    String skuCode,

    @PositiveOrZero(message = "Sort order must be 0 or greater")
    Integer sortOrder,

    List<@Valid PriceTierRequest> priceTiers
) {}
