package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.Product;
import org.java.life.smarthome.enums.ProductStatus;
import org.java.life.smarthome.mapper.ProductMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Objects;

/**
 * 商品主表数据访问层。
 */
@Repository
public class ProductRepository extends CrudRepository<ProductMapper, Product> {

    /**
     * 按分类 ID 与上架状态筛选商品列表。
     */
    public List<Product> search(Long categoryId, ProductStatus status, boolean includeAllStatuses) {
        ProductStatus effectiveStatus = Objects.nonNull(status)
            ? status
            : (!includeAllStatuses ? ProductStatus.ACTIVE : null);
        LambdaQueryWrapper<Product> queryWrapper = Wrappers.<Product>lambdaQuery()
            .eq(Objects.nonNull(effectiveStatus), Product::getStatus, effectiveStatus)
            .eq(Objects.nonNull(categoryId), Product::getCategoryId, categoryId)
            .orderByDesc(Product::getUpdatedAt)
            .orderByAsc(Product::getTitle);
        return list(queryWrapper);
    }
}
