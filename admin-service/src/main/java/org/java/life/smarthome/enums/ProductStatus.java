package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 商品上架状态枚举（数据库以 SMALLINT 数字编码存储）。
 */
public enum ProductStatus implements CodeEnum {
    /**
     * 已上架（前台可见）
     */
    ACTIVE(1, "已上架"),
    /**
     * 草稿（仅后台可见）
     */
    DRAFT(2, "草稿"),
    /**
     * 已归档下架
     */
    ARCHIVED(3, "已归档");

    @EnumValue
    private final int code;
    private final String label;

    ProductStatus(int code, String label) {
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
