package org.java.life.smarthome.service;

import org.java.life.smarthome.domain.dto.MailAccountUpsertRequest;
import org.java.life.smarthome.domain.dto.SendProductInquiryEmailRequest;
import org.java.life.smarthome.domain.response.MailProviderOptionResponse;
import org.java.life.smarthome.entity.MailAccount;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.enums.MailKind;

import java.util.List;

/**
 * 多邮箱服务商配置与发信服务接口（负责 OTT 登录邮件、客户多选产品询价及测试邮件）。
 */
public interface EmailDispatchService {

    /**
     * 获取系统支持的全部邮箱服务商枚举及默认 SMTP 参数。
     */
    List<MailProviderOptionResponse> listProviders();

    /**
     * 查询后台配置的全部发件邮箱账号。
     */
    List<MailAccount> listAccounts();

    /**
     * 统计后台已配置的发件邮箱账号总数。
     */
    int countAccounts();

    /**
     * 新增或更新发件邮箱账号。
     */
    MailAccount upsertAccount(Long id, MailAccountUpsertRequest req);

    /**
     * 将指定发件邮箱设为当前默认生效发件箱。
     */
    MailAccount setDefaultAccount(Long id);

    /**
     * 删除指定发件邮箱账号配置。
     */
    boolean deleteAccount(Long id);

    /**
     * 查询最近的邮件发送记录。
     */
    List<MailRecord> listRecentRecords(int limit);

    /**
     * 按邮件类型统计发送记录总数。
     */
    int countRecordsByType(MailKind type);

    /**
     * 发送后台管理员一次性邮箱登录（OTT）Magic Link 邮件。
     */
    MailRecord sendOttEmail(String toEmail, String magicLink);

    /**
     * 发送前台客户多选产品采购询价邮件。
     */
    MailRecord sendProductInquiryEmail(SendProductInquiryEmailRequest req);

    /**
     * 发送 SMTP 配置连通性测试邮件。
     */
    MailRecord sendTestEmail(String toEmail);
}
