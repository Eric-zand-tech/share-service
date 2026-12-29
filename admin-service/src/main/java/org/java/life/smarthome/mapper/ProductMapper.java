package org.java.life.smarthome.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.java.life.smarthome.entity.Product;

@Mapper
public interface ProductMapper extends BaseMapper<Product> {}
