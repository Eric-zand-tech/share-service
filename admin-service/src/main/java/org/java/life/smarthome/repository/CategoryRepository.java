package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.Category;
import org.java.life.smarthome.mapper.CategoryMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CategoryRepository extends CrudRepository<CategoryMapper, Category> {

    public List<Category> listOrdered(boolean activeOnly) {
        LambdaQueryWrapper<Category> queryWrapper = Wrappers.<Category>lambdaQuery()
                .eq(activeOnly, Category::getActive, true)
                .orderByAsc(Category::getSortOrder)
                .orderByAsc(Category::getName);
        return list(queryWrapper);
    }
}
