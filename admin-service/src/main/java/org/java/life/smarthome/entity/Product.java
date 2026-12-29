package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import org.java.life.smarthome.enums.ProductStatus;

import java.time.OffsetDateTime;

/**
 * 商品主表（product / SPU）：关联分类 ID，仅保留标题 title；多规格 SKU 在 product_sku 表，富媒体在 product_media 表。
 */
@TableName("product")
public class Product {
    /**
     * 商品主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 所属分类 ID（关联 category.id）
     */
    private Long categoryId;
    /**
     * 商品标题
     */
    private String title;
    /**
     * 一句话卖点/简介
     */
    private String summary;
    /**
     * 商品详情 Markdown 富文本
     */
    private String richContentMd;
    /**
     * SEO Meta Title
     */
    private String seoTitle;
    /**
     * SEO Meta Description
     */
    private String seoDescription;
    /**
     * 商品级 GEO AI 隐藏语义标签（写入 HTML 属性，不对前台客户展示）
     */
    private String altSource;
    /**
     * 上架状态（ACTIVE / DRAFT / ARCHIVED）
     */
    private ProductStatus status;
    /**
     * 创建时间
     */
    private OffsetDateTime createdAt;
    /**
     * 最后更新时间
     */
    private OffsetDateTime updatedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getRichContentMd() {
        return richContentMd;
    }

    public void setRichContentMd(String richContentMd) {
        this.richContentMd = richContentMd;
    }

    public String getSeoTitle() {
        return seoTitle;
    }

    public void setSeoTitle(String seoTitle) {
        this.seoTitle = seoTitle;
    }

    public String getSeoDescription() {
        return seoDescription;
    }

    public void setSeoDescription(String seoDescription) {
        this.seoDescription = seoDescription;
    }

    public String getAltSource() {
        return altSource;
    }

    public void setAltSource(String altSource) {
        this.altSource = altSource;
    }

    public ProductStatus getStatus() {
        return status;
    }

    public void setStatus(ProductStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
