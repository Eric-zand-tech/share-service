package org.java.life.smarthome.domain.response;

/**
 * 商品 FAQ 响应模型。
 */
public record ProductFaqResponse(
    Long id,
    Long productId,
    String productTitle,
    String question,
    String answer,
    Integer sortOrder,
    Boolean visibleToVisitor,
    Boolean active,
    String createdAt,
    String updatedAt
) {}
