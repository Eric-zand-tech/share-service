package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductSku;
import org.java.life.smarthome.mapper.ProductSkuMapper;
import org.springframework.stereotype.Repository;
import org.springframework.util.CollectionUtils;

import java.util.List;

/**
 * 商品 SKU 规格数据访问层。
 */
@Repository
public class ProductSkuRepository extends CrudRepository<ProductSkuMapper, ProductSku> {

    /**
     * 按排序权重升序查询指定商品下的全部 SKU 规格。
     */
    public List<ProductSku> listByProductId(Long productId) {
        LambdaQueryWrapper<ProductSku> queryWrapper = Wrappers.<ProductSku>lambdaQuery()
            .eq(ProductSku::getProductId, productId)
            .orderByAsc(ProductSku::getSortOrder)
            .orderByAsc(ProductSku::getCode);
        return list(queryWrapper);
    }

    /**
     * 按排序权重升序批量查询多个商品下的全部 SKU 规格。
     */
    public List<ProductSku> listByProductIds(List<Long> productIds) {
        if (CollectionUtils.isEmpty(productIds)) {
            return List.of();
        }
        LambdaQueryWrapper<ProductSku> queryWrapper = Wrappers.<ProductSku>lambdaQuery()
            .in(ProductSku::getProductId, productIds)
            .orderByAsc(ProductSku::getSortOrder)
            .orderByAsc(ProductSku::getCode);
        return list(queryWrapper);
    }

    /**
     * 删除指定商品下的全部 SKU 规格。
     */
    public void deleteByProductId(Long productId) {
        LambdaQueryWrapper<ProductSku> queryWrapper = Wrappers.<ProductSku>lambdaQuery()
            .eq(ProductSku::getProductId, productId);
        remove(queryWrapper);
    }
}
