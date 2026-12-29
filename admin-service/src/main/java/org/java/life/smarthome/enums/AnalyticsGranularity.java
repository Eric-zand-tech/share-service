package org.java.life.smarthome.enums;

import com.fasterxml.jackson.annotation.JsonValue;

/**
 * 访问统计时间粒度枚举（1=日 / 2=月 / 3=年）。
 */
public enum AnalyticsGranularity implements CodeEnum {
    /**
     * 按日统计
     */
    DAY(1, "日"),
    /**
     * 按月统计
     */
    MONTH(2, "月"),
    /**
     * 按年统计
     */
    YEAR(3, "年");

    private final int code;
    private final String label;

    AnalyticsGranularity(int code, String label) {
        this.code = code;
        this.label = label;
    }

    @Override
    @JsonValue
    public int getCode() {
        return code;
    }

    public String getLabel() {
        return label;
    }
}
