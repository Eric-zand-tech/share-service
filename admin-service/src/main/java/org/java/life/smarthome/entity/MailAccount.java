package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import org.java.life.smarthome.enums.MailProvider;

import java.time.OffsetDateTime;

/**
 * 后台多邮箱发件配置表（mail_account）：支持配置多套不同服务商邮箱（163/126/QQ/Gmail/Outlook/Hotmail/Custom）。
 */
@TableName("mail_account")
public class MailAccount {
    /**
     * 邮箱配置主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 邮箱服务商类型枚举
     */
    private MailProvider provider;
    /**
     * 配置名称（如 163 业务发件箱）
     */
    private String accountName;
    /**
     * SMTP 服务器地址
     */
    private String smtpHost;
    /**
     * SMTP 端口号
     */
    private Integer smtpPort;
    /**
     * 是否启用 SSL（FALSE 则启用 STARTTLS）
     */
    private Boolean sslEnabled;
    /**
     * SMTP 登录账号
     */
    private String username;
    /**
     * SMTP 授权码/密码
     */
    private String authPassword;
    /**
     * 发件人展示名
     */
    private String fromName;
    /**
     * 发件人邮箱地址
     */
    private String fromEmail;
    /**
     * 回复邮箱 / 接收客户询价邮件的业务邮箱
     */
    private String replyTo;
    /**
     * 是否为当前默认生效发件箱
     */
    private Boolean isDefault;
    /**
     * 是否启用该配置
     */
    private Boolean active;
    /**
     * 最后修改时间
     */
    private OffsetDateTime updatedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public MailProvider getProvider() {
        return provider;
    }

    public void setProvider(MailProvider provider) {
        this.provider = provider;
    }

    public String getAccountName() {
        return accountName;
    }

    public void setAccountName(String accountName) {
        this.accountName = accountName;
    }

    public String getSmtpHost() {
        return smtpHost;
    }

    public void setSmtpHost(String smtpHost) {
        this.smtpHost = smtpHost;
    }

    public Integer getSmtpPort() {
        return smtpPort;
    }

    public void setSmtpPort(Integer smtpPort) {
        this.smtpPort = smtpPort;
    }

    public Boolean getSslEnabled() {
        return sslEnabled;
    }

    public void setSslEnabled(Boolean sslEnabled) {
        this.sslEnabled = sslEnabled;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getAuthPassword() {
        return authPassword;
    }

    public void setAuthPassword(String authPassword) {
        this.authPassword = authPassword;
    }

    public String getFromName() {
        return fromName;
    }

    public void setFromName(String fromName) {
        this.fromName = fromName;
    }

    public String getFromEmail() {
        return fromEmail;
    }

    public void setFromEmail(String fromEmail) {
        this.fromEmail = fromEmail;
    }

    public String getReplyTo() {
        return replyTo;
    }

    public void setReplyTo(String replyTo) {
        this.replyTo = replyTo;
    }

    public Boolean getIsDefault() {
        return isDefault;
    }

    public void setIsDefault(Boolean isDefault) {
        this.isDefault = isDefault;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
