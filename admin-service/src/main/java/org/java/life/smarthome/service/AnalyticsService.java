package org.java.life.smarthome.service;

import org.java.life.smarthome.domain.dto.TrackEventRequest;
import org.java.life.smarthome.domain.response.AnalyticsSummaryResponse;
import org.java.life.smarthome.entity.SiteVisit;
import org.java.life.smarthome.enums.AnalyticsGranularity;

/**
 * 全站与商品访问点击统计服务接口。
 */
public interface AnalyticsService {

    /**
     * 记录一次全站页面或商品访问/点击事件至 site_visit 表。
     */
    SiteVisit track(TrackEventRequest req, String fallbackCountry, String fallbackReferrer);

    /**
     * 按时间粒度（1=日 / 2=月 / 3=年）聚合全站访问趋势、国家占比、热门商品排行与最近访问明细。
     */
    AnalyticsSummaryResponse getSummary(AnalyticsGranularity granularity);
}
