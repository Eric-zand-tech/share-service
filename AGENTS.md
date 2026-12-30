# Repository Engineering Rules (Mandatory)

Before writing or modifying ANY code in this repository, you MUST read and strictly follow the corresponding specification documents — **DO NOT deviate from the documented architecture, layouts, visual styles, or coding conventions without explicit user approval**:
- **Overall Standards**: [docs/DEVELOPMENT_STANDARDS.md](docs/DEVELOPMENT_STANDARDS.md)
- **Backend (`admin-service`)**: [docs/BACKEND_STANDARDS.md](docs/BACKEND_STANDARDS.md) — MUST read before modifying any Java / SQL / Gradle file in `admin-service`.
- **Frontend (`portal-service`)**: [docs/FRONTEND_STANDARDS.md](docs/FRONTEND_STANDARDS.md) — MUST read before modifying any Next.js / React / CSS file in `portal-service` (strictly preserves Apple-style storefront billboards/2-Up layout and traditional left-sidebar admin console layout).

## Non-Negotiable Rules
1. **Multi-Module Layout**: `share-service` is the Gradle `rootProject`, containing `admin-service` (Java) and `portal-service` (Next.js).
2. **Backend Stack**: **Pure Java 27** + **Gradle (Kotlin DSL)** + **Spring Boot 4.2.1** + **MyBatis-Plus** + **H2 (in-memory dev) / PostgreSQL (prod)**.
   - Do **NOT** add Kotlin compiler/runtime dependencies (`kotlin-reflect`, `jackson-module-kotlin`) to `admin-service`.
   - Do **NOT** add `spring-boot-starter-jdbc`; all persistence MUST use **MyBatis-Plus**.
   - Domain entity classes MUST NOT have an `Entity` suffix (e.g., `Product`, `ProductSku`, `Category`, `MailAccount`) and MUST NOT declare field default initializers (`= ...`).
3. **Authentication & Redis Caching**:
   - Admin login MUST use Spring Security built-in **Email One-Time Token (OTT)** (`oneTimeTokenLogin`) backed by **Redis** (`RedisOneTimeTokenService`, TTL + atomic `GETDEL`).
   - Ephemeral data & read-heavy caches MUST use **Redis** (`spring-boot-starter-data-redis` + `@EnableCaching`). Do **NOT** use any JVM in-memory caches or stores (except temporary H2 DB).
   - Do **NOT** hardcode credentials, SMTP hosts, or business defaults in domain entity classes.
4. **Strict 4-Layer Architecture**: `controller -> service -> repository -> mapper`.
   - **`service` MUST NEVER import or inject any `mapper`**. All DB access from `service` MUST go through `repository`.
   - `controller` MUST NEVER inject `repository` or `mapper`.
5. **No Reinventing the Wheel & Clean Idiomatic Spring Code**:
   - Reuse Spring Boot, Spring Security OTT (`oneTimeTokenLogin` + Spring Session Data Redis), MyBatis-Plus (`BaseMapper`, `CrudRepository`, `LambdaQueryWrapper`), Jakarta Validation, `JavaMailSender`, `PropertyMapper`, and Aliyun OSS SDK V2 (`OSSClient` as a Spring `@Bean`).
   - **String & Collection Checks**: NEVER write manual `str != null && !str.isBlank()` or `str == null || str.isBlank()`; ALWAYS use `org.springframework.util.StringUtils.hasText(...)` (and `org.springframework.util.CollectionUtils.isEmpty(...)` for collections).
   - **Boundary Validation Only**: ALWAYS validate request inputs (including `MultipartFile`, non-empty checks, MIME types, formats, ranges) at the Controller entry point using Jakarta Bean Validation (`@Valid`, built-in or custom `@Constraint` annotations like `@ValidMediaFile`). NEVER duplicate redundant null/empty/format parameter checks in `service` classes.
   - **File Uploads**: ALWAYS use standard `multipart/form-data` with Spring `MultipartFile` (NEVER Base64 JSON).
   - **MyBatis-Plus & SQL-First Rules**:
     - ALWAYS construct simple queries/updates via `Wrappers.<T>lambdaQuery()` / `Wrappers.<T>lambdaUpdate()` assigned to an explicit `LambdaQueryWrapper<T>` / `LambdaUpdateWrapper<T>` variable, and use the built-in boolean condition overload (`.eq(cond, ...)`) instead of external `if (...)` blocks. NEVER write `new LambdaQueryWrapper<>()` or `var q = ...`.
     - **XML-Only Custom SQL**: NEVER use `@Select`/`@Insert`/`@Update`/`@Delete` annotations in `mapper/`; put all custom SQL in `src/main/resources/mapper/*.xml`.
     - **SQL-First & Batch I/O**: ALWAYS perform filtering, case-insensitive fuzzy search (`LOWER(col) LIKE #{pattern}`), relational filtering (`JOIN`/`EXISTS`), and counting (`COUNT(*)`) in SQL — NEVER load full/truncated tables into Java memory to filter via `stream().filter(...)` or count via `.size()`. ALWAYS batch-load associations with `IN (...)` and batch-write with `saveBatch`/`updateBatchById`/`removeByIds` instead of per-row queries/writes inside loops.
   - **Javadoc Style**: ALWAYS use standard multi-line Javadoc (`/**\n * ...\n */`), never single-line `/** ... */`.
   - **Method Formatting Style**: ALWAYS format Java methods (including all getters/setters) as standard multi-line blocks with 4-space indentation and a blank line between methods (`public String getId() {\n    return id;\n}`); NEVER write single-line methods like `public String getId() { return id; }`.
6. **Product Showcase & GEO Model**: Pure B2B showcase site (no orders/cart/subscribers); normalized 12-table schema (`product` -> `product_media` max 9 images + 1 video each with AI `alt_source`, `product_sku` 1:N with `sku_code` only, `product_price_tier` 1:N tiered batch pricing); product descriptions are stored as Markdown (`rich_content_md`).
