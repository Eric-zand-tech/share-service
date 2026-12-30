package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.domain.response.ProductFaqResponse;
import org.java.life.smarthome.entity.ProductFaq;
import org.java.life.smarthome.mapper.ProductFaqMapper;
import org.springframework.stereotype.Repository;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

import java.util.List;

/**
 * 商品 FAQ 数据访问仓储（唯一允许操作 ProductFaqMapper 的层）。
 */
@Repository
public class ProductFaqRepository extends CrudRepository<ProductFaqMapper, ProductFaq> {

    /**
     * 按商品 ID、启用状态与关键词关联查询 FAQ 列表及所属商品标题（大小写无关匹配）。
     */
    public List<ProductFaqResponse> searchWithProductTitle(Long productId, boolean activeOnly, String q) {
        String keywordPattern = StringUtils.hasText(q)
            ? "%" + q.toLowerCase() + "%"
            : null;
        return baseMapper.searchWithProductTitle(productId, activeOnly, keywordPattern);
    }

    /**
     * 批量查询多个商品已启用的 FAQ 列表（用于商品列表与详情页组装，避免 N+1）。
     */
    public List<ProductFaq> listActiveByProductIds(List<Long> productIds) {
        if (CollectionUtils.isEmpty(productIds)) {
            return List.of();
        }
        LambdaQueryWrapper<ProductFaq> queryWrapper = Wrappers.<ProductFaq>lambdaQuery()
            .in(ProductFaq::getProductId, productIds)
            .eq(ProductFaq::getActive, true)
            .orderByAsc(ProductFaq::getSortOrder)
            .orderByAsc(ProductFaq::getId);
        return list(queryWrapper);
    }

    /**
     * 级联删除指定商品关联的全部 FAQ。
     */
    public void deleteByProductId(Long productId) {
        LambdaQueryWrapper<ProductFaq> queryWrapper = Wrappers.<ProductFaq>lambdaQuery()
            .eq(ProductFaq::getProductId, productId);
        remove(queryWrapper);
    }
}
