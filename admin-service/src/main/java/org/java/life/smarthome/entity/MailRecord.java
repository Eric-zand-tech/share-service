package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import org.java.life.smarthome.enums.MailKind;
import org.java.life.smarthome.enums.MailSendStatus;

import java.time.OffsetDateTime;

/**
 * 邮件发送记录表（mail_record）：记录 OTT 登录邮件、客户多选产品发出的采购询价邮件及测试邮件。
 */
@TableName("mail_record")
public class MailRecord {
    /**
     * 记录主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 使用的发件邮箱配置 ID（关联 mail_account.id）
     */
    private Long accountId;
    /**
     * 收件人邮箱
     */
    private String toEmail;
    /**
     * 邮件主题
     */
    private String subject;
    /**
     * 邮件类型（OTT / PRODUCT_INQUIRY / TEST）
     */
    private MailKind kind;
    /**
     * 客户多选的意向商品 ID 列表（逗号分隔）
     */
    private String selectedProductIds;
    /**
     * 发送状态（SENT / UNCONFIGURED / FAILED）
     */
    private MailSendStatus status;
    /**
     * 发送结果详情或错误原因
     */
    private String detail;
    /**
     * 发送时间
     */
    private OffsetDateTime createdAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }

    public String getToEmail() {
        return toEmail;
    }

    public void setToEmail(String toEmail) {
        this.toEmail = toEmail;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public MailKind getKind() {
        return kind;
    }

    public void setKind(MailKind kind) {
        this.kind = kind;
    }

    public String getSelectedProductIds() {
        return selectedProductIds;
    }

    public void setSelectedProductIds(String selectedProductIds) {
        this.selectedProductIds = selectedProductIds;
    }

    public MailSendStatus getStatus() {
        return status;
    }

    public void setStatus(MailSendStatus status) {
        this.status = status;
    }

    public String getDetail() {
        return detail;
    }

    public void setDetail(String detail) {
        this.detail = detail;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
