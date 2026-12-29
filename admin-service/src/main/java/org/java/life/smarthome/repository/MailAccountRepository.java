package org.java.life.smarthome.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.repository.CrudRepository;
import org.java.life.smarthome.entity.MailAccount;
import org.java.life.smarthome.mapper.MailAccountMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 后台多邮箱发件配置数据访问层。
 */
@Repository
public class MailAccountRepository extends CrudRepository<MailAccountMapper, MailAccount> {

    /**
     * 查询全部发件邮箱配置（默认生效的排在最前）。
     */
    public List<MailAccount> listAllOrdered() {
        LambdaQueryWrapper<MailAccount> queryWrapper = Wrappers.<MailAccount>lambdaQuery()
            .orderByDesc(MailAccount::getIsDefault)
            .orderByDesc(MailAccount::getUpdatedAt);
        return list(queryWrapper);
    }

    /**
     * 获取当前默认启用的发件邮箱配置（若未指定默认则取任意一条启用的配置）。
     */
    public MailAccount findActiveDefault() {
        LambdaQueryWrapper<MailAccount> defaultWrapper = Wrappers.<MailAccount>lambdaQuery()
            .eq(MailAccount::getActive, true)
            .eq(MailAccount::getIsDefault, true)
            .last("LIMIT 1");
        MailAccount def = getOne(defaultWrapper);
        if (def != null) {
            return def;
        }
        LambdaQueryWrapper<MailAccount> fallbackWrapper = Wrappers.<MailAccount>lambdaQuery()
            .eq(MailAccount::getActive, true)
            .orderByDesc(MailAccount::getUpdatedAt)
            .last("LIMIT 1");
        return getOne(fallbackWrapper);
    }

    /**
     * 取消所有发件箱的默认标记（在切换新默认发件箱前调用）。
     */
    public void clearAllDefaults() {
        LambdaUpdateWrapper<MailAccount> updateWrapper = Wrappers.<MailAccount>lambdaUpdate()
            .eq(MailAccount::getIsDefault, true)
            .set(MailAccount::getIsDefault, false);
        update(updateWrapper);
    }
}
