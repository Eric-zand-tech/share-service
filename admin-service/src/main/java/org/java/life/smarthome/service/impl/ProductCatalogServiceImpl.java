package org.java.life.smarthome.service.impl;

import org.java.life.smarthome.domain.dto.*;
import org.java.life.smarthome.domain.response.*;
import org.java.life.smarthome.entity.*;
import org.java.life.smarthome.enums.CurrencyCode;
import org.java.life.smarthome.enums.ProductMediaType;
import org.java.life.smarthome.enums.ProductStatus;
import org.java.life.smarthome.repository.*;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 商品目录核心服务：负责商品主表、媒体资源（最多 9 图 + 1 视频及各自 AI altSource）、多规格、批次阶梯采购价、分类、通信协议及合规证书的查询与维护。
 */
@Service
public class ProductCatalogServiceImpl implements ProductCatalogService {

    private static final int MAX_IMAGES = 9;
    private static final int MAX_VIDEOS = 1;

    private final ProductRepository productRepository;
    private final ProductMediaRepository productMediaRepository;
    private final ProductProtocolRepository productProtocolRepository;
    private final ProductCertificationRepository productCertificationRepository;
    private final ProductSkuRepository productSkuRepository;
    private final ProductPriceTierRepository productPriceTierRepository;
    private final ProductFaqRepository productFaqRepository;
    private final CategoryRepository categoryRepository;
    private final ProtocolRepository protocolRepository;
    private final CertificationRepository certificationRepository;

    public ProductCatalogServiceImpl(
        ProductRepository productRepository,
        ProductMediaRepository productMediaRepository,
        ProductProtocolRepository productProtocolRepository,
        ProductCertificationRepository productCertificationRepository,
        ProductSkuRepository productSkuRepository,
        ProductPriceTierRepository productPriceTierRepository,
        ProductFaqRepository productFaqRepository,
        CategoryRepository categoryRepository,
        ProtocolRepository protocolRepository,
        CertificationRepository certificationRepository
    ) {
        this.productRepository = productRepository;
        this.productMediaRepository = productMediaRepository;
        this.productProtocolRepository = productProtocolRepository;
        this.productCertificationRepository = productCertificationRepository;
        this.productSkuRepository = productSkuRepository;
        this.productPriceTierRepository = productPriceTierRepository;
        this.productFaqRepository = productFaqRepository;
        this.categoryRepository = categoryRepository;
        this.protocolRepository = protocolRepository;
        this.certificationRepository = certificationRepository;
    }

    /**
     * 按分类 ID、协议编码、标题关键字与状态筛选商品列表。
     */
    @Override
    public List<ProductResponse> listProducts(
        Long categoryId,
        String protocolCode,
        String q,
        ProductStatus status,
        boolean includeAllStatuses
    ) {
        List<Product> products = productRepository.search(categoryId, status, includeAllStatuses);
        List<ProductResponse> views = products.stream().map(this::toProductView).toList();

        if (StringUtils.hasText(protocolCode) && !"all".equalsIgnoreCase(protocolCode)) {
            String needle = protocolCode.toLowerCase();
            views = views.stream()
                .filter(p -> p.protocols().stream().anyMatch(pr -> pr.getCode().equalsIgnoreCase(needle)))
                .toList();
        }
        if (StringUtils.hasText(q)) {
            String needle = q.toLowerCase();
            views = views.stream()
                .filter(p ->
                    p.title().toLowerCase().contains(needle)
                        || p.summary().toLowerCase().contains(needle)
                        || p.skus().stream().anyMatch(s -> s.skuCode().toLowerCase().contains(needle))
                )
                .toList();
        }
        return views;
    }

