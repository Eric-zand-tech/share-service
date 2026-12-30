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
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * 商品目录核心服务：负责商品主表、媒体资源（最多 9 图 + 1 视频及各自 AI altSource）、多规格、批次阶梯采购价、分类、通信协议及合规证书的查询与维护。
 */
@Service
public class ProductCatalogServiceImpl implements ProductCatalogService {

    private static final int MAX_IMAGES = 9;
    private static final int MAX_VIDEOS = 1;
    private static final int DEFAULT_BATCH_SIZE = 1000;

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
        List<Product> products = productRepository.search(categoryId, protocolCode, q, status, includeAllStatuses);
        return toProductViews(products);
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
        entity.setSummary(req.summary());
        entity.setContent(req.content());
        entity.setSeoTitle(StringUtils.hasText(req.seoTitle()) ? req.seoTitle() : req.title());
        entity.setSeoDescription(StringUtils.hasText(req.seoDescription()) ? req.seoDescription() : entity.getSummary());
        entity.setAltSource(req.altSource());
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
     * 统计全站商品总数（用于后台仪表盘 KPI）。
     */
    @Override
    public int countAllProducts() {
        return (int) productRepository.count();
    }

    /**
     * 统计全站已配置的商品 SKU 总数（用于后台仪表盘 KPI）。
     */
    @Override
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
        e.setDescription(req.description());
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
        e.setDescription(req.description());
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
     * 将单个 Product 实体及其关联数据组装为前端响应模型。
     */
    @Override
    public ProductResponse toProductView(Product p) {
        return toProductViews(List.of(p)).getFirst();
    }

    /**
     * 批量将商品列表组装为完整响应模型（按 productIds 一次性批量查询关联表，杜绝 N+1 查询）。
     */
    private List<ProductResponse> toProductViews(List<Product> products) {
        if (CollectionUtils.isEmpty(products)) {
            return List.of();
        }

        List<Long> productIds = products.stream().map(Product::getId).toList();
        List<Long> categoryIds = products.stream()
            .map(Product::getCategoryId)
            .filter(Objects::nonNull)
            .distinct()
            .toList();

        Map<Long, String> categoryNameById = CollectionUtils.isEmpty(categoryIds)
            ? Map.of()
            : categoryRepository.listByIds(categoryIds).stream()
                .collect(Collectors.toMap(Category::getId, Category::getName, (a, b) -> a));

        Map<Long, List<ProductMedia>> mediaByProductId = productMediaRepository.listByProductIds(productIds).stream()
            .collect(Collectors.groupingBy(ProductMedia::getProductId));

        Map<Long, List<Long>> protocolIdsByProductId = productProtocolRepository.listByProductIds(productIds).stream()
            .collect(Collectors.groupingBy(
                ProductProtocol::getProductId,
                Collectors.mapping(ProductProtocol::getProtocolId, Collectors.toList())
            ));
        Map<Long, Protocol> protocolById = CollectionUtils.isEmpty(protocolIdsByProductId)
            ? Map.of()
            : protocolRepository.listOrdered().stream()
                .collect(Collectors.toMap(Protocol::getId, Function.identity(), (a, b) -> a));

        Map<Long, List<Long>> certIdsByProductId = productCertificationRepository.listByProductIds(productIds).stream()
            .collect(Collectors.groupingBy(
                ProductCertification::getProductId,
                Collectors.mapping(ProductCertification::getCertificationId, Collectors.toList())
            ));
        Map<Long, Certification> certById = CollectionUtils.isEmpty(certIdsByProductId)
            ? Map.of()
            : certificationRepository.listOrdered().stream()
                .collect(Collectors.toMap(Certification::getId, Function.identity(), (a, b) -> a));

        List<ProductSku> allSkus = productSkuRepository.listByProductIds(productIds);
        List<Long> allSkuIds = allSkus.stream().map(ProductSku::getId).toList();
        Map<Long, List<ProductPriceTierResponse>> tiersBySkuId = productPriceTierRepository.listBySkuIds(allSkuIds)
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
        Map<Long, List<ProductSku>> skusByProductId = allSkus.stream()
            .collect(Collectors.groupingBy(ProductSku::getProductId));

        Map<Long, List<ProductFaq>> faqsByProductId = productFaqRepository.listActiveByProductIds(productIds).stream()
            .collect(Collectors.groupingBy(ProductFaq::getProductId));

        return products.stream()
            .map(p -> buildProductResponse(
                p,
                categoryNameById.getOrDefault(p.getCategoryId(), ""),
                mediaByProductId.getOrDefault(p.getId(), List.of()),
                protocolIdsByProductId.getOrDefault(p.getId(), List.of()),
                protocolById,
                certIdsByProductId.getOrDefault(p.getId(), List.of()),
                certById,
                skusByProductId.getOrDefault(p.getId(), List.of()),
                tiersBySkuId,
                faqsByProductId.getOrDefault(p.getId(), List.of())
            ))
            .toList();
    }

