package org.java.life.smarthome.config;

import org.java.life.smarthome.enums.CodeEnum;
import org.springframework.core.convert.converter.Converter;
import org.springframework.core.convert.converter.ConverterFactory;
import org.springframework.util.StringUtils;

/**
 * 通用数字枚举 Spring MVC 参数转换工厂：统一将 @RequestParam / @PathVariable 中的数字编码或枚举名绑定为对应 {@link CodeEnum} 枚举。
 */
public class CodeEnumConverterFactory implements ConverterFactory<String, CodeEnum> {

    @Override
    public <T extends CodeEnum> Converter<String, T> getConverter(Class<T> targetType) {
        return source -> {
            if (!StringUtils.hasText(source)) {
                return null;
            }
            for (T constant : targetType.getEnumConstants()) {
                if (String.valueOf(constant.getCode()).equals(source)
                        || ((Enum<?>) constant).name().equalsIgnoreCase(source)) {
                    return constant;
                }
            }
            throw new IllegalArgumentException(
                    "Invalid value '" + source + "' for " + targetType.getSimpleName()
            );
        };
    }
}