    /**
     * 按商品主键 ID 查询单个商品完整展示详情（含图集/视频及各自 altSource、协议、证书、多规格与批次阶梯采购价）。
     */
    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.getById(id);
        return product != null ? toProductView(product) : null;
    }

    /**
     * 新增或更新商品，在事务内同步维护媒体资源（最多 9 图 + 1 视频）、协议关联、证书关联、多规格及批次阶梯采购价，并清理缓存。
     */
    @Transactional
    @CacheEvict(cacheNames = {"products", "productDetail"}, allEntries = true)
    public ProductResponse upsertProduct(Long existingId, ProductUpsertRequest req) {
        validateCategoryExists(req.categoryId());
        validateMediaLimits(req.media());

        Product existing = existingId != null ? productRepository.getById(existingId) : null;
        OffsetDateTime now = OffsetDateTime.now();

        Product entity = existing != null ? existing : new Product();
        entity.setId(existing != null ? existing.getId() : req.id());
        entity.setCategoryId(req.categoryId());
        entity.setTitle(req.title());
        entity.setSummary(req.summary() != null ? req.summary() : "");
        entity.setRichContentMd(req.richContentMd() != null ? req.richContentMd() : "");
        entity.setSeoTitle(StringUtils.hasText(req.seoTitle()) ? req.seoTitle() : req.title());
        entity.setSeoDescription(StringUtils.hasText(req.seoDescription()) ? req.seoDescription() : entity.getSummary());
        entity.setAltSource(req.altSource() != null ? req.altSource() : "");
        entity.setStatus(req.status() != null ? req.status() : ProductStatus.ACTIVE);
        if (existing == null) {
            entity.setCreatedAt(now);
        }
        entity.setUpdatedAt(now);

        productRepository.saveOrUpdate(entity);
        Long productId = entity.getId();
        syncProductMedia(productId, req.media());
        syncProductProtocols(productId, req.protocolIds());
        syncProductCertifications(productId, req.certificationIds());
        syncProductSkus(productId, req.skus());

        return toProductView(entity);
    }

    /**
     * 快速变更商品上架/下架/草稿状态，并清理商品缓存。
     */
    @Override
    @Transactional
    @CacheEvict(cacheNames = {"products", "productDetail"}, allEntries = true)
    public ProductResponse updateProductStatus(Long id, ProductStatus status) {
        Product existing = productRepository.getById(id);
        if (existing == null) {
            return null;
        }
        existing.setStatus(status);
        existing.setUpdatedAt(OffsetDateTime.now());
        productRepository.updateById(existing);
        return toProductView(existing);
    }

    /**
     * 级联删除商品及其关联的媒体资源、协议、证书、多规格与批次阶梯采购价，并清理商品缓存。
     */
    @Transactional
    @CacheEvict(cacheNames = {"products", "productDetail"}, allEntries = true)
    public boolean deleteProduct(Long id) {
        List<Long> skuIds = productSkuRepository.listByProductId(id).stream()
            .map(ProductSku::getId)
            .toList();
        productPriceTierRepository.deleteBySkuIds(skuIds);
        productSkuRepository.deleteByProductId(id);
        productMediaRepository.deleteByProductId(id);
        productProtocolRepository.deleteByProductId(id);
        productCertificationRepository.deleteByProductId(id);
        productFaqRepository.deleteByProductId(id);
        return productRepository.removeById(id);
    }

    /**
     * 统计全站已配置的商品 SKU 总数（用于后台仪表盘 KPI）。
     */
    public int countAllSkus() {
        return (int) productSkuRepository.count();
    }

    /**
     * 查询商品分类列表（按 sort_order 升序，结果缓存至 Redis）。
     */
    @Cacheable(cacheNames = "categories", key = "#activeOnly")
    public List<Category> listCategories(boolean activeOnly) {
        return categoryRepository.listOrdered(activeOnly);
    }

    /**
     * 新增或更新商品分类，并清理分类缓存。
     */
    @CacheEvict(cacheNames = "categories", allEntries = true)
    public Category upsertCategory(Long id, CategoryUpsertRequest req) {
        Category e = new Category();
        e.setId(id);
        e.setName(req.name());
        e.setDescription(req.description() != null ? req.description() : "");
        e.setSortOrder(req.sortOrder() != null ? req.sortOrder() : 10);
        e.setActive(req.active() != null ? req.active() : true);
        e.setCreatedAt(OffsetDateTime.now());
        categoryRepository.saveOrUpdate(e);
        return e;
    }

    /**
     * 删除指定商品分类，并清理分类缓存。
     */
    @CacheEvict(cacheNames = "categories", allEntries = true)
    public boolean deleteCategory(Long id) {
        return categoryRepository.removeById(id);
    }

    /**
     * 查询全部通信协议类型列表（结果缓存至 Redis）。
     */
    @Cacheable(cacheNames = "protocols", key = "'all'")
    public List<Protocol> listProtocols() {
        return protocolRepository.listOrdered();
    }

    /**
     * 新增通信协议类型，并清理协议缓存。
     */
    @CacheEvict(cacheNames = "protocols", allEntries = true)
    public Protocol upsertProtocol(ProtocolUpsertRequest req) {
        Protocol e = new Protocol();
        e.setCode(req.code().toLowerCase().replaceAll("[^a-z0-9_-]+", ""));
        e.setName(req.name());
        e.setDescription(req.description() != null ? req.description() : "");
        protocolRepository.saveOrUpdate(e);
        return e;
    }

    /**
     * 删除指定通信协议类型，并清理协议缓存。
     */
    @CacheEvict(cacheNames = "protocols", allEntries = true)
    public boolean deleteProtocol(Long id) {
        return protocolRepository.removeById(id);
    }

    /**
     * 查询全部合规认证证书列表（按证书名称升序，结果缓存至 Redis）。
     */
    @Cacheable(cacheNames = "certifications", key = "'all'")
    public List<Certification> listCertifications() {
        return certificationRepository.listOrdered();
    }

    /**
     * 新增合规认证证书（含简称、全称及选填证书编号），并清理证书缓存。
     */
    @CacheEvict(cacheNames = "certifications", allEntries = true)
    public Certification upsertCertification(CertificationUpsertRequest req) {
        Certification e = new Certification();
        e.setName(req.name());
        e.setFullName(req.fullName());
        e.setCertificateNo(StringUtils.hasText(req.certificateNo()) ? req.certificateNo() : null);
        certificationRepository.saveOrUpdate(e);
        return e;
    }

    /**
     * 删除指定合规认证证书，并清理证书缓存。
     */
    @CacheEvict(cacheNames = "certifications", allEntries = true)
    public boolean deleteCertification(Long id) {
        return certificationRepository.removeById(id);
    }

    /**
     * 将 Product 实体及其关联分类、媒体（图集+视频）、协议、证书、多规格与批次阶梯价组装为前端响应模型。
     */
    public ProductResponse toProductView(Product p) {
        Category cat = categoryRepository.getById(p.getCategoryId());
        String catName = cat != null ? cat.getName() : "";

        List<ProductMedia> mediaList = productMediaRepository.listByProductId(p.getId());
        List<ProductMediaResponse> images = new ArrayList<>();
        ProductMediaResponse video = null;
        for (ProductMedia m : mediaList) {
            ProductMediaResponse mr = new ProductMediaResponse(
                m.getId(),
                m.getMediaType(),
                m.getUrl(),
                m.getAltSource() != null ? m.getAltSource() : "",
                m.getSortOrder() != null ? m.getSortOrder() : 0
            );
            if (m.getMediaType() == ProductMediaType.VIDEO) {
                if (video == null) {
                    video = mr;
                }
            } else if (images.size() < MAX_IMAGES) {
                images.add(mr);
            }
        }

        List<Long> protoIds = productProtocolRepository.listProtocolIdsByProductId(p.getId());
        Map<Long, Protocol> protoMap = protocolRepository.listOrdered().stream()
            .collect(Collectors.toMap(Protocol::getId, Function.identity(), (a, b) -> a));
        List<Protocol> protocols = protoIds.stream()
            .map(protoMap::get)
            .filter(pr -> pr != null)
            .toList();

        List<Long> certIds = productCertificationRepository.listCertificationIdsByProductId(p.getId());
        Map<Long, Certification> certMap = certificationRepository.listOrdered().stream()
            .collect(Collectors.toMap(Certification::getId, Function.identity(), (a, b) -> a));
        List<Certification> certifications = certIds.stream()
            .map(certMap::get)
            .filter(c -> c != null)
            .toList();

        List<ProductSku> skus = productSkuRepository.listByProductId(p.getId());
        List<Long> skuIds = skus.stream().map(ProductSku::getId).toList();
        Map<Long, List<ProductPriceTierResponse>> tiersBySku = productPriceTierRepository
            .listBySkuIds(skuIds)
            .stream()
            .collect(Collectors.groupingBy(
                ProductPriceTier::getSkuId,
                Collectors.mapping(
                    t -> new ProductPriceTierResponse(
                        t.getId(),
                        t.getMinQty(),
                        t.getMaxQty(),
                        t.getUnitPrice(),
                        t.getCurrency()
                    ),
                    Collectors.toList()
                )
            ));

        List<ProductSkuResponse> skuResponses = skus.stream()
            .map(s -> new ProductSkuResponse(
                s.getId(),
                s.getSkuCode(),
                s.getSortOrder() != null ? s.getSortOrder() : 0,
                tiersBySku.getOrDefault(s.getId(), List.of())
            ))
            .toList();

        List<ProductFaqResponse> faqResponses = productFaqRepository.listActiveByProductId(p.getId())
            .stream()
            .map(f -> new ProductFaqResponse(
                f.getId(),
                f.getProductId(),
                p.getTitle(),
                f.getQuestion(),
                f.getAnswer(),
                f.getSortOrder() != null ? f.getSortOrder() : 0,
                Boolean.TRUE.equals(f.getVisibleToVisitor()),
                Boolean.TRUE.equals(f.getActive()),
                String.valueOf(f.getCreatedAt()),
                String.valueOf(f.getUpdatedAt())
            ))
            .toList();

        return new ProductResponse(
            p.getId(),
            p.getCategoryId(),
            catName,
            p.getTitle(),
            p.getSummary(),
            p.getRichContentMd(),
            p.getSeoTitle(),
            p.getSeoDescription(),
            p.getAltSource(),
            p.getStatus(),
            images,
            video,
            protocols,
            certifications,
            skuResponses,
            faqResponses,
            String.valueOf(p.getCreatedAt()),
            String.valueOf(p.getUpdatedAt())
        );
    }

    private void validateCategoryExists(Long categoryId) {
        if (categoryId == null || categoryRepository.getById(categoryId) == null) {
            throw new IllegalArgumentException("Invalid categoryId: " + categoryId);
        }
    }

    private void validateMediaLimits(List<ProductMediaRequest> media) {
        if (media == null) {
            return;
        }
        long imageCount = media.stream().filter(m -> m.mediaType() == ProductMediaType.IMAGE).count();
        long videoCount = media.stream().filter(m -> m.mediaType() == ProductMediaType.VIDEO).count();
        if (imageCount > MAX_IMAGES) {
            throw new IllegalArgumentException("Maximum " + MAX_IMAGES + " images allowed per product.");
        }
        if (videoCount > MAX_VIDEOS) {
            throw new IllegalArgumentException("Maximum " + MAX_VIDEOS + " video allowed per product.");
        }
    }

    private void syncProductMedia(Long productId, List<ProductMediaRequest> media) {
        if (media == null) {
            return;
        }
        productMediaRepository.deleteByProductId(productId);
        int idx = 0;
        for (ProductMediaRequest mr : media) {
            ProductMedia m = new ProductMedia();
            m.setProductId(productId);
            m.setMediaType(mr.mediaType());
            m.setUrl(mr.url());
            m.setAltSource(mr.altSource() != null ? mr.altSource() : "");
            m.setSortOrder(mr.sortOrder() != null ? mr.sortOrder() : idx);
            idx++;
            productMediaRepository.save(m);
        }
    }

    private void syncProductProtocols(Long productId, List<Long> protocolIds) {
        if (protocolIds == null) {
            return;
        }
        productProtocolRepository.deleteByProductId(productId);
        for (Long pid : protocolIds.stream().distinct().toList()) {
            ProductProtocol pp = new ProductProtocol();
            pp.setProductId(productId);
            pp.setProtocolId(pid);
            productProtocolRepository.save(pp);
        }
    }

    private void syncProductCertifications(Long productId, List<Long> certificationIds) {
        if (certificationIds == null) {
            return;
        }
        productCertificationRepository.deleteByProductId(productId);
        for (Long cid : certificationIds.stream().distinct().toList()) {
            ProductCertification pc = new ProductCertification();
            pc.setProductId(productId);
            pc.setCertificationId(cid);
            productCertificationRepository.save(pc);
        }
    }

    private void syncProductSkus(Long productId, List<ProductSkuRequest> skus) {
        if (skus == null) {
            return;
        }
        List<Long> oldIds = productSkuRepository.listByProductId(productId).stream()
            .map(ProductSku::getId)
            .toList();
        productPriceTierRepository.deleteBySkuIds(oldIds);
        productSkuRepository.deleteByProductId(productId);

        int idx = 1;
        for (ProductSkuRequest sr : skus) {
            ProductSku s = new ProductSku();
            s.setId(sr.id());
            s.setProductId(productId);
            s.setSkuCode(sr.skuCode());
            s.setSortOrder(sr.sortOrder() != null ? sr.sortOrder() : idx++);
            productSkuRepository.save(s);

            if (sr.priceTiers() != null) {
                for (PriceTierRequest tr : sr.priceTiers()) {
                    ProductPriceTier tier = new ProductPriceTier();
                    tier.setSkuId(s.getId());
                    tier.setMinQty(tr.minQty());
                    tier.setMaxQty(tr.maxQty());
                    tier.setUnitPrice(tr.unitPrice());
                    tier.setCurrency(tr.currency() != null ? tr.currency() : CurrencyCode.USD);
                    productPriceTierRepository.save(tier);
                }
            }
        }
    }
}