    private ProductResponse buildProductResponse(
        Product p,
        String categoryName,
        List<ProductMedia> mediaList,
        List<Long> protocolIds,
        Map<Long, Protocol> protocolById,
        List<Long> certIds,
        Map<Long, Certification> certById,
        List<ProductSku> skus,
        Map<Long, List<ProductPriceTierResponse>> tiersBySkuId,
        List<ProductFaq> faqs
    ) {
        List<ProductMediaResponse> images = new ArrayList<>();
        ProductMediaResponse video = null;
        for (ProductMedia m : mediaList) {
            ProductMediaResponse mr = new ProductMediaResponse(
                m.getId(),
                m.getType(),
                m.getUrl(),
                m.getAltSource(),
                Objects.nonNull(m.getSortOrder()) ? m.getSortOrder() : 0
            );
            if (m.getType() == ProductMediaType.VIDEO) {
                if (Objects.isNull(video)) {
                    video = mr;
                }
            } else if (images.size() < MAX_IMAGES) {
                images.add(mr);
            }
        }

        List<Protocol> protocols = protocolIds.stream()
            .map(protocolById::get)
            .filter(Objects::nonNull)
            .toList();

        List<Certification> certifications = certIds.stream()
            .map(certById::get)
            .filter(Objects::nonNull)
            .toList();

        List<ProductSkuResponse> skuResponses = skus.stream()
            .map(s -> new ProductSkuResponse(
                s.getId(),
                s.getCode(),
                Objects.nonNull(s.getSortOrder()) ? s.getSortOrder() : 0,
                tiersBySkuId.getOrDefault(s.getId(), List.of())
            ))
            .toList();

        List<ProductFaqResponse> faqResponses = faqs.stream()
            .map(f -> new ProductFaqResponse(
                f.getId(),
                f.getProductId(),
                p.getTitle(),
                f.getQuestion(),
                f.getAnswer(),
                Objects.nonNull(f.getSortOrder()) ? f.getSortOrder() : 0,
                Boolean.TRUE.equals(f.getVisible()),
                Boolean.TRUE.equals(f.getActive()),
                String.valueOf(f.getCreatedAt()),
                String.valueOf(f.getUpdatedAt())
            ))
            .toList();

        return new ProductResponse(
            p.getId(),
            p.getCategoryId(),
            categoryName,
            p.getTitle(),
            p.getSummary(),
            p.getContent(),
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
        long imageCount = media.stream().filter(m -> m.type() == ProductMediaType.IMAGE).count();
        long videoCount = media.stream().filter(m -> m.type() == ProductMediaType.VIDEO).count();
        if (imageCount > MAX_IMAGES) {
            throw new IllegalArgumentException("Maximum " + MAX_IMAGES + " images allowed per product.");
        }
        if (videoCount > MAX_VIDEOS) {
            throw new IllegalArgumentException("Maximum " + MAX_VIDEOS + " video allowed per product.");
        }
    }

    private void syncProductMedia(Long productId, List<ProductMediaRequest> media) {
        if (Objects.isNull(media)) {
            return;
        }
        productMediaRepository.deleteByProductId(productId);
        List<ProductMedia> entities = IntStream.range(0, media.size())
            .mapToObj(i -> toProductMedia(productId, media.get(i), i))
            .toList();
        if (!CollectionUtils.isEmpty(entities)) {
            productMediaRepository.saveBatch(entities, DEFAULT_BATCH_SIZE);
        }
    }

    private void syncProductProtocols(Long productId, List<Long> protocolIds) {
        if (Objects.isNull(protocolIds)) {
            return;
        }
        productProtocolRepository.deleteByProductId(productId);
        List<ProductProtocol> entities = protocolIds.stream()
            .distinct()
            .map(pid -> toProductProtocol(productId, pid))
            .toList();
        if (!CollectionUtils.isEmpty(entities)) {
            productProtocolRepository.saveBatch(entities, DEFAULT_BATCH_SIZE);
        }
    }

    private void syncProductCertifications(Long productId, List<Long> certificationIds) {
        if (Objects.isNull(certificationIds)) {
            return;
        }
        productCertificationRepository.deleteByProductId(productId);
        List<ProductCertification> entities = certificationIds.stream()
            .distinct()
            .map(cid -> toProductCertification(productId, cid))
            .toList();
        if (!CollectionUtils.isEmpty(entities)) {
            productCertificationRepository.saveBatch(entities, DEFAULT_BATCH_SIZE);
        }
    }

    private void syncProductSkus(Long productId, List<ProductSkuRequest> skus) {
        if (Objects.isNull(skus)) {
            return;
        }
        List<Long> oldIds = productSkuRepository.listByProductId(productId).stream()
            .map(ProductSku::getId)
            .toList();
        productPriceTierRepository.deleteBySkuIds(oldIds);
        productSkuRepository.deleteByProductId(productId);
        if (CollectionUtils.isEmpty(skus)) {
            return;
        }

        List<ProductSku> skuEntities = IntStream.range(0, skus.size())
            .mapToObj(i -> toProductSku(productId, skus.get(i), i + 1))
            .toList();
        productSkuRepository.saveBatch(skuEntities, DEFAULT_BATCH_SIZE);

        List<ProductPriceTier> tierEntities = IntStream.range(0, skus.size())
            .filter(i -> !CollectionUtils.isEmpty(skus.get(i).priceTiers()))
            .boxed()
            .flatMap(i -> skus.get(i).priceTiers().stream()
                .map(tr -> toPriceTier(skuEntities.get(i).getId(), tr)))
            .toList();
        if (!CollectionUtils.isEmpty(tierEntities)) {
            productPriceTierRepository.saveBatch(tierEntities, DEFAULT_BATCH_SIZE);
        }
    }

    private ProductMedia toProductMedia(Long productId, ProductMediaRequest req, int defaultOrder) {
        ProductMedia media = new ProductMedia();
        media.setProductId(productId);
        media.setType(req.type());
        media.setUrl(req.url());
        media.setAltSource(req.altSource());
        media.setSortOrder(Objects.nonNull(req.sortOrder()) ? req.sortOrder() : defaultOrder);
        return media;
    }

    private ProductProtocol toProductProtocol(Long productId, Long protocolId) {
        ProductProtocol pp = new ProductProtocol();
        pp.setProductId(productId);
        pp.setProtocolId(protocolId);
        return pp;
    }

    private ProductCertification toProductCertification(Long productId, Long certificationId) {
        ProductCertification pc = new ProductCertification();
        pc.setProductId(productId);
        pc.setCertificationId(certificationId);
        return pc;
    }

    private ProductSku toProductSku(Long productId, ProductSkuRequest req, int defaultOrder) {
        ProductSku sku = new ProductSku();
        sku.setId(req.id());
        sku.setProductId(productId);
        sku.setCode(req.code());
        sku.setSortOrder(Objects.nonNull(req.sortOrder()) ? req.sortOrder() : defaultOrder);
        return sku;
    }

    private ProductPriceTier toPriceTier(Long skuId, PriceTierRequest req) {
        ProductPriceTier tier = new ProductPriceTier();
        tier.setSkuId(skuId);
        tier.setMinQty(req.minQty());
        tier.setMaxQty(req.maxQty());
        tier.setUnitPrice(req.unitPrice());
        tier.setCurrency(Objects.nonNull(req.currency()) ? req.currency() : CurrencyCode.USD);
        return tier;
    }
}
