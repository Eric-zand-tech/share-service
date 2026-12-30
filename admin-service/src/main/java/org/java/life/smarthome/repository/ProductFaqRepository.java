package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductFaq;
import org.java.life.smarthome.mapper.ProductFaqMapper;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Objects;

/**
 * 商品 FAQ 数据访问仓储（唯一允许操作 ProductFaqMapper 的层）。
 */
@Repository
public class ProductFaqRepository extends CrudRepository<ProductFaqMapper, ProductFaq> {

    /**
     * 按商品 ID、启用状态与关键词查询 FAQ 列表（按 sort_order、id 升序）。
     */
    public List<ProductFaq> search(Long productId, boolean activeOnly, String q) {
        boolean hasQuery = StringUtils.hasText(q);
        LambdaQueryWrapper<ProductFaq> queryWrapper = Wrappers.<ProductFaq>lambdaQuery()
            .eq(Objects.nonNull(productId), ProductFaq::getProductId, productId)
            .eq(activeOnly, ProductFaq::getActive, true)
            .and(hasQuery, wrapper -> wrapper
                .like(ProductFaq::getQuestion, q)
                .or()
                .like(ProductFaq::getAnswer, q)
            )
            .orderByAsc(ProductFaq::getProductId)
            .orderByAsc(ProductFaq::getSortOrder)
            .orderByAsc(ProductFaq::getId);
        return list(queryWrapper);
    }

    /**
     * 按商品 ID 查询已启用的 FAQ 列表（用于前台商品详情页与 GEO 输出）。
     */
    public List<ProductFaq> listActiveByProductId(Long productId) {
        LambdaQueryWrapper<ProductFaq> queryWrapper = Wrappers.<ProductFaq>lambdaQuery()
            .eq(ProductFaq::getProductId, productId)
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
