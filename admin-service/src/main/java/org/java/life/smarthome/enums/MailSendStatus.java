package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 邮件发送状态枚举（数据库以 SMALLINT 数字编码存储）。
 */
public enum MailSendStatus implements CodeEnum {
    /**
     * 发送成功
     */
    SENT(1, "发送成功"),
    /**
     * 未配置有效 SMTP 发件账号
     */
    UNCONFIGURED(2, "未配置发件箱"),
    /**
     * 发送失败
     */
    FAILED(3, "发送失败");

    @EnumValue
    private final int code;
    private final String label;

    MailSendStatus(int code, String label) {
        this.code = code;
        this.label = label;
    }

    public int getCode() {
        return code;
    }

    public String getLabel() {
        return label;
    }
}
