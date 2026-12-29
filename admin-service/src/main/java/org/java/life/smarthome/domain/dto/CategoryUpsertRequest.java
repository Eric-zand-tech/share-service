package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/**
 * 商品分类创建与更新请求参数。
 */
public record CategoryUpsertRequest(
    @NotBlank(message = "Category name is required")
    @Size(max = 120)
    String name,

    @Size(max = 500)
    String description,

    @PositiveOrZero
    Integer sortOrder,

    Boolean active
) {}
