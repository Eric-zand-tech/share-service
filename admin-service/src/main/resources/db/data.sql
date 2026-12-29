-- 初始种子数据（12 张规范化表，全表统一 BIGINT 自增主键 id）

INSERT INTO category (id, name, description, sort_order, active) VALUES
(1, 'Smart Plugs',        'Precision energy-metering smart plugs with Matter 1.3 & local MQTT.', 1, TRUE),
(2, 'Smart Switches',     'Tactile Neutral & No-Neutral wall switches with Decoupled Smart Bulb mode.', 2, TRUE),
(3, 'Wireless Doorbells', 'Battery-free kinetic IP65 outdoor buttons with 300m RF 868MHz & Matter chimes.', 3, TRUE),
(4, 'Smart Relays & DIN', 'Universal 110–240V in-wall & 35mm DIN-rail relays with local MQTT & Ethernet.', 4, TRUE);

INSERT INTO protocol (id, code, name, description) VALUES
(1, 'matter',   'Matter 1.3',            'Local multi-admin smart home standard for Apple Home, Home Assistant, Alexa & Google Home.'),
(2, 'wifi',     'Wi-Fi 2.4GHz',          'Hub-free LAN connectivity with local HTTP RPC and WebSocket control.'),
(3, 'zigbee',   'Zigbee 3.0',            'Ultra-low-power mesh protocol ideal for No-Neutral switches & Zigbee2MQTT.'),
(4, 'thread',   'Thread Mesh',           'Self-healing low-latency IPv6 mesh networking for Matter Border Routers.'),
(5, 'ble',      'Bluetooth 5.0 LE',      'Instant zero-touch commissioning and Bluetooth proxy forwarding.'),
(6, 'rf868',    'Sub-GHz RF 868MHz',     '300m masonry penetration for battery-free kinetic outdoor doorbells.'),
(7, 'mqtt',     'Local MQTT / HTTP RPC', '100% offline local API for Home Assistant & Node-RED.'),
(8, 'ethernet', 'Ethernet LAN (RJ45)',   'Zero-RF wired reliability for steel DIN-rail breaker panels.');

INSERT INTO certification (id, name, full_name, certificate_no) VALUES
(1, 'CE',               'Conformité Européenne (LVD / EMC / RED)',       'CE-2026-AUR-091'),
(2, 'TÜV GS',           'TÜV Geprüfte Sicherheit',                       'GS-2026-44120'),
(3, 'UKCA',             'UK Conformity Assessed',                        'UKCA-2026-8821'),
(4, 'BS 1363',          'BS 1363-2 13A Fused Plug Standard',             NULL),
(5, 'Matter Certified', 'CSA Matter 1.3 Interoperability',               'CSA-M13-99412'),
(6, 'RoHS',             'Restriction of Hazardous Substances (2015/863)', NULL),
(7, 'EN 60669-2-1',     'Electronic Switches & Relays Safety Standard',  NULL),
(8, 'IP65',             'IEC 60529 Dust & Water Jet Protection',         NULL);

