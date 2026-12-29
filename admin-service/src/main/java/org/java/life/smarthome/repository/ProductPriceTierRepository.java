package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductPriceTier;
import org.java.life.smarthome.mapper.ProductPriceTierMapper;
import org.springframework.stereotype.Repository;
import org.springframework.util.CollectionUtils;

import java.util.List;

/**
 * SKU 批次阶梯采购价数据访问层。
 */
@Repository
public class ProductPriceTierRepository extends CrudRepository<ProductPriceTierMapper, ProductPriceTier> {

    /**
     * 按起始数量升序批量查询多个 SKU 的价格阶梯。
     */
    public List<ProductPriceTier> listBySkuIds(List<Long> skuIds) {
        if (CollectionUtils.isEmpty(skuIds)) {
            return List.of();
        }
        LambdaQueryWrapper<ProductPriceTier> queryWrapper = Wrappers.<ProductPriceTier>lambdaQuery()
            .in(ProductPriceTier::getSkuId, skuIds)
            .orderByAsc(ProductPriceTier::getMinQty);
        return list(queryWrapper);
    }

    /**
     * 批量删除指定 SKU 集合关联的所有价格阶梯。
     */
    public void deleteBySkuIds(List<Long> skuIds) {
        if (CollectionUtils.isEmpty(skuIds)) {
            return;
        }
        LambdaQueryWrapper<ProductPriceTier> queryWrapper = Wrappers.<ProductPriceTier>lambdaQuery()
            .in(ProductPriceTier::getSkuId, skuIds);
        remove(queryWrapper);
    }
}
