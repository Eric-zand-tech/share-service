package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import org.java.life.smarthome.enums.VisitEventType;

import java.time.OffsetDateTime;

/**
 * 全站与商品访问点击统计表（site_visit）：支持按日/月/年、来源国家、热门商品实时聚合。
 */
@TableName("site_visit")
public class SiteVisit {
    /**
     * 访问记录主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 被访问商品 ID（首页/分类页为空）
     */
    private Long productId;
    /**
     * 访问页面路径（如 /、/catalog、/products/xxx）
     */
    private String pagePath;
    /**
     * 事件类型（PAGE_VIEW / PRODUCT_CLICK）
     */
    private VisitEventType eventType;
    /**
     * 访客来源国家 ISO-2 代码
     */
    private String countryCode;
    /**
     * 访客来源城市（选填）
     */
    private String city;
    /**
     * 流量来源页面或渠道
     */
    private String referrer;
    /**
     * 精确访问时间
     */
    private OffsetDateTime visitedAt;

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

    public String getPagePath() {
        return pagePath;
    }

    public void setPagePath(String pagePath) {
        this.pagePath = pagePath;
    }

    public VisitEventType getEventType() {
        return eventType;
    }

    public void setEventType(VisitEventType eventType) {
        this.eventType = eventType;
    }

    public String getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(String countryCode) {
        this.countryCode = countryCode;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getReferrer() {
        return referrer;
    }

    public void setReferrer(String referrer) {
        this.referrer = referrer;
    }

    public OffsetDateTime getVisitedAt() {
        return visitedAt;
    }

    public void setVisitedAt(OffsetDateTime visitedAt) {
        this.visitedAt = visitedAt;
    }
}
