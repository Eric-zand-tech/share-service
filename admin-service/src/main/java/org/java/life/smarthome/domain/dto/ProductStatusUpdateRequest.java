package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.NotNull;
import org.java.life.smarthome.enums.ProductStatus;

/**
 * 商品上下架状态快速变更请求参数。
 */
public record ProductStatusUpdateRequest(
    @NotNull(message = "Product status is required")
    ProductStatus status
) {}
