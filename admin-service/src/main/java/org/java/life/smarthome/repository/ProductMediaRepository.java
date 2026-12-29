package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.ProductMedia;
import org.java.life.smarthome.mapper.ProductMediaMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 商品媒体资源数据访问层。
 */
@Repository
public class ProductMediaRepository extends CrudRepository<ProductMediaMapper, ProductMedia> {

    /**
     * 按排序权重升序查询指定商品的全部图片与视频。
     */
    public List<ProductMedia> listByProductId(Long productId) {
        LambdaQueryWrapper<ProductMedia> queryWrapper = Wrappers.<ProductMedia>lambdaQuery()
            .eq(ProductMedia::getProductId, productId)
            .orderByAsc(ProductMedia::getSortOrder);
        return list(queryWrapper);
    }

    /**
     * 删除指定商品关联的全部媒体记录。
     */
    public void deleteByProductId(Long productId) {
        LambdaQueryWrapper<ProductMedia> queryWrapper = Wrappers.<ProductMedia>lambdaQuery()
            .eq(ProductMedia::getProductId, productId);
        remove(queryWrapper);
    }
}
