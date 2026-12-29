package org.java.life.smarthome.domain.response;

import org.java.life.smarthome.enums.MailSendStatus;

/**
 * 邮箱一次性登录令牌（OTT）发送结果响应模型。
 */
public record OttGenerateResponse(
    boolean sent,
    String email,
    String expiresAt,
    MailSendStatus deliveryStatus
) {}
