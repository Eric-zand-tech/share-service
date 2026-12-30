package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.OffsetDateTime;

/**
 * 商品 FAQ 表（product_faq）：按商品人工维护常见问题与解答，用于 GEO 结构化数据（FAQPage JSON-LD / llms-full.txt）与可选前台折叠展示。
 */
@TableName("product_faq")
public class ProductFaq {

    /**
     * FAQ 主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 所属商品 ID（关联 product.id）
     */
    private Long productId;

    /**
     * 常见问题（Question）
     */
    private String question;

    /**
     * 专业解答（Answer）
     */
    private String answer;

    /**
     * 排序权重（升序）
     */
    private Integer sortOrder;

    /**
     * 是否对前台客户展示（false=仅给 AI 读；true=前台折叠展示且给 AI 读）
     */
    private Boolean visibleToVisitor;

    /**
     * 是否启用
     */
    private Boolean active;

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

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Boolean getVisibleToVisitor() {
        return visibleToVisitor;
    }

    public void setVisibleToVisitor(Boolean visibleToVisitor) {
        this.visibleToVisitor = visibleToVisitor;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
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
