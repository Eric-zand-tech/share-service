package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductProtocol;
import org.java.life.smarthome.mapper.ProductProtocolMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 商品-通信协议关联数据访问层。
 */
@Repository
public class ProductProtocolRepository extends CrudRepository<ProductProtocolMapper, ProductProtocol> {

    /**
     * 查询指定商品关联的全部协议 ID 列表。
     */
    public List<Long> listProtocolIdsByProductId(Long productId) {
        LambdaQueryWrapper<ProductProtocol> queryWrapper = Wrappers.<ProductProtocol>lambdaQuery()
            .eq(ProductProtocol::getProductId, productId);
        return list(queryWrapper)
            .stream()
            .map(ProductProtocol::getProtocolId)
            .toList();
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
