package org.java.life.smarthome.service.impl;

import org.java.life.smarthome.domain.dto.MailAccountUpsertRequest;
import org.java.life.smarthome.domain.dto.SendProductInquiryEmailRequest;
import org.java.life.smarthome.domain.response.MailProviderOptionResponse;
import org.java.life.smarthome.entity.MailAccount;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.entity.Product;
import org.java.life.smarthome.enums.MailKind;
import org.java.life.smarthome.enums.MailProvider;
import org.java.life.smarthome.enums.MailSendStatus;
import org.java.life.smarthome.repository.MailAccountRepository;
import org.java.life.smarthome.repository.MailRecordRepository;
import org.java.life.smarthome.repository.ProductRepository;
import org.java.life.smarthome.service.EmailDispatchService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Properties;
import java.util.stream.Collectors;

/**
 * 多邮箱服务商配置与发信服务：支持 163/126/QQ/Gmail/Outlook/Hotmail/Custom 枚举管控，负责发送 OTT、客户多选产品询价及测试邮件。
 */
@Service
public class EmailDispatchServiceImpl implements EmailDispatchService {

    private final MailAccountRepository mailAccountRepository;
    private final MailRecordRepository mailRecordRepository;
    private final ProductRepository productRepository;

    public EmailDispatchServiceImpl(
        MailAccountRepository mailAccountRepository,
        MailRecordRepository mailRecordRepository,
        ProductRepository productRepository
    ) {
        this.mailAccountRepository = mailAccountRepository;
        this.mailRecordRepository = mailRecordRepository;
        this.productRepository = productRepository;
    }

    /**
     * 获取系统支持的全部邮箱服务商枚举及默认 SMTP 参数。
     */
    public List<MailProviderOptionResponse> listProviders() {
        return Arrays.stream(MailProvider.values())
            .map(p -> new MailProviderOptionResponse(
                p,
                p.getDisplayName(),
                p.getDefaultHost(),
                p.getDefaultPort(),
                p.isDefaultSsl()
            ))
            .toList();
    }

    /**
     * 查询后台配置的全部发件邮箱账号（结果缓存至 Redis）。
     */
    @Cacheable(cacheNames = "emailSettings", key = "'accounts'")
    public List<MailAccount> listAccounts() {
        return mailAccountRepository.listAllOrdered();
    }

    /**
     * 统计后台已配置的发件邮箱账号总数。
     */
    @Override
    public int countAccounts() {
        return (int) mailAccountRepository.count();
    }

    /**
     * 新增或更新发件邮箱账号（若未传 host/port/ssl 则自动使用所选 MailProvider 枚举的默认参数）。
     */
    @Transactional
    @CacheEvict(cacheNames = "emailSettings", allEntries = true)
    public MailAccount upsertAccount(Long id, MailAccountUpsertRequest req) {
        MailProvider provider = req.provider();
        String host = StringUtils.hasText(req.smtpHost())
            ? req.smtpHost()
            : provider.getDefaultHost();
        if (!StringUtils.hasText(host)) {
            throw new IllegalArgumentException("SMTP host is required for CUSTOM provider.");
        }
        int port = req.smtpPort() != null ? req.smtpPort() : provider.getDefaultPort();
        boolean ssl = req.sslEnabled() != null ? req.sslEnabled() : provider.isDefaultSsl();
        boolean isDefault = Boolean.TRUE.equals(req.isDefault()) || mailAccountRepository.count() == 0;

        if (isDefault) {
            mailAccountRepository.clearAllDefaults();
        }

        MailAccount account = new MailAccount();
        account.setId(id);
        account.setProvider(provider);
        account.setName(req.name());
        account.setSmtpHost(host);
        account.setSmtpPort(port);
        account.setSslEnabled(ssl);
        account.setUsername(req.username());
        account.setPassword(req.password());
        account.setFromName(req.fromName() != null ? req.fromName() : "AURAON Smart Home");
        account.setFromEmail(req.fromEmail());
        account.setReplyTo(req.replyTo() != null ? req.replyTo() : req.fromEmail());
        account.setIsDefault(isDefault);
        account.setActive(req.active() == null || req.active());
        account.setUpdatedAt(OffsetDateTime.now());
        mailAccountRepository.saveOrUpdate(account);
        return account;
    }

    /**
     * 将指定发件邮箱设为当前默认生效发件箱。
     */
    @Transactional
    @CacheEvict(cacheNames = "emailSettings", allEntries = true)
    public MailAccount setDefaultAccount(Long id) {
        MailAccount target = mailAccountRepository.getById(id);
        if (target == null) {
            return null;
        }
        mailAccountRepository.clearAllDefaults();
        target.setIsDefault(true);
        target.setActive(true);
        target.setUpdatedAt(OffsetDateTime.now());
        mailAccountRepository.updateById(target);
        return target;
    }

    /**
     * 删除指定发件邮箱账号配置。
     */
    @CacheEvict(cacheNames = "emailSettings", allEntries = true)
    public boolean deleteAccount(Long id) {
        return mailAccountRepository.removeById(id);
    }

    /**
     * 查询最近的邮件发送记录。
     */
    public List<MailRecord> listRecentRecords(int limit) {
        return mailRecordRepository.listRecent(limit);
    }

