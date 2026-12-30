package org.java.life.smarthome.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.java.life.smarthome.domain.response.ProductFaqResponse;
import org.java.life.smarthome.entity.ProductFaq;

import java.util.List;

/**
 * 商品 FAQ 表（product_faq）Mapper（关联查询 SQL 统一维护于 resources/mapper/ProductFaqMapper.xml）。
 */
@Mapper
public interface ProductFaqMapper extends BaseMapper<ProductFaq> {

    /**
     * 按商品 ID、启用状态与关键字（大小写无关模糊匹配问题/解答）关联查询 FAQ 及所属商品标题。
     */
    List<ProductFaqResponse> searchWithProductTitle(
        @Param("productId") Long productId,
        @Param("activeOnly") boolean activeOnly,
        @Param("keywordPattern") String keywordPattern
    );
}
