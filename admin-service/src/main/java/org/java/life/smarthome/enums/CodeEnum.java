package org.java.life.smarthome.enums;

/**
 * 通用数字编码枚举接口：所有以数字编码入库与传参的业务枚举统一实现该接口，
 * 由 {@link org.java.life.smarthome.config.CodeEnumConverterFactory} 统一完成 Spring MVC 参数绑定。
 */
public interface CodeEnum {

    /**
     * 获取枚举对应的数字编码。
     */
    int getCode();
}
