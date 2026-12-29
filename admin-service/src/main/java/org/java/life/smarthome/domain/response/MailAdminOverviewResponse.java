package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.entity.MailAccount;
import org.java.life.smarthome.entity.MailRecord;

import java.util.List;

/**
 * 管理后台邮箱配置总览响应模型（包含支持的服务商枚举、已配置的全部发件箱与最近发信记录）。
 */
public record MailAdminOverviewResponse(
    List<MailProviderOptionResponse> providers,
    List<MailAccount> accounts,
    List<MailRecord> records
) {}