    /**
     * 按邮件类型统计发送记录总数。
     */
    @Override
    public int countRecordsByType(MailKind type) {
        return (int) mailRecordRepository.countByType(type);
    }

    /**
     * 发送后台管理员一次性邮箱登录（OTT）Magic Link 邮件。
     */
    public MailRecord sendOttEmail(String toEmail, String magicLink) {
        String body = """
            Hello,

            Click this one-time magic link (valid for 5 minutes) to sign in to the AURAON Admin Console:

            %s

            If you did not request this sign-in, please ignore this email.
            """.formatted(magicLink);
        return dispatch(toEmail, "Your AURAON Admin One-Time Magic Link", body, MailKind.OTT, "");
    }

    /**
     * 发送前台客户多选产品采购询价邮件（将客户所选多个产品汇总发送至业务收件箱，并记入 mail_record）。
     */
    public MailRecord sendProductInquiryEmail(SendProductInquiryEmailRequest req) {
        List<Long> ids = req.productIds().stream().distinct().toList();
        List<Product> products = productRepository.listByIds(ids);
        String idCsv = ids.stream().map(String::valueOf).collect(Collectors.joining(","));
        String productLines = CollectionUtils.isEmpty(products)
            ? idCsv
            : products.stream()
                .map(p -> "- " + p.getTitle() + " (/products/" + p.getId() + ")")
                .collect(Collectors.joining("\n"));

        MailAccount activeAccount = mailAccountRepository.findActiveDefault();
        String salesRecipient = (activeAccount != null && StringUtils.hasText(activeAccount.getReplyTo()))
            ? activeAccount.getReplyTo()
            : (activeAccount != null ? activeAccount.getFromEmail() : req.email());

        String subject = "[Product Inquiry] " + req.contactName()
            + (StringUtils.hasText(req.companyName()) ? " (" + req.companyName() + ")" : "")
            + " — " + ids.size() + " Product(s)";

        String body = """
            New B2B Product Inquiry

            Contact : %s
            Company : %s
            Email   : %s
            Country : %s
            Est.Qty : %s

            Selected Products:
            %s

            Message:
            %s
            """.formatted(
            req.contactName(),
            req.companyName() != null ? req.companyName() : "-",
            req.email(),
            req.country() != null ? req.country() : "-",
            req.estimatedQuantity() != null ? req.estimatedQuantity() + " pcs" : "-",
            productLines,
            req.message()
        );

        return dispatch(salesRecipient, subject, body, MailKind.PRODUCT_INQUIRY, idCsv);
    }

    /**
     * 发送 SMTP 配置连通性测试邮件。
     */
    public MailRecord sendTestEmail(String toEmail) {
        return dispatch(
            toEmail,
            "[AURAON SMTP Test] Email configuration check",
            "Your AURAON SMTP mail account is configured and working properly.",
            MailKind.TEST,
            ""
        );
    }

    private MailRecord dispatch(
        String toEmail,
        String subject,
        String body,
        MailKind type,
        String productIds
    ) {
        MailAccount cfg = mailAccountRepository.findActiveDefault();
        MailSendStatus status = MailSendStatus.UNCONFIGURED;
        String detail = "No active SMTP mail account configured in Admin -> Email / SMTP";

        if (cfg != null && StringUtils.hasText(cfg.getSmtpHost())
            && cfg.getSmtpPort() != null && cfg.getSmtpPort() > 0) {
            try {
                JavaMailSenderImpl sender = new JavaMailSenderImpl();
                sender.setHost(cfg.getSmtpHost());
                sender.setPort(cfg.getSmtpPort());
                sender.setUsername(cfg.getUsername());
                sender.setPassword(cfg.getPassword());
                Properties props = new Properties();
                props.put("mail.smtp.auth", "true");
                if (Boolean.TRUE.equals(cfg.getSslEnabled())) {
                    props.put("mail.smtp.ssl.enable", "true");
                } else {
                    props.put("mail.smtp.starttls.enable", "true");
                }
                props.put("mail.smtp.connectiontimeout", "5000");
                props.put("mail.smtp.timeout", "5000");
                sender.setJavaMailProperties(props);

                SimpleMailMessage msg = new SimpleMailMessage();
                msg.setFrom(StringUtils.hasText(cfg.getFromName())
                    ? cfg.getFromName() + " <" + cfg.getFromEmail() + ">"
                    : cfg.getFromEmail());
                if (StringUtils.hasText(cfg.getReplyTo())) {
                    msg.setReplyTo(cfg.getReplyTo());
                }
                msg.setTo(toEmail);
                msg.setSubject(subject);
                msg.setText(body);
                sender.send(msg);
                status = MailSendStatus.SENT;
                detail = cfg.getProvider().getDisplayName() + " (" + cfg.getSmtpHost() + ":" + cfg.getSmtpPort() + ")";
            } catch (Exception ex) {
                status = MailSendStatus.FAILED;
                detail = "SMTP error: " + ex.getMessage();
            }
        }

        MailRecord record = new MailRecord();
        record.setAccountId(cfg != null ? cfg.getId() : null);
        record.setToEmail(toEmail);
        record.setSubject(subject);
        record.setType(type);
        record.setProductIds(productIds);
        record.setStatus(status);
        record.setDetail(detail);
        record.setCreatedAt(OffsetDateTime.now());
        mailRecordRepository.save(record);
        return record;
    }
}
