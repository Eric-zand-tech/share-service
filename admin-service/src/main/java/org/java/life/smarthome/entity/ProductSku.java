package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

/**
 * 商品 SKU 表（product_sku）：1 个商品对应多个 SKU 编码，阶梯起订量与单价维护在 product_price_tier 表。
 */
@TableName("product_sku")
public class ProductSku {
    /**
     * SKU 主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 所属商品 ID（关联 product.id）
     */
    private Long productId;
    /**
     * 唯一 SKU 编码
     */
    private String skuCode;
    /**
     * 展示排序权重（升序）
     */
    private Integer sortOrder;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getSkuCode() {
        return skuCode;
    }

    public void setSkuCode(String skuCode) {
        this.skuCode = skuCode;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }
}
