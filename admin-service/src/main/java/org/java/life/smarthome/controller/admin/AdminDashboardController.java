package org.java.life.smarthome.controller.admin;

import org.java.life.smarthome.domain.response.AnalyticsSummaryResponse;
import org.java.life.smarthome.domain.response.DashboardKpisResponse;
import org.java.life.smarthome.domain.response.DashboardResponse;
import org.java.life.smarthome.domain.response.ProductResponse;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.enums.AnalyticsGranularity;
import org.java.life.smarthome.enums.MailKind;
import org.java.life.smarthome.service.AnalyticsService;
import org.java.life.smarthome.service.EmailDispatchService;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 管理后台 — 运营概览仪表盘接口（汇总商品数、SKU 数、邮箱配置数、询价邮件数与全站访问量）。
 */
@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final ProductCatalogService productCatalogService;
    private final EmailDispatchService emailDispatchService;
    private final AnalyticsService analyticsService;

    public AdminDashboardController(
        ProductCatalogService productCatalogService,
        EmailDispatchService emailDispatchService,
        AnalyticsService analyticsService
    ) {
        this.productCatalogService = productCatalogService;
        this.emailDispatchService = emailDispatchService;
        this.analyticsService = analyticsService;
    }

    /**
     * 获取后台概览 KPI 指标及最新 10 条发信/询价邮件记录。
     */
    @GetMapping
    public ResponseEntity<DashboardResponse> dashboard() {
        List<ProductResponse> products = productCatalogService.listProducts(null, null, null, null, true);
        List<MailRecord> records = emailDispatchService.listRecentRecords(50);
        int inquiryMailCount = (int) records.stream()
            .filter(r -> r.getKind() == MailKind.PRODUCT_INQUIRY)
            .count();
        AnalyticsSummaryResponse analytics = analyticsService.getSummary(AnalyticsGranularity.DAY);

        DashboardKpisResponse kpis = new DashboardKpisResponse(
            products.size(),
            productCatalogService.countAllSkus(),
            emailDispatchService.listAccounts().size(),
            inquiryMailCount,
            analytics.totals().totalClicks(),
            analytics.totals().totalEvents()
        );

        return ResponseEntity.ok(new DashboardResponse(kpis, records.stream().limit(10).toList()));
    }
}
