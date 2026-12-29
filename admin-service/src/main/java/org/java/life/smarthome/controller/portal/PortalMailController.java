package org.java.life.smarthome.controller.portal;

import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.SendProductInquiryEmailRequest;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.service.EmailDispatchService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 前台公开 — 客户多选产品发送采购询价邮件接口（无需登录）。
 */
@RestController
@RequestMapping("/api/portal/mail")
public class PortalMailController {

    private final EmailDispatchService emailDispatchService;

    public PortalMailController(EmailDispatchService emailDispatchService) {
        this.emailDispatchService = emailDispatchService;
    }

    /**
     * 客户勾选一个或多个意向产品后直接发送采购询价邮件至业务收件箱。
     */
    @PostMapping("/inquiry")
    public ResponseEntity<MailRecord> sendProductInquiry(@Valid @RequestBody SendProductInquiryEmailRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(emailDispatchService.sendProductInquiryEmail(req));
    }
}