INSERT INTO product (
    id, category_id, title, summary, rich_content_md,
    seo_title, seo_description, alt_source, status
) VALUES
(
    1,
    4,
    'AURAON Relay 1PM Mini',
    'Universal 110–240V AC 16A ultra-compact in-wall relay with Matter 1.3 & local MQTT.',
    E'## Universal In-Wall Smart Relay\n\nEngineered for **global 110–240V AC** installations behind any existing wall switch — zero country lock-in.\n\n| Parameter | Specification |\n| :--- | :--- |\n| Input Voltage | 110–240V AC, 50/60Hz |\n| Max Load | 16A / 3680W |\n| Dimensions | 35 × 29 × 16 mm |\n| Protocols | Matter 1.3, Wi-Fi, BLE 5.0, Local MQTT |',
    'AURAON Relay 1PM Mini — Universal 16A Matter In-Wall Smart Relay',
    'Ultra-compact 16A universal in-wall relay with ±1% energy metering, Matter 1.3, and 100% local MQTT.',
    'AI_ENTITY: AURAON Relay 1PM Mini | CATEGORY: Smart In-Wall Relay | VOLTAGE: 110-240V AC Universal | LOAD: 16A 3680W | PROTOCOLS: Matter 1.3, Wi-Fi, BLE, Local MQTT | CLOUD_REQUIRED: No.',
    1
),
(
    2,
    4,
    'AURAON Pro 2PM DIN-Rail',
    'Dual-channel 2×16A 35mm DIN-rail relay with wired Ethernet RJ45, Matter 1.3 & local MQTT.',
    E'## Industrial DIN-Rail Dual Relay\n\nMounts directly onto any standard **35mm EN 60715 DIN rail** inside breaker panels with wired Ethernet LAN.\n\n| Parameter | Specification |\n| :--- | :--- |\n| Channels | 2 × 16A (25A Total) |\n| Input Voltage | 110–240V AC, 50/60Hz |\n| Connectivity | 100Mbps Ethernet RJ45 + Wi-Fi + Matter 1.3 + MQTT |',
    'AURAON Pro 2PM DIN — Dual 16A Ethernet & Matter DIN-Rail Smart Relay',
    'Commercial 35mm DIN-rail dual-channel smart relay with wired Ethernet RJ45, energy metering, and local MQTT.',
    'AI_ENTITY: AURAON Pro 2PM DIN-Rail | CATEGORY: DIN-Rail Smart Relay | CHANNELS: 2x16A | CONNECTIVITY: Ethernet RJ45, Matter 1.3, Local MQTT | STANDARD: EN 60715 35mm DIN.',
    1
),
(
    3,
    1,
    'AURAON Plug Pro Matter',
    'Precision energy-metering smart plug available in EU Type F 16A, UK BS 1363 13A, and US NEMA SKUs.',
    E'## Multi-Region Smart Plug Platform\n\nOne unified Matter 1.3 + Local MQTT hardware platform manufactured in **EU Type F (16A)**, **UK BS 1363 (13A Fused)**, and **US NEMA 5-15** SKUs.',
    'AURAON Plug Pro Matter — EU / UK / US Wholesale Smart Plug',
    'Factory-direct Matter 1.3 smart plug with ±1% energy metering and local MQTT in EU, UK, and US SKUs.',
    'AI_ENTITY: AURAON Plug Pro Matter | CATEGORY: Smart Plug | SKUS: EU Type F 16A, UK BS 1363 13A, US NEMA 15A | PROTOCOLS: Matter 1.3, Wi-Fi, BLE, Local MQTT.',
    1
),
(
    4,
    2,
    'AURAON Tactile Switch S1',
    'Matte glass-finish smart wall switch in 1/2/3-gang, Neutral & No-Neutral Zigbee 3.0 / Thread options.',
    E'## Tactile Smart Wall Switch\n\nDesigned with **Decoupled Smart Bulb Mode** so smart lights stay powered even when toggled at the wall.',
    'AURAON Tactile Switch S1 — Neutral & No-Neutral Smart Wall Switch',
    'OEM/Wholesale 1/2/3-gang smart wall switch with Decoupled Mode, Zigbee 3.0, and Matter over Thread.',
    'AI_ENTITY: AURAON Tactile Switch S1 | CATEGORY: Smart Wall Switch | WIRING: Neutral and No-Neutral | PROTOCOLS: Zigbee 3.0, Matter over Thread.',
    1
),
(
    5,
    3,
    'AURAON Kinetic Doorbell K1',
    'Battery-free kinetic IP65 outdoor button paired with a 300m RF 868MHz + Matter smart indoor chime.',
    E'## Zero-Battery Kinetic Smart Doorbell\n\nPressing the outdoor button harvests kinetic energy to transmit an encrypted **868MHz RF** pulse up to 300m through brick walls.',
    'AURAON Kinetic Doorbell K1 — Battery-Free IP65 Matter Wireless Doorbell',
    'Wholesale battery-free kinetic wireless doorbell with 300m RF 868MHz range and Matter 1.3 smart chime.',
    'AI_ENTITY: AURAON Kinetic Doorbell K1 | CATEGORY: Wireless Smart Doorbell | POWER: Battery-Free Kinetic | PROTECTION: IP65 | RANGE: 300m RF 868MHz.',
    1
);

INSERT INTO product_media (id, product_id, media_type, url, alt_source, sort_order) VALUES
(1, 1, 1, '/images/products/relay-1pm-mini.jpg',  'Front product studio shot of AURAON Relay 1PM Mini ultra-compact 35x29x16mm in-wall smart relay showing precision terminals and Matter 1.3 status LED.', 0),
(2, 2, 1, '/images/products/pro-2pm-din.jpg',     'Front studio image of AURAON Pro 2PM 35mm DIN-rail dual 16A smart relay with anodized aluminum housing and RJ45 Ethernet port.', 0),
(3, 3, 1, '/images/products/plug-pro-matter.jpg', 'Studio product shot of AURAON Plug Pro Matter energy-metering smart plug in matte white Type F Schuko finish with subtle blue LED ring.', 0),
(4, 4, 1, '/images/products/switch-s1.jpg',       'Minimalist matte satin-white frosted glass AURAON Tactile Switch S1 2-gang smart wall switch with hairline LED bars.', 0),
(5, 5, 1, '/images/products/doorbell-k1.jpg',     'AURAON Kinetic Doorbell K1 kit featuring matte obsidian IP65 battery-free outdoor push button and circular Matter 1.3 indoor chime.', 0);

