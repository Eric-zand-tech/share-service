package org.java.life.smarthome.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.java.life.smarthome.entity.Product;

import java.util.List;

/**
 * 商品主表 Mapper（多条件筛选与模糊查询 SQL 统一维护于 resources/mapper/ProductMapper.xml）。
 */
@Mapper
public interface ProductMapper extends BaseMapper<Product> {

    /**
     * 按分类 ID、状态编码、协议编码及关键字（标题/简介/SKU 编码模糊匹配）在数据库层筛选商品列表。
     */
    List<Product> search(
        @Param("categoryId") Long categoryId,
        @Param("statusCode") Integer statusCode,
        @Param("protocolCode") String protocolCode,
        @Param("keywordPattern") String keywordPattern
    );
}
