package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import org.java.life.smarthome.enums.ProductMediaType;

/**
 * 商品媒体项请求参数（图片或视频，每项均支持独立的 AI 隐藏描述 altSource）。
 */
public record ProductMediaRequest(
    @NotNull(message = "Media type is required")
    ProductMediaType mediaType,

    @NotBlank(message = "Media URL is required")
    @Size(max = 512, message = "Media URL must be at most 512 characters")
    String url,

    @Size(max = 1000, message = "Media altSource must be at most 1000 characters")
    String altSource,

    @PositiveOrZero(message = "Sort order must be 0 or greater")
    Integer sortOrder
) {}
