package org.java.life.smarthome.config;

import org.springframework.beans.propertyeditors.StringTrimmerEditor;
import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.InitBinder;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.deser.std.StdScalarDeserializer;
import tools.jackson.databind.module.SimpleModule;

/**
 * Global request parameter trimming:
 * 1. Jackson JSON String deserializer trims all incoming JSON string fields automatically.
 * 2. WebDataBinder StringTrimmerEditor trims all @RequestParam / form fields automatically.
 */
@Configuration
@ControllerAdvice
public class JacksonConfig {

    public static SimpleModule stringTrimModule() {
        SimpleModule module = new SimpleModule("GlobalStringTrimModule");
        module.addDeserializer(String.class, new StdScalarDeserializer<>(String.class) {
            @Override
            public String deserialize(JsonParser p, DeserializationContext ctxt) {
                String value = p.getValueAsString();
                return StringUtils.hasText(value) ? value.trim() : null;
            }
        });
        return module;
    }

    @Bean
    public JsonMapperBuilderCustomizer globalStringTrimCustomizer() {
        return builder -> builder.addModule(stringTrimModule());
    }

    @InitBinder
    public void initBinder(WebDataBinder binder) {
        binder.registerCustomEditor(String.class, new StringTrimmerEditor(true));
    }
}
