package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.entity.MailRecord;

import java.util.List;

/**
 * 后台仪表盘响应模型（KPI 指标 + 最近发信/询价邮件记录）。
 */
public record DashboardResponse(
    DashboardKpisResponse kpis,
    List<MailRecord> recentMails
) {}
