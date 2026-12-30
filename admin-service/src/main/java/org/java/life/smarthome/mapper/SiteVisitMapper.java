package org.java.life.smarthome.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.java.life.smarthome.domain.dto.CountryBreakdownRow;
import org.java.life.smarthome.domain.dto.PeriodSeriesRow;
import org.java.life.smarthome.domain.dto.TopProductAnalyticsRow;
import org.java.life.smarthome.entity.SiteVisit;

import java.util.List;

/**
 * 全站与商品访问点击统计 Mapper（聚合查询 SQL 统一维护于 resources/mapper/SiteVisitMapper.xml）。
 */
@Mapper
public interface SiteVisitMapper extends BaseMapper<SiteVisit> {

    /**
     * 按时间前缀长度（日/月/年）聚合点击量与页面浏览量趋势。
     */
    List<PeriodSeriesRow> aggregateByPeriod(@Param("prefixLen") int prefixLen, @Param("limit") int limit);

    /**
     * 按访客来源国家代码聚合访问事件与点击量（Top 12）。
     */
    List<CountryBreakdownRow> aggregateByCountry();

    /**
     * 聚合热门商品点击量与浏览量排行（Top 12）。
     */
    List<TopProductAnalyticsRow> aggregateTopProducts();
}
