package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 商品媒体类型枚举（数据库以 SMALLINT 数字编码存储）。
 */
public enum ProductMediaType implements CodeEnum {
    /**
     * 商品展示图片
     */
    IMAGE(1, "图片"),
    /**
     * 商品展示视频
     */
    VIDEO(2, "视频");

    @EnumValue
    private final int code;
    private final String label;

    ProductMediaType(int code, String label) {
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
