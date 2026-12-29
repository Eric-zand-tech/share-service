package org.java.life.smarthome.domain.response;

/**
 * 全站与商品访问汇总指标。
 */
public record AnalyticsTotalsResponse(
    long totalEvents,
    long totalClicks,
    long totalViews
) {}
