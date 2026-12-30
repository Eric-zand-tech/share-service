package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.Product;
import org.java.life.smarthome.enums.ProductStatus;
import org.java.life.smarthome.mapper.ProductMapper;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Objects;

/**
 * 商品主表数据访问层。
 */
@Repository
public class ProductRepository extends CrudRepository<ProductMapper, Product> {

    /**
     * 按分类 ID、通信协议编码、关键字（标题/简介/SKU 编码模糊查询）与上架状态在数据库层筛选商品列表。
     */
    public List<Product> search(
        Long categoryId,
        String protocolCode,
        String q,
        ProductStatus status,
        boolean includeAllStatuses
    ) {
        ProductStatus effectiveStatus = Objects.nonNull(status)
            ? status
            : (!includeAllStatuses ? ProductStatus.ACTIVE : null);
        Integer statusCode = Objects.nonNull(effectiveStatus) ? effectiveStatus.getCode() : null;
        String effectiveProtocolCode = (StringUtils.hasText(protocolCode) && !"all".equalsIgnoreCase(protocolCode))
            ? protocolCode
            : null;
        String keywordPattern = StringUtils.hasText(q)
            ? "%" + q.toLowerCase() + "%"
            : null;

        return baseMapper.search(categoryId, statusCode, effectiveProtocolCode, keywordPattern);
    }
}
