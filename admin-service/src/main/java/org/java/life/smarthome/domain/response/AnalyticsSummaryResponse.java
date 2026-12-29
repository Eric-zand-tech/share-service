package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.domain.dto.PeriodSeriesRow;
import org.java.life.smarthome.domain.dto.TopProductAnalyticsRow;
import org.java.life.smarthome.entity.SiteVisit;
import org.java.life.smarthome.enums.AnalyticsGranularity;

import java.util.List;

/**
 * 全站与商品访问统计报表响应模型（按日/月/年趋势、国家占比、热门商品与最近访问明细）。
 */
public record AnalyticsSummaryResponse(
    AnalyticsGranularity granularity,
    AnalyticsTotalsResponse totals,
    List<PeriodSeriesRow> series,
    List<CountryShareResponse> countryBreakdown,
    List<TopProductAnalyticsRow> topProducts,
    List<SiteVisit> recentEvents
) {}
