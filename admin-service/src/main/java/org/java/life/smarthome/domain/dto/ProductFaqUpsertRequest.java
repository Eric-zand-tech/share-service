package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 新增或更新商品 FAQ 请求参数。
 */
public record ProductFaqUpsertRequest(
    @NotNull(message = "Product ID is required")
    Long productId,

    @NotBlank(message = "Question is required")
    @Size(max = 300, message = "Question must be at most 300 characters")
    String question,

    @NotBlank(message = "Answer is required")
    @Size(max = 4000, message = "Answer must be at most 4000 characters")
    String answer,

    @Min(value = 0, message = "Sort order must be >= 0")
    Integer sortOrder,

    Boolean visibleToVisitor,

    Boolean active
) {}
