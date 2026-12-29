package org.java.life.smarthome.domain.response;

/**
 * 后台概览 KPI 指标响应模型。
 */
public record DashboardKpisResponse(
    int totalProducts,
    int totalSkus,
    int totalMailAccounts,
    int totalInquiryEmails,
    long totalClicks,
    long totalVisits
) {}
