package org.java.life.smarthome.controller.portal;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.TrackEventRequest;
import org.java.life.smarthome.entity.SiteVisit;
import org.java.life.smarthome.service.AnalyticsService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 前台公开 — 全站与商品访问点击事件上报接口（无需登录）。
 */
@RestController
@RequestMapping("/api/portal/analytics")
public class PortalAnalyticsController {

    private final AnalyticsService analyticsService;

    public PortalAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    /**
     * 上报一次全站页面访问或商品点击事件（写入 site_visit 表）。
     */
    @PostMapping("/track")
    public ResponseEntity<SiteVisit> track(@Valid @RequestBody TrackEventRequest request, HttpServletRequest httpServletRequest) {
        String headerCountry = httpServletRequest.getHeader("CF-IPCountry");
        if (!StringUtils.hasText(headerCountry)) {
            headerCountry = httpServletRequest.getHeader("X-Country-Code");
        }
        String ref = httpServletRequest.getHeader("Referer");
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(analyticsService.track(request, headerCountry, ref));
    }
}
