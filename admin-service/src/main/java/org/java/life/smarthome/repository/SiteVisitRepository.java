package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.domain.dto.CountryBreakdownRow;
import org.java.life.smarthome.domain.dto.PeriodSeriesRow;
import org.java.life.smarthome.domain.dto.TopProductAnalyticsRow;
import org.java.life.smarthome.entity.SiteVisit;
import org.java.life.smarthome.mapper.SiteVisitMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 全站与商品访问点击统计数据访问层。
 */
@Repository
public class SiteVisitRepository extends CrudRepository<SiteVisitMapper, SiteVisit> {

    /**
     * 按时间前缀长度（10=日 / 7=月 / 4=年）聚合访问与点击趋势。
     */
    public List<PeriodSeriesRow> aggregateByPeriod(int prefixLen, int limit) {
        return baseMapper.aggregateByPeriod(prefixLen, limit);
    }

    /**
     * 按访客来源国家聚合访问量与点击量。
     */
    public List<CountryBreakdownRow> aggregateByCountry() {
        return baseMapper.aggregateByCountry();
    }

    /**
     * 按商品维度聚合热门访问与点击排行。
     */
    public List<TopProductAnalyticsRow> aggregateTopProducts() {
        return baseMapper.aggregateTopProducts();
    }

    /**
     * 按访问时间倒序查询最近的访问明细记录。
     */
    public List<SiteVisit> listRecent(int limit) {
        LambdaQueryWrapper<SiteVisit> queryWrapper = Wrappers.<SiteVisit>lambdaQuery()
            .orderByDesc(SiteVisit::getVisitedAt)
            .last("LIMIT " + Math.max(1, limit));
        return list(queryWrapper);
    }
}
