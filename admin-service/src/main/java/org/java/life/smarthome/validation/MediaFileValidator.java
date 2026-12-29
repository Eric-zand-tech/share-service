package org.java.life.smarthome.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * {@link ValidMediaFile} 注解校验器：校验上传文件非空且 Content-Type 在允许的白名单内。
 */
public class MediaFileValidator implements ConstraintValidator<ValidMediaFile, MultipartFile> {

    private Set<String> allowedTypes;

    @Override
    public void initialize(ValidMediaFile constraintAnnotation) {
        this.allowedTypes = Arrays.stream(constraintAnnotation.allowedTypes())
            .map(String::toLowerCase)
            .collect(Collectors.toSet());
    }

    @Override
    public boolean isValid(MultipartFile file, ConstraintValidatorContext context) {
        if (file == null || file.isEmpty()) {
            return false;
        }
        String contentType = file.getContentType();
        return StringUtils.hasText(contentType) && allowedTypes.contains(contentType.toLowerCase());
    }
}
