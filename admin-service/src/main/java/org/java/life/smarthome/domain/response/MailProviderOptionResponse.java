package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.enums.MailProvider;

/**
 * 邮箱服务商枚举预设信息响应模型（供管理后台下拉选择自动填充默认 SMTP 参数）。
 */
public record MailProviderOptionResponse(
    MailProvider provider,
    String displayName,
    String defaultHost,
    int defaultPort,
    boolean defaultSsl
) {}
