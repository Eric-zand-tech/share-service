package org.java.life.smarthome.controller.admin;

import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.ProductFaqUpsertRequest;
import org.java.life.smarthome.domain.response.ProductFaqResponse;
import org.java.life.smarthome.service.ProductFaqService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 管理后台 — 商品 FAQ 管理接口（需管理员登录鉴权）。
 */
@RestController
@RequestMapping("/api/admin/faqs")
public class AdminFaqController {

    private final ProductFaqService productFaqService;

    public AdminFaqController(ProductFaqService productFaqService) {
        this.productFaqService = productFaqService;
    }

    /**
     * 查询商品 FAQ 列表（支持按商品 ID 与关键词筛选）。
     */
    @GetMapping
    public ResponseEntity<List<ProductFaqResponse>> list(
        @RequestParam(required = false) Long productId,
        @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(productFaqService.listFaqs(productId, q));
    }

    /**
     * 为指定商品新增一条 FAQ。
     */
    @PostMapping
    public ResponseEntity<ProductFaqResponse> create(@Valid @RequestBody ProductFaqUpsertRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(productFaqService.upsertFaq(null, req));
    }

    /**
     * 更新指定商品 FAQ。
     */
    @PutMapping("/{id}")
    public ResponseEntity<ProductFaqResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody ProductFaqUpsertRequest req
    ) {
        return ResponseEntity.ok(productFaqService.upsertFaq(id, req));
    }

    /**
     * 删除指定商品 FAQ。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return productFaqService.deleteFaq(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }
}
