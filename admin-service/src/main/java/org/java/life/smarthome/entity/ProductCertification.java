package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

/**
 * 商品-合规证书多对多关联表（product_certification）。
 */
@TableName("product_certification")
public class ProductCertification {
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
     * 合规证书 ID（关联 certification.id）
     */
    private Long certificationId;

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

    public Long getCertificationId() {
        return certificationId;
    }

    public void setCertificationId(Long certificationId) {
        this.certificationId = certificationId;
    }
}
