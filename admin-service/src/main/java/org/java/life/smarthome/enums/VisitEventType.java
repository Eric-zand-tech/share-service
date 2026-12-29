package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 全站与商品访问事件类型枚举（数据库以 SMALLINT 数字编码存储）。
 */
public enum VisitEventType implements CodeEnum {
    /**
     * 网站页面访问
     */
    PAGE_VIEW(1, "页面访问"),
    /**
     * 商品详情点击
     */
    PRODUCT_CLICK(2, "商品点击");

    @EnumValue
    private final int code;

    private final String label;

    VisitEventType(int code, String label) {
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
