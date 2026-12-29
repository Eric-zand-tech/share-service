package org.java.life.smarthome.domain.dto;

/**
 * 热门商品访问与点击排行统计行。
 */
public record TopProductAnalyticsRow(
    Long productId,
    String title,
    long clicks,
    long views,
    long total
) {}
