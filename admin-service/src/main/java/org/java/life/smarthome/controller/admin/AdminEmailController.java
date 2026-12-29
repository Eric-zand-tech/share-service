package org.java.life.smarthome.controller.admin;

import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.MailAccountUpsertRequest;
import org.java.life.smarthome.domain.dto.TestEmailRequest;
import org.java.life.smarthome.domain.response.MailAdminOverviewResponse;
import org.java.life.smarthome.entity.MailAccount;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.service.EmailDispatchService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 管理后台 — 多邮箱服务商配置（163/126/QQ/Gmail/Outlook/Hotmail/Custom 枚举管控）与测试发信接口。
 */
@RestController
@RequestMapping("/api/admin/settings/email")
public class AdminEmailController {

    private final EmailDispatchService emailDispatchService;

    public AdminEmailController(EmailDispatchService emailDispatchService) {
        this.emailDispatchService = emailDispatchService;
    }

    /**
     * 获取支持的邮箱服务商枚举、全部已配置发件箱及最近 30 条发信记录。
     */
    @GetMapping
    public ResponseEntity<MailAdminOverviewResponse> overview() {
        return ResponseEntity.ok(new MailAdminOverviewResponse(
            emailDispatchService.listProviders(),
            emailDispatchService.listAccounts(),
            emailDispatchService.listRecentRecords(30)
        ));
    }

    /**
     * 新增发件邮箱账号配置。
     */
    @PostMapping("/accounts")
    public ResponseEntity<MailAccount> createAccount(@Valid @RequestBody MailAccountUpsertRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(emailDispatchService.upsertAccount(null, req));
    }

    /**
     * 更新指定发件邮箱账号配置。
     */
    @PutMapping("/accounts/{id}")
    public ResponseEntity<MailAccount> updateAccount(
        @PathVariable Long id,
        @Valid @RequestBody MailAccountUpsertRequest req
    ) {
        return ResponseEntity.ok(emailDispatchService.upsertAccount(id, req));
    }

    /**
     * 将指定发件邮箱切换为当前默认生效发件箱。
     */
    @PatchMapping("/accounts/{id}/default")
    public ResponseEntity<MailAccount> setDefault(@PathVariable Long id) {
        MailAccount updated = emailDispatchService.setDefaultAccount(id);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    /**
     * 删除指定发件邮箱配置。
     */
    @DeleteMapping("/accounts/{id}")
    public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        return emailDispatchService.deleteAccount(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }

    /**
     * 使用当前默认发件箱发送一封测试邮件以验证连通性。
     */
    @PostMapping("/test")
    public ResponseEntity<MailRecord> sendTest(@Valid @RequestBody TestEmailRequest req) {
        return ResponseEntity.ok(emailDispatchService.sendTestEmail(req.toEmail()));
    }
}
