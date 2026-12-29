package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductCertification;
import org.java.life.smarthome.mapper.ProductCertificationMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 商品-合规证书关联数据访问层。
 */
@Repository
public class ProductCertificationRepository extends CrudRepository<ProductCertificationMapper, ProductCertification> {

    /**
     * 查询指定商品关联的全部证书 ID 列表。
     */
    public List<Long> listCertificationIdsByProductId(Long productId) {
        LambdaQueryWrapper<ProductCertification> queryWrapper = Wrappers.<ProductCertification>lambdaQuery()
            .eq(ProductCertification::getProductId, productId);
        return list(queryWrapper)
            .stream()
            .map(ProductCertification::getCertificationId)
            .toList();
    }

    /**
     * 清空指定商品的全部证书关联。
     */
    public void deleteByProductId(Long productId) {
        LambdaQueryWrapper<ProductCertification> queryWrapper = Wrappers.<ProductCertification>lambdaQuery()
            .eq(ProductCertification::getProductId, productId);
        remove(queryWrapper);
    }
}
