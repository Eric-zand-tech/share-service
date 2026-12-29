package org.java.life.smarthome.domain.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.java.life.smarthome.enums.ProductStatus;

import java.util.List;

/**
 * 商品创建与更新请求参数（SPU 仅维护标题与简介，SKU 编码在 skus 列表一对多维护）。
 */
public record ProductUpsertRequest(
    Long id,

    @NotNull(message = "Category ID is required")
    Long categoryId,

    @NotBlank(message = "Product title is required")
    @Size(max = 255, message = "Product title must be at most 255 characters")
    String title,

    @Size(max = 500)
    String summary,

    String richContentMd,

    @Size(max = 255)
    String seoTitle,

    @Size(max = 400)
    String seoDescription,

    @Size(max = 2000)
    String altSource,

    ProductStatus status,

    @Size(max = 10, message = "At most 9 images and 1 video are allowed")
    List<@Valid ProductMediaRequest> media,

    List<@NotNull Long> protocolIds,

    List<@NotNull Long> certificationIds,

    List<@Valid ProductSkuRequest> skus
) {}
