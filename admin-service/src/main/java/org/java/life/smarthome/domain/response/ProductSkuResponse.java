package org.java.life.smarthome.domain.response;

import java.util.List;

/**
 * 商品 SKU 响应模型（仅包含 skuCode 与该 SKU 的多级批次阶梯采购价）。
 */
public record ProductSkuResponse(
    Long id,
    String skuCode,
    int sortOrder,
    List<ProductPriceTierResponse> priceTiers
) {}
