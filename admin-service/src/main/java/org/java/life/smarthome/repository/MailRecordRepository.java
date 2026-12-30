package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.enums.MailKind;
import org.java.life.smarthome.mapper.MailRecordMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Objects;

/**
 * 邮件发送记录数据访问层。
 */
@Repository
public class MailRecordRepository extends CrudRepository<MailRecordMapper, MailRecord> {

    /**
     * 按发送时间倒序查询最近的邮件发送记录。
     */
    public List<MailRecord> listRecent(int limit) {
        LambdaQueryWrapper<MailRecord> queryWrapper = Wrappers.<MailRecord>lambdaQuery()
            .orderByDesc(MailRecord::getId)
            .last("LIMIT " + Math.max(1, limit));
        return list(queryWrapper);
    }

    /**
     * 按邮件类型统计发送记录总数。
     */
    public long countByType(MailKind type) {
        LambdaQueryWrapper<MailRecord> queryWrapper = Wrappers.<MailRecord>lambdaQuery()
            .eq(Objects.nonNull(type), MailRecord::getType, type);
        return count(queryWrapper);
    }
}
