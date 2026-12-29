package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.Certification;
import org.java.life.smarthome.mapper.CertificationMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 合规认证证书数据访问层。
 */
@Repository
public class CertificationRepository extends CrudRepository<CertificationMapper, Certification> {

    /**
     * 按证书名称升序查询全部合规认证证书。
     */
    public List<Certification> listOrdered() {
        LambdaQueryWrapper<Certification> queryWrapper = Wrappers.<Certification>lambdaQuery()
            .orderByAsc(Certification::getName);
        return list(queryWrapper);
    }
}
