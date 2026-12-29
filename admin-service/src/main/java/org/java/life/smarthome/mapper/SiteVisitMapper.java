package org.java.life.smarthome.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.java.life.smarthome.domain.dto.CountryBreakdownRow;
import org.java.life.smarthome.domain.dto.PeriodSeriesRow;
import org.java.life.smarthome.domain.dto.TopProductAnalyticsRow;
import org.java.life.smarthome.entity.SiteVisit;

import java.util.List;

/**
 * 全站与商品访问点击统计 Mapper（提供按日/月/年、来源国家、热门商品的聚合查询）。
 */
@Mapper
public interface SiteVisitMapper extends BaseMapper<SiteVisit> {

    @Select("""
        SELECT period,
               SUM(CASE WHEN event_type = 2 THEN 1 ELSE 0 END) AS clicks,
               SUM(CASE WHEN event_type = 1 THEN 1 ELSE 0 END) AS views,
               COUNT(*) AS total
        FROM (
            SELECT SUBSTRING(CAST(visited_at AS VARCHAR), 1, #{prefixLen}) AS period,
                   event_type
            FROM site_visit
        ) t
        GROUP BY period
        ORDER BY period DESC
        LIMIT #{limit}
        """)
    List<PeriodSeriesRow> aggregateByPeriod(@Param("prefixLen") int prefixLen, @Param("limit") int limit);

    @Select("""
        SELECT country_code AS country,
               COUNT(*) AS events,
               SUM(CASE WHEN event_type = 2 THEN 1 ELSE 0 END) AS clicks
        FROM site_visit
        GROUP BY country_code
        ORDER BY events DESC
        LIMIT 12
        """)
    List<CountryBreakdownRow> aggregateByCountry();

    @Select("""
        SELECT sv.product_id,
               COALESCE(p.title, sv.page_path) AS title,
               SUM(CASE WHEN sv.event_type = 2 THEN 1 ELSE 0 END) AS clicks,
               SUM(CASE WHEN sv.event_type = 1 THEN 1 ELSE 0 END) AS views,
               COUNT(*) AS total
        FROM site_visit sv
        LEFT JOIN product p ON p.id = sv.product_id
        WHERE sv.product_id IS NOT NULL
        GROUP BY sv.product_id, p.title, sv.page_path
        ORDER BY total DESC
        LIMIT 12
        """)
    List<TopProductAnalyticsRow> aggregateTopProducts();
}
