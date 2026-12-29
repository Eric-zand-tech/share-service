package org.java.life.smarthome.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

/**
 * 校验上传的 MultipartFile 非空且属于允许的图片/视频 MIME 类型。
 */
@Documented
@Constraint(validatedBy = MediaFileValidator.class)
@Target({ElementType.PARAMETER, ElementType.FIELD, ElementType.TYPE_USE})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidMediaFile {

    /**
     * 校验失败时的错误提示信息。
     */
    String message() default "Unsupported or empty media file. Use PNG, JPEG, WebP, SVG, MP4, or WebM.";

    /**
     * 允许的 MIME 类型白名单。
     */
    String[] allowedTypes() default {
        "image/png",
        "image/jpeg",
        "image/jpg",
        "image/webp",
        "image/svg+xml",
        "video/mp4",
        "video/webm"
    };

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
