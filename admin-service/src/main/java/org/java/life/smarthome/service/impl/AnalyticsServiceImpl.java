package org.java.life.smarthome.service.impl;

import org.java.life.smarthome.domain.dto.CountryBreakdownRow;
import org.java.life.smarthome.domain.dto.PeriodSeriesRow;
import org.java.life.smarthome.domain.dto.TopProductAnalyticsRow;
import org.java.life.smarthome.domain.dto.TrackEventRequest;
import org.java.life.smarthome.domain.response.AnalyticsSummaryResponse;
import org.java.life.smarthome.domain.response.AnalyticsTotalsResponse;
import org.java.life.smarthome.domain.response.CountryShareResponse;
import org.java.life.smarthome.entity.SiteVisit;
import org.java.life.smarthome.enums.AnalyticsGranularity;
import org.java.life.smarthome.enums.VisitEventType;
import org.java.life.smarthome.repository.SiteVisitRepository;
import org.java.life.smarthome.service.AnalyticsService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * 全站与商品访问点击统计服务（写入 site_visit 表，按日/月/年、国家、热门商品实时聚合）。
 */
@Service
public class AnalyticsServiceImpl implements AnalyticsService {

    private final SiteVisitRepository siteVisitRepository;

    public AnalyticsServiceImpl(SiteVisitRepository siteVisitRepository) {
        this.siteVisitRepository = siteVisitRepository;
    }

    /**
     * 记录一次全站页面或商品访问/点击事件至 site_visit 表。
     */
    public SiteVisit track(TrackEventRequest req, String fallbackCountry, String fallbackReferrer) {
        String country = StringUtils.hasText(req.countryCode())
            ? req.countryCode().toUpperCase()
            : (StringUtils.hasText(fallbackCountry) ? fallbackCountry.toUpperCase() : "UNKNOWN");
        VisitEventType eventType = req.eventType() != null
            ? req.eventType()
            : (req.productId() != null ? VisitEventType.PRODUCT_CLICK : VisitEventType.PAGE_VIEW);

        SiteVisit visit = new SiteVisit();
        visit.setProductId(req.productId());
        visit.setPagePath(StringUtils.hasText(req.pagePath()) ? req.pagePath() : "/");
        visit.setEventType(eventType);
        visit.setCountryCode(country);
        visit.setCity(req.city() != null ? req.city() : "");
        visit.setReferrer(StringUtils.hasText(req.referrer())
            ? req.referrer()
            : (StringUtils.hasText(fallbackReferrer) ? fallbackReferrer : "direct"));
        visit.setVisitedAt(OffsetDateTime.now());
        siteVisitRepository.save(visit);
        return visit;
    }

    /**
     * 按时间粒度（1=日 / 2=月 / 3=年）聚合全站访问趋势、国家占比、热门商品排行与最近访问明细。
     */
    @Override
    public AnalyticsSummaryResponse getSummary(AnalyticsGranularity granularity) {
        int prefixLen;
        int limit;
        switch (granularity) {
            case MONTH -> {
                prefixLen = 7;
                limit = 12;
            }
            case YEAR -> {
                prefixLen = 4;
                limit = 5;
            }
            default -> {
                prefixLen = 10;
                limit = 14;
            }
        }
        List<PeriodSeriesRow> series = new ArrayList<>(
            siteVisitRepository.aggregateByPeriod(prefixLen, limit)
        );
        Collections.reverse(series);

        List<CountryBreakdownRow> countries = siteVisitRepository.aggregateByCountry();
        long totalCountryEvents = Math.max(1L, countries.stream().mapToLong(CountryBreakdownRow::events).sum());
        List<CountryShareResponse> countryBreakdown = countries.stream()
            .map(c -> new CountryShareResponse(
                c.country(),
                c.events(),
                c.clicks(),
                (c.events() * 100) / totalCountryEvents
            ))
            .toList();

        List<TopProductAnalyticsRow> topProducts = siteVisitRepository.aggregateTopProducts();
        List<SiteVisit> recentVisits = siteVisitRepository.listRecent(25);

        AnalyticsTotalsResponse totals = new AnalyticsTotalsResponse(
            series.stream().mapToLong(PeriodSeriesRow::total).sum(),
            series.stream().mapToLong(PeriodSeriesRow::clicks).sum(),
            series.stream().mapToLong(PeriodSeriesRow::views).sum()
        );

        return new AnalyticsSummaryResponse(
            granularity,
            totals,
            series,
            countryBreakdown,
            topProducts,
            recentVisits
        );
    }
}
