package org.java.life.smarthome.controller.admin;

import org.java.life.smarthome.domain.response.AnalyticsSummaryResponse;
import org.java.life.smarthome.enums.AnalyticsGranularity;
import org.java.life.smarthome.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * 管理后台 — 全站与商品访问点击统计接口（需管理员 Bearer JWT 鉴权）。
 */
@RestController
@RequestMapping("/api/admin/analytics")
public class AdminAnalyticsController {

    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    /**
     * 获取按日（1）/月（2）/年（3）聚合的全站访问点击趋势、国家分布与热门商品排行。
     */
    @GetMapping
    public ResponseEntity<AnalyticsSummaryResponse> summary(
        @RequestParam(defaultValue = "1") AnalyticsGranularity granularity
    ) {
        return ResponseEntity.ok(analyticsService.getSummary(granularity));
    }
}
