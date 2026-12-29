package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.Protocol;
import org.java.life.smarthome.mapper.ProtocolMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 通信协议字典数据访问层。
 */
@Repository
public class ProtocolRepository extends CrudRepository<ProtocolMapper, Protocol> {

    /**
     * 按协议名称升序查询全部通信协议。
     */
    public List<Protocol> listOrdered() {
        LambdaQueryWrapper<Protocol> queryWrapper = Wrappers.<Protocol>lambdaQuery()
            .orderByAsc(Protocol::getName);
        return list(queryWrapper);
    }
}
