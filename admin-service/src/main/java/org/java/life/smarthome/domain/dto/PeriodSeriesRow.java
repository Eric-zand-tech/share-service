package org.java.life.smarthome.domain.dto;

/**
 * 按日/月/年时间分桶聚合的访问与点击统计行。
 */
public record PeriodSeriesRow(
    String period,
    long clicks,
    long views,
    long total
) {}
