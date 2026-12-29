package org.java.life.smarthome.controller.admin;

import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.CertificationUpsertRequest;
import org.java.life.smarthome.entity.Certification;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 管理后台 — 合规认证证书管理接口（需管理员登录鉴权）。
 */
@RestController
@RequestMapping("/api/admin/certifications")
public class AdminCertificationController {

    private final ProductCatalogService productCatalogService;

    public AdminCertificationController(ProductCatalogService productCatalogService) {
        this.productCatalogService = productCatalogService;
    }

    /**
     * 查询全部合规认证证书列表。
     */
    @GetMapping
    public ResponseEntity<List<Certification>> list() {
        return ResponseEntity.ok(productCatalogService.listCertifications());
    }

    /**
     * 新增合规认证证书。
     */
    @PostMapping
    public ResponseEntity<Certification> create(@Valid @RequestBody CertificationUpsertRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(productCatalogService.upsertCertification(req));
    }

    /**
     * 删除指定合规认证证书。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return productCatalogService.deleteCertification(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }
}
