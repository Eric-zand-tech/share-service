package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import org.java.life.smarthome.enums.CurrencyCode;

import java.math.BigDecimal;

/**
 * SKU 批次阶梯采购价表（product_price_tier）：1 个 SKU 对应多级起订量区间与采购单价。
 */
@TableName("product_price_tier")
public class ProductPriceTier {
    /**
     * 价格阶梯主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 所属 SKU ID（关联 product_sku.id）
     */
    private Long skuId;
    /**
     * 起订量下限（含）
     */
    private Integer minQty;
    /**
     * 数量上限（含；为空表示无上限）
     */
    private Integer maxQty;
    /**
     * 该批次采购单价
     */
    private BigDecimal unitPrice;
    /**
     * 币种（USD / EUR / GBP）
     */
    private CurrencyCode currency;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSkuId() {
        return skuId;
    }

    public void setSkuId(Long skuId) {
        this.skuId = skuId;
    }

    public Integer getMinQty() {
        return minQty;
    }

    public void setMinQty(Integer minQty) {
        this.minQty = minQty;
    }

    public Integer getMaxQty() {
        return maxQty;
    }

    public void setMaxQty(Integer maxQty) {
        this.maxQty = maxQty;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public CurrencyCode getCurrency() {
        return currency;
    }

    public void setCurrency(CurrencyCode currency) {
        this.currency = currency;
    }
}
