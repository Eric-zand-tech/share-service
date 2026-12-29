package org.java.life.smarthome.utils;

import org.springframework.util.AlternativeJdkIdGenerator;
import org.springframework.util.IdGenerator;

/**
 * 唯一标识生成工具类：统一生成去除连字符（-）的 32 位 UUID 字符串。
 */
public final class IdGenerateUtils {

    private static final IdGenerator GENERATOR = new AlternativeJdkIdGenerator();

    private IdGenerateUtils() {
        throw new AssertionError("no instance for you!");
    }

    /**
     * 生成无连字符（-）的 32 位随机 UUID 字符串。
     */
    public static String generateId() {
        return GENERATOR.generateId().toString().replace("-", "");
    }
}
