package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductProtocol;
import org.java.life.smarthome.mapper.ProductProtocolMapper;
import org.springframework.stereotype.Repository;
import org.springframework.util.CollectionUtils;

import java.util.List;

/**
 * 商品-通信协议关联数据访问层。
 */
@Repository
public class ProductProtocolRepository extends CrudRepository<ProductProtocolMapper, ProductProtocol> {

    /**
     * 批量查询多个商品关联的全部协议关系记录。
     */
    public List<ProductProtocol> listByProductIds(List<Long> productIds) {
        if (CollectionUtils.isEmpty(productIds)) {
            return List.of();
        }
        LambdaQueryWrapper<ProductProtocol> queryWrapper = Wrappers.<ProductProtocol>lambdaQuery()
            .in(ProductProtocol::getProductId, productIds);
        return list(queryWrapper);
    }

    /**
     * 清空指定商品的全部协议关联。
     */
    public void deleteByProductId(Long productId) {
        LambdaQueryWrapper<ProductProtocol> queryWrapper = Wrappers.<ProductProtocol>lambdaQuery()
            .eq(ProductProtocol::getProductId, productId);
        remove(queryWrapper);
    }
}
