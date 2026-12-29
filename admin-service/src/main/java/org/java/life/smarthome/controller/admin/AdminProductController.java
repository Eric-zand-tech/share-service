package org.java.life.smarthome.controller.admin;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import org.java.life.smarthome.domain.dto.ProductStatusUpdateRequest;
import org.java.life.smarthome.domain.dto.ProductUpsertRequest;
import org.java.life.smarthome.domain.response.ProductResponse;
import org.java.life.smarthome.domain.response.UploadImageResponse;
import org.java.life.smarthome.enums.ProductStatus;
import org.java.life.smarthome.service.OssStorageService;
import org.java.life.smarthome.service.ProductCatalogService;
import org.java.life.smarthome.validation.ValidMediaFile;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 管理后台 — 商品管理与阿里云 OSS 媒体上传接口（需管理员登录鉴权）。
 */
@RestController
@RequestMapping("/api/admin")
public class AdminProductController {

    private final ProductCatalogService productCatalogService;
    private final OssStorageService ossStorageService;

    public AdminProductController(
        ProductCatalogService productCatalogService,
        OssStorageService ossStorageService
    ) {
        this.productCatalogService = productCatalogService;
        this.ossStorageService = ossStorageService;
    }

    /**
     * 查询全部商品（支持按分类 ID、协议编码、标题模糊关键字与状态筛选）。
     */
    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> list(
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) String protocol,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) ProductStatus status
    ) {
        return ResponseEntity.ok(productCatalogService.listProducts(categoryId, protocol, q, status, true));
    }

    /**
     * 新增商品（支持最多 9 张图、1 个视频、多规格与批次阶梯采购价）。
     */
    @PostMapping("/products")
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductUpsertRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(productCatalogService.upsertProduct(null, req));
    }

    /**
     * 更新指定商品及其多规格与批次阶梯采购价。
     */
    @PutMapping("/products/{id}")
    public ResponseEntity<ProductResponse> update(@PathVariable Long id, @Valid @RequestBody ProductUpsertRequest req) {
        return ResponseEntity.ok(productCatalogService.upsertProduct(id, req));
    }

    /**
     * 快速变更商品状态（上架 ACTIVE / 草稿 DRAFT / 下架归档 ARCHIVED）。
     */
    @PatchMapping("/products/{id}/status")
    public ResponseEntity<ProductResponse> updateStatus(
        @PathVariable Long id,
        @Valid @RequestBody ProductStatusUpdateRequest req
    ) {
        ProductResponse updated = productCatalogService.updateProductStatus(id, req.status());
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    /**
     * 级联删除指定商品及其所有规格和价格阶梯。
     */
    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return productCatalogService.deleteProduct(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }

    /**
     * 通过标准 multipart/form-data（MultipartFile）流式上传商品图片或展示视频至阿里云 OSS。
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadImageResponse> uploadMedia(
        @RequestPart("file") @ValidMediaFile MultipartFile file
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ossStorageService.uploadMedia(file));
    }

    /**
     * 通过标准 multipart/form-data 批量上传最多 9 个图片/视频文件至阿里云 OSS。
     */
    @PostMapping(value = "/upload/batch", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<UploadImageResponse>> uploadMediaBatch(
        @RequestPart("files")
        @NotEmpty(message = "At least one file is required")
        @Size(max = 9, message = "At most 9 files can be uploaded in a single batch")
        List<@ValidMediaFile MultipartFile> files
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(files.stream().map(ossStorageService::uploadMedia).toList());
    }
}