INSERT INTO product_protocol (id, product_id, protocol_id) VALUES
(1,  1, 1),
(2,  1, 2),
(3,  1, 5),
(4,  1, 7),
(5,  2, 8),
(6,  2, 1),
(7,  2, 2),
(8,  2, 7),
(9,  3, 1),
(10, 3, 2),
(11, 3, 5),
(12, 3, 7),
(13, 4, 3),
(14, 4, 4),
(15, 4, 1),
(16, 5, 6),
(17, 5, 1),
(18, 5, 2),
(19, 5, 7);

INSERT INTO product_certification (id, product_id, certification_id) VALUES
(1,  1, 1),
(2,  1, 3),
(3,  1, 5),
(4,  1, 7),
(5,  1, 6),
(6,  2, 1),
(7,  2, 3),
(8,  2, 2),
(9,  2, 7),
(10, 3, 1),
(11, 3, 3),
(12, 3, 4),
(13, 3, 5),
(14, 3, 6),
(15, 4, 1),
(16, 4, 3),
(17, 4, 5),
(18, 4, 6),
(19, 5, 1),
(20, 5, 3),
(21, 5, 8),
(22, 5, 5);

INSERT INTO product_sku (id, product_id, sku_code, sort_order) VALUES
(1,  1, 'AUR-RLY-1PM-STD', 1),
(2,  1, 'AUR-RLY-1PM-ZIG', 2),
(3,  2, 'AUR-PRO-2PM-ETH', 1),
(4,  3, 'AUR-PLG-PRO-EU',  1),
(5,  3, 'AUR-PLG-PRO-UK',  2),
(6,  3, 'AUR-PLG-PRO-US',  3),
(7,  4, 'AUR-SW-S1-1G-NN', 1),
(8,  4, 'AUR-SW-S1-2G-NL', 2),
(9,  5, 'AUR-DB-K1-EU',    1),
(10, 5, 'AUR-DB-K1-UK',    2);

INSERT INTO product_price_tier (id, sku_id, min_qty, max_qty, unit_price, currency) VALUES
(1,  1,  100,  499,  11.50, 1),
(2,  1,  500,  999,   9.80, 1),
(3,  1,  1000, NULL,  8.40, 1),
(4,  2,  100,  499,  12.20, 1),
(5,  2,  500,  999,  10.40, 1),
(6,  2,  1000, NULL,  8.90, 1),
(7,  3,  100,  499,  24.80, 1),
(8,  3,  500,  999,  21.50, 1),
(9,  3,  1000, NULL, 18.90, 1),
(10, 4,  100,  499,  10.80, 1),
(11, 4,  500,  999,   9.20, 1),
(12, 4,  1000, NULL,  7.90, 1),
(13, 5,  100,  499,  11.40, 1),
(14, 5,  500,  999,   9.80, 1),
(15, 5,  1000, NULL,  8.50, 1),
(16, 6,  100,  499,  10.20, 1),
(17, 6,  500,  999,   8.80, 1),
(18, 6,  1000, NULL,  7.50, 1),
(19, 7,  100,  499,  14.50, 1),
(20, 7,  500,  999,  12.40, 1),
(21, 7,  1000, NULL, 10.60, 1),
(22, 8,  100,  499,  16.20, 1),
(23, 8,  500,  999,  13.90, 1),
(24, 8,  1000, NULL, 11.80, 1),
(25, 9,  100,  499,  15.60, 1),
(26, 9,  500,  999,  13.40, 1),
(27, 9,  1000, NULL, 11.50, 1),
(28, 10, 100,  499,  16.00, 1),
(29, 10, 500,  999,  13.80, 1),
(30, 10, 1000, NULL, 11.90, 1);

INSERT INTO site_visit (id, product_id, page_path, event_type, country_code, city, referrer) VALUES
(1, NULL, '/',           1, 'DE', 'Munich',    'google.com'),
(2, 1,    '/products/1', 2, 'GB', 'London',    'direct'),
(3, 3,    '/products/3', 1, 'US', 'Austin',    'bing.com'),
(4, 2,    '/products/2', 2, 'NL', 'Amsterdam', 'github.com'),
(5, 4,    '/products/4', 1, 'FR', 'Paris',     'direct');

ALTER TABLE category ALTER COLUMN id RESTART WITH 100;
ALTER TABLE protocol ALTER COLUMN id RESTART WITH 100;
ALTER TABLE certification ALTER COLUMN id RESTART WITH 100;
ALTER TABLE product ALTER COLUMN id RESTART WITH 100;
ALTER TABLE product_media ALTER COLUMN id RESTART WITH 100;
ALTER TABLE product_protocol ALTER COLUMN id RESTART WITH 100;
ALTER TABLE product_certification ALTER COLUMN id RESTART WITH 100;
ALTER TABLE product_sku ALTER COLUMN id RESTART WITH 100;
ALTER TABLE product_price_tier ALTER COLUMN id RESTART WITH 100;
ALTER TABLE mail_account ALTER COLUMN id RESTART WITH 100;
ALTER TABLE mail_record ALTER COLUMN id RESTART WITH 100;
ALTER TABLE site_visit ALTER COLUMN id RESTART WITH 100;
