package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

/**
 * 商品-通信协议多对多关联表（product_protocol）。
 */
@TableName("product_protocol")
public class ProductProtocol {
    /**
     * 关联主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 商品 ID（关联 product.id）
     */
    private Long productId;
    /**
     * 通信协议 ID（关联 protocol.id）
     */
    private Long protocolId;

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

    public Long getProtocolId() {
        return protocolId;
    }

    public void setProtocolId(Long protocolId) {
        this.protocolId = protocolId;
    }
}
