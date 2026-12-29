package org.java.life.smarthome.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;

/**
 * 批次采购价币种枚举（数据库以 SMALLINT 数字编码存储）。
 */
public enum CurrencyCode implements CodeEnum {
    /**
     * 美元
     */
    USD(1, "$"),
    /**
     * 欧元
     */
    EUR(2, "€"),
    /**
     * 英镑
     */
    GBP(3, "£");

    @EnumValue
    private final int code;
    private final String symbol;

    CurrencyCode(int code, String symbol) {
        this.code = code;
        this.symbol = symbol;
    }

    public int getCode() {
        return code;
    }

    public String getSymbol() {
        return symbol;
    }
}
