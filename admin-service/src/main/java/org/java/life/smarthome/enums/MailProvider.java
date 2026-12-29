package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 邮箱服务商类型枚举：内置常见国内外邮箱默认 SMTP 参数（数据库以 SMALLINT 数字编码存储）。
 */
public enum MailProvider implements CodeEnum {
    NETEASE_163(1, "163 邮箱", "smtp.163.com", 465, true),
    NETEASE_126(2, "126 邮箱", "smtp.126.com", 465, true),
    QQ(3, "QQ 邮箱", "smtp.qq.com", 465, true),
    GMAIL(4, "Gmail", "smtp.gmail.com", 465, true),
    OUTLOOK(5, "Outlook", "smtp.office365.com", 587, false),
    HOTMAIL(6, "Hotmail", "smtp.office365.com", 587, false),
    CUSTOM(99, "自定义 SMTP", "", 465, true);

    @EnumValue
    private final int code;
    private final String displayName;
    private final String defaultHost;
    private final int defaultPort;
    private final boolean defaultSsl;

    MailProvider(int code, String displayName, String defaultHost, int defaultPort, boolean defaultSsl) {
        this.code = code;
        this.displayName = displayName;
        this.defaultHost = defaultHost;
        this.defaultPort = defaultPort;
        this.defaultSsl = defaultSsl;
    }

    public int getCode() {
        return code;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getDefaultHost() {
        return defaultHost;
    }

    public int getDefaultPort() {
        return defaultPort;
    }

    public boolean isDefaultSsl() {
        return defaultSsl;
    }
}
