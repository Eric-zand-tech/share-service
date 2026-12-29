package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.entity.Certification;
import org.java.life.smarthome.entity.Protocol;
import org.java.life.smarthome.enums.ProductStatus;

import java.util.List;

/**
 * 商品完整展示响应模型（聚合分类、标题、最多 9 图 + 1 视频及各自 altSource、协议、证书、SKU 编码与批次阶梯采购价）。
 */
public record ProductResponse(
    Long id,
    Long categoryId,
    String categoryName,
    String title,
    String summary,
    String richContentMd,
    String seoTitle,
    String seoDescription,
    String altSource,
    ProductStatus status,
    List<ProductMediaResponse> images,
    ProductMediaResponse video,
    List<Protocol> protocols,
    List<Certification> certifications,
    List<ProductSkuResponse> skus,
    String createdAt,
    String updatedAt
) {}
