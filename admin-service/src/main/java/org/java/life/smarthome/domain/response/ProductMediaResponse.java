package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.enums.ProductMediaType;

/**
 * 商品媒体项响应模型（包含媒体 URL 与给 AI 读取的隐藏描述 altSource）。
 */
public record ProductMediaResponse(
    Long id,
    ProductMediaType mediaType,
    String url,
    String altSource,
    int sortOrder
) {}
