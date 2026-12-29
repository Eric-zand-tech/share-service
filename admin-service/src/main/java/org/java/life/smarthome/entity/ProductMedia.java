package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import org.java.life.smarthome.enums.ProductMediaType;

/**
 * 商品媒体资源表（product_media）：每个商品最多 9 张图片（IMAGE）+ 1 个视频（VIDEO），每条媒体独立维护给 AI 读取的 alt_source。
 */
@TableName("product_media")
public class ProductMedia {
    /**
     * 媒体主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 所属商品 ID（关联 products.id）
     */
    private Long productId;
    /**
     * 媒体类型（IMAGE 图片 / VIDEO 视频）
     */
    private ProductMediaType mediaType;
    /**
     * 阿里云 OSS 公网访问 URL
     */
    private String url;
    /**
     * 给 AI 读取的图片/视频隐藏语义描述（写入 HTML alt / data-alt-source 属性，不对前台客户展示）
     */
    private String altSource;
    /**
     * 展示排序权重（升序，图片中排第一的为封面主图）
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

    public ProductMediaType getMediaType() {
        return mediaType;
    }

    public void setMediaType(ProductMediaType mediaType) {
        this.mediaType = mediaType;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getAltSource() {
        return altSource;
    }

    public void setAltSource(String altSource) {
        this.altSource = altSource;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }
}
