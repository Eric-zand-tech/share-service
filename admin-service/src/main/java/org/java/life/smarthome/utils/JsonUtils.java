package org.java.life.smarthome.utils;

import com.fasterxml.jackson.annotation.JsonInclude;
import org.java.life.smarthome.config.JacksonConfig;
import org.springframework.util.StringUtils;
import tools.jackson.core.TreeNode;
import tools.jackson.core.json.JsonReadFeature;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.cfg.DateTimeFeature;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import tools.jackson.databind.type.CollectionType;
import tools.jackson.databind.type.MapType;

import java.io.InputStream;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.TimeZone;

/**
 * Production-grade Enum-Singleton JSON utility backed by Jackson 3 JsonMapper.
 */
public enum JsonUtils {
    INSTANCE;

    private final JsonMapper mapper = JsonMapper.builder()
            .findAndAddModules()
            .addModule(JacksonConfig.stringTrimModule())
            .defaultTimeZone(TimeZone.getTimeZone("UTC"))
            .changeDefaultPropertyInclusion(v -> v.withValueInclusion(JsonInclude.Include.NON_NULL))
            .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
            .disable(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES)
            .disable(SerializationFeature.FAIL_ON_EMPTY_BEANS)
            .disable(DateTimeFeature.WRITE_DATES_AS_TIMESTAMPS)
            .enable(JsonReadFeature.ALLOW_JAVA_COMMENTS)
            .enable(JsonReadFeature.ALLOW_TRAILING_COMMA)
            .enable(JsonReadFeature.ALLOW_SINGLE_QUOTES)
            .build();

    public static JsonMapper mapper() {
        return INSTANCE.mapper;
    }

    // ==========================================
    // Serialization
    // ==========================================

    public static String writeValueAsString(Object value) {
        if (value == null) return "null";
        if (value instanceof String s) return s;
        return INSTANCE.mapper.writeValueAsString(value);
    }

    public static String writeValueAsPrettyString(Object value) {
        if (value == null) return null;
        return INSTANCE.mapper.writerWithDefaultPrettyPrinter().writeValueAsString(value);
    }

    public static byte[] writeValueAsBytes(Object value) {
        return INSTANCE.mapper.writeValueAsBytes(value);
    }

    // ==========================================
    // Deserialization
    // ==========================================

    public static <T> T readValue(String json, Class<T> type) {
        if (!StringUtils.hasText(json)) return null;
        return INSTANCE.mapper.readValue(json, type);
    }

    public static <T> T readValue(String json, TypeReference<T> typeRef) {
        if (!StringUtils.hasText(json)) return null;
        return INSTANCE.mapper.readValue(json, typeRef);
    }

    public static <T> T readValue(byte[] bytes, Class<T> type) {
        if (bytes == null || bytes.length == 0) return null;
        return INSTANCE.mapper.readValue(bytes, type);
    }

    public static <T> T readValue(InputStream in, Class<T> type) {
        if (in == null) return null;
        return INSTANCE.mapper.readValue(in, type);
    }

    public static <T> List<T> readList(String json, Class<T> elementType) {
        if (!StringUtils.hasText(json)) return Collections.emptyList();
        CollectionType listType = INSTANCE.mapper.getTypeFactory()
                .constructCollectionType(List.class, elementType);
        return INSTANCE.mapper.readValue(json, listType);
    }

    public static <T> List<T> readListOrEmpty(String json, Class<T> elementType) {
        try {
            List<T> list = readList(json, elementType);
            return list != null ? list : Collections.emptyList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    public static <K, V> Map<K, V> readMap(String json, Class<K> keyType, Class<V> valueType) {
        if (!StringUtils.hasText(json)) return Collections.emptyMap();
        MapType mapType = INSTANCE.mapper.getTypeFactory()
                .constructMapType(Map.class, keyType, valueType);
        return INSTANCE.mapper.readValue(json, mapType);
    }

    public static Map<String, Object> readMapOrEmpty(String json) {
        try {
            Map<String, Object> map = readMap(json, String.class, Object.class);
            return map != null ? map : Collections.emptyMap();
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    // ==========================================
    // Tree / JsonNode API
    // ==========================================

    public static JsonNode readTree(String json) {
        if (!StringUtils.hasText(json)) return INSTANCE.mapper.missingNode();
        return INSTANCE.mapper.readTree(json);
    }

    public static JsonNode readTree(byte[] bytes) {
        if (bytes == null || bytes.length == 0) return INSTANCE.mapper.missingNode();
        return INSTANCE.mapper.readTree(bytes);
    }

    public static ObjectNode createObjectNode() {
        return INSTANCE.mapper.createObjectNode();
    }

    public static ArrayNode createArrayNode() {
        return INSTANCE.mapper.createArrayNode();
    }

    public static JsonNode valueToTree(Object value) {
        return INSTANCE.mapper.valueToTree(value);
    }

    public static <T> T treeToValue(TreeNode node, Class<T> type) {
        if (node == null) return null;
        return INSTANCE.mapper.treeToValue(node, type);
    }

    // ==========================================
    // Conversion, Deep Copy & Validation
    // ==========================================

    public static <T> T convertValue(Object fromValue, Class<T> toType) {
        if (fromValue == null) return null;
        return INSTANCE.mapper.convertValue(fromValue, toType);
    }

    public static <T> T convertValue(Object fromValue, TypeReference<T> toTypeRef) {
        if (fromValue == null) return null;
        return INSTANCE.mapper.convertValue(fromValue, toTypeRef);
    }

    public static <T> T deepCopy(T value, Class<T> type) {
        if (value == null) return null;
        return readValue(writeValueAsBytes(value), type);
    }

    public static boolean isValidJson(String json) {
        if (StringUtils.hasText(json)) {
            try {
                INSTANCE.mapper.readTree(json);
                return true;
            } catch (Exception e) {
                return false;
            }
        }
        return false;
    }
}
