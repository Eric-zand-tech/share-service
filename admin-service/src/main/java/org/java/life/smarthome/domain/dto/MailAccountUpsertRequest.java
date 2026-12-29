package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.*;
import org.java.life.smarthome.enums.MailProvider;

/**
 * 后台发件邮箱账号创建与更新请求参数（通过 MailProvider 枚举选择 163/126/QQ/Gmail/Outlook/Hotmail/Custom）。
 */
public record MailAccountUpsertRequest(
    @NotNull(message = "Mail provider is required")
    MailProvider provider,

    @NotBlank(message = "Account name is required")
    @Size(max = 120)
    String accountName,

    @Size(max = 255)
    String smtpHost,

    @Positive(message = "SMTP port must be positive")
    Integer smtpPort,

    Boolean sslEnabled,

    @NotBlank(message = "SMTP username is required")
    @Size(max = 255)
    String username,

    @NotBlank(message = "SMTP authorization password is required")
    @Size(max = 255)
    String authPassword,

    @Size(max = 120)
    String fromName,

    @Email(message = "Valid sender email is required")
    @NotBlank(message = "Sender email is required")
    @Size(max = 255)
    String fromEmail,

    @Email(message = "Valid reply-to email is required")
    @Size(max = 255)
    String replyTo,

    Boolean isDefault,
    Boolean active
) {}
