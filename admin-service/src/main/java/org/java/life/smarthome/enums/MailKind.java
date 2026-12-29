package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 邮件业务类型枚举（数据库以 SMALLINT 数字编码存储）。
 */
public enum MailKind implements CodeEnum {
    /**
     * 后台管理员一次性邮箱登录令牌（OTT）
     */
    OTT(1, "一次性登录令牌"),
    /**
     * 前台客户多选商品采购询价邮件
     */
    PRODUCT_INQUIRY(2, "商品询价"),
    /**
     * 后台 SMTP 连通性测试邮件
     */
    TEST(3, "测试邮件");

    @EnumValue
    private final int code;
    private final String label;

    MailKind(int code, String label) {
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
