package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.Size;
import org.java.life.smarthome.enums.VisitEventType;

/**
 * 前台全站与商品访问点击上报请求参数（写入 site_visit 表）。
 */
public record TrackEventRequest(
    Long productId,

    @Size(max = 255)
    String pagePath,

    VisitEventType eventType,

    @Size(max = 8)
    String countryCode,

    @Size(max = 120)
    String city,

    @Size(max = 500)
    String referrer
) {}
