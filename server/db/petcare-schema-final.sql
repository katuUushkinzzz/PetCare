BEGIN;
SET LOCAL search_path TO public;

-- PetCare. Approved structure: 18 tables. PostgreSQL 15+.
-- Run in an existing empty database using pgAdmin Query Tool.
-- Passwords must be hashed by the application (Argon2id or bcrypt).

CREATE TABLE users (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    first_name text NOT NULL CHECK (length(trim(first_name)) > 0),
    last_name text,
    email text NOT NULL CHECK (length(trim(email)) > 0),
    password_hash text NOT NULL CHECK (length(password_hash) > 0),
    phone text,
    city text,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_unique ON users (lower(trim(email)));

CREATE TABLE pet_types (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE pets (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES users(id),
    pet_type_id bigint NOT NULL REFERENCES pet_types(id),
    name text NOT NULL CHECK (length(trim(name)) > 0),
    birth_date date
);

CREATE TABLE categories (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE brands (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE products (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id bigint NOT NULL REFERENCES categories(id),
    brand_id bigint REFERENCES brands(id),
    sku text NOT NULL UNIQUE,
    name text NOT NULL CHECK (length(trim(name)) > 0),
    description text NOT NULL DEFAULT '',
    price numeric(12,2) NOT NULL CHECK (price >= 0),
    old_price numeric(12,2) CHECK (old_price > price),
    is_markdown boolean NOT NULL DEFAULT false,
    country text,
    unit text NOT NULL DEFAULT 'шт.',
    attributes jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(attributes) = 'object'),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE product_pet_types (
    product_id bigint NOT NULL REFERENCES products(id),
    pet_type_id bigint NOT NULL REFERENCES pet_types(id),
    PRIMARY KEY (product_id, pet_type_id)
);

CREATE TABLE product_images (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id bigint NOT NULL REFERENCES products(id),
    image_url text NOT NULL,
    sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    UNIQUE (product_id, sort_order)
);

CREATE TABLE favorites (
    user_id bigint NOT NULL REFERENCES users(id),
    product_id bigint NOT NULL REFERENCES products(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
);

CREATE TABLE shelters (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL CHECK (length(trim(name)) > 0),
    description text NOT NULL DEFAULT '',
    city text NOT NULL,
    address text NOT NULL,
    phone text,
    email text,
    photo_url text
);

CREATE TABLE shelter_needs (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shelter_id bigint NOT NULL REFERENCES shelters(id),
    product_id bigint NOT NULL REFERENCES products(id),
    target_quantity integer NOT NULL CHECK (target_quantity > 0),
    received_quantity integer NOT NULL DEFAULT 0 CHECK (received_quantity >= 0),
    reserved_quantity integer NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (received_quantity + reserved_quantity <= target_quantity),
    UNIQUE (id, product_id)
);

CREATE TABLE carts (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id bigint NOT NULL UNIQUE REFERENCES users(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cart_items (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cart_id bigint NOT NULL REFERENCES carts(id),
    product_id bigint NOT NULL REFERENCES products(id),
    need_id bigint,
    quantity integer NOT NULL CHECK (quantity > 0),
    FOREIGN KEY (need_id, product_id) REFERENCES shelter_needs(id, product_id)
);
-- NULL need_id means a personal purchase; otherwise the recipient comes from the need.
CREATE UNIQUE INDEX cart_personal_item_unique ON cart_items(cart_id, product_id)
    WHERE need_id IS NULL;
CREATE UNIQUE INDEX cart_help_item_unique ON cart_items(cart_id, need_id)
    WHERE need_id IS NOT NULL;

CREATE TABLE orders (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES users(id),
    request_key uuid NOT NULL UNIQUE,
    status text NOT NULL DEFAULT 'placed'
        CHECK (status IN ('placed', 'assembling', 'sent', 'completed', 'cancelled')),
    contact_name text NOT NULL,
    contact_email text NOT NULL,
    contact_phone text NOT NULL,
    delivery_comment text,
    delivery_cost numeric(12,2) NOT NULL DEFAULT 0 CHECK (delivery_cost >= 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id bigint NOT NULL REFERENCES orders(id),
    product_id bigint NOT NULL REFERENCES products(id),
    need_id bigint,
    quantity integer NOT NULL CHECK (quantity > 0),
    unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
    product_name text NOT NULL,
    product_sku text NOT NULL,
    recipient_name text NOT NULL,
    recipient_address text NOT NULL,
    FOREIGN KEY (need_id, product_id) REFERENCES shelter_needs(id, product_id),
    UNIQUE (id, need_id),
    line_total numeric(14,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

CREATE TABLE help_transfers (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_item_id bigint NOT NULL UNIQUE,
    need_id bigint NOT NULL,
    status text NOT NULL DEFAULT 'placed'
        CHECK (status IN ('placed', 'assembling', 'sent', 'partially_received', 'received', 'cancelled')),
    reserved_quantity integer NOT NULL CHECK (reserved_quantity >= 0),
    received_quantity integer NOT NULL DEFAULT 0 CHECK (received_quantity >= 0),
    released_quantity integer NOT NULL DEFAULT 0 CHECK (released_quantity >= 0),
    sent_at timestamptz,
    finalized_at timestamptz,
    FOREIGN KEY (order_item_id, need_id) REFERENCES order_items(id, need_id)
);

CREATE TABLE help_receipts (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    transfer_id bigint NOT NULL REFERENCES help_transfers(id),
    quantity integer NOT NULL CHECK (quantity > 0),
    received_at timestamptz NOT NULL,
    evidence text NOT NULL CHECK (length(trim(evidence)) > 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE inventory (
    product_id bigint PRIMARY KEY REFERENCES products(id),
    quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    reserved_quantity integer NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    CHECK (reserved_quantity <= quantity)
);

CREATE INDEX pets_user_idx ON pets(user_id);
CREATE INDEX products_category_idx ON products(category_id);
CREATE INDEX products_brand_idx ON products(brand_id);
CREATE INDEX product_pet_types_type_idx ON product_pet_types(pet_type_id);
CREATE INDEX needs_shelter_idx ON shelter_needs(shelter_id);
CREATE INDEX needs_product_idx ON shelter_needs(product_id);
CREATE INDEX cart_items_product_idx ON cart_items(product_id);
CREATE INDEX orders_user_date_idx ON orders(user_id, created_at DESC);
CREATE INDEX order_items_order_idx ON order_items(order_id);
CREATE INDEX order_items_need_idx ON order_items(need_id);
CREATE INDEX transfers_need_idx ON help_transfers(need_id);
CREATE INDEX receipts_transfer_idx ON help_receipts(transfer_id);

CREATE VIEW product_availability AS
SELECT p.id AS product_id,
       coalesce(i.quantity - i.reserved_quantity, 0) AS available_quantity,
       p.price,
       p.old_price,
       p.old_price IS NOT NULL AS has_discount,
       p.is_markdown,
       p.is_active
FROM products p
LEFT JOIN inventory i ON i.product_id = p.id;

CREATE VIEW shelter_need_progress AS
SELECT n.id AS need_id, n.shelter_id, n.product_id,
       n.target_quantity, n.received_quantity, n.reserved_quantity,
       CASE WHEN p.is_active
            THEN least(coalesce(i.quantity - i.reserved_quantity, 0),
                       n.target_quantity - n.received_quantity - n.reserved_quantity)
            ELSE 0 END AS available_quantity,
       round(100.0 * n.received_quantity / n.target_quantity, 1) AS received_percent
FROM shelter_needs n
JOIN products p ON p.id = n.product_id
LEFT JOIN inventory i ON i.product_id = n.product_id;

CREATE VIEW order_totals AS
SELECT o.id AS order_id,
       coalesce(sum(i.line_total) FILTER (WHERE i.need_id IS NULL), 0) AS personal_total,
       coalesce(sum(i.line_total) FILTER (WHERE i.need_id IS NOT NULL), 0) AS help_total,
       coalesce(sum(i.line_total), 0) + o.delivery_cost AS grand_total
FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
GROUP BY o.id;

COMMENT ON TABLE users IS 'Пользователи: покупатель и администратор';
COMMENT ON TABLE pet_types IS 'Виды животных';
COMMENT ON TABLE pets IS 'Питомцы пользователей, без фотографий';
COMMENT ON TABLE categories IS 'Категории товаров без подкатегорий';
COMMENT ON TABLE brands IS 'Бренды товаров';
COMMENT ON TABLE products IS 'Товары: описание, действующая цена, скидка и уценка';
COMMENT ON TABLE product_pet_types IS 'Для каких видов животных подходит товар';
COMMENT ON TABLE product_images IS 'Фотографии товаров';
COMMENT ON TABLE favorites IS 'Избранные товары пользователя';
COMMENT ON TABLE shelters IS 'Приюты и их контактные данные';
COMMENT ON TABLE shelter_needs IS 'Потребности приютов: требуется, получено и зарезервировано';
COMMENT ON TABLE carts IS 'Текущая корзина пользователя';
COMMENT ON TABLE cart_items IS 'Позиции корзины для себя и для приютов';
COMMENT ON TABLE orders IS 'Оформленные заказы';
COMMENT ON TABLE order_items IS 'Состав заказа с историческими ценами и получателями';
COMMENT ON TABLE help_transfers IS 'Этапы передачи помощи приюту';
COMMENT ON TABLE help_receipts IS 'Подтверждения фактического получения помощи';
COMMENT ON TABLE inventory IS 'Складской остаток и количество в резерве';
COMMENT ON COLUMN products.price IS 'Текущая цена продажи, в рублях';
COMMENT ON COLUMN products.old_price IS 'Цена до скидки; NULL, если скидки нет. Должна быть выше текущей цены';
COMMENT ON COLUMN products.is_markdown IS 'Уценённый товар';
COMMENT ON COLUMN products.attributes IS 'Характеристики JSON, например {"Материал":"Керамика","Цвет":"Молочный"}';
COMMENT ON COLUMN cart_items.need_id IS 'NULL означает личную покупку; иначе помощь по выбранной потребности';
COMMENT ON COLUMN orders.request_key IS 'Ключ одного запроса оформления, повторный запрос использует тот же UUID';
COMMENT ON COLUMN help_receipts.evidence IS 'Основание подтверждения: сообщение, акт или другая запись';
COMMENT ON COLUMN inventory.quantity IS 'Фактическое количество на складе, включая ещё не отправленный резерв';
COMMENT ON COLUMN inventory.reserved_quantity IS 'Часть складского количества, закреплённая за заказами';
COMMIT;
