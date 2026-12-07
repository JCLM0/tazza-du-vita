-- =============================================================================
-- 001-create-categories-and-products.sql
-- Crea las tablas categories y products (esquema inicial de productos).
--
-- COMPATIBILIDAD
--   MySQL 8.0 (8.0.16 o superior, versión desde la que se aplican las
--   restricciones CHECK) y MySQL 8.4 LTS. No es compatible con MariaDB.
--
-- CÓMO EJECUTARLA
--   Manualmente, con una cuenta administrativa (DDL). La cuenta de la aplicación
--   (tazza_app) solo realiza DML y no debe usarse para esto.
--   Este archivo NO crea ni selecciona ninguna base de datos: hay que indicar la
--   base de destino al ejecutarlo (por ejemplo con la opción --database del cliente
--   mysql) y comprobar antes con SELECT DATABASE() que es la esperada.
--   Procedimiento completo en backend/README.md.
--
-- EJECUCIÓN PARCIAL O REPETIDA
--   * Cada sentencia DDL de MySQL confirma implícitamente (commit): este archivo no
--     es transaccional y no puede revertirse como un bloque.
--   * Orden: categories primero y products después (products depende de categories).
--   * Si falla la segunda sentencia, categories ya existe. Corrige la causa y
--     elimina esa tabla en la base de pruebas, o ejecuta solo la sentencia de products.
--   * Volver a ejecutar el archivo completo sobre una base donde ya existen las
--     tablas falla a propósito en la primera sentencia con el error 1050
--     (ER_TABLE_EXISTS_ERROR). Se omite IF NOT EXISTS para no ocultar una estructura
--     previa que podría ser distinta de la esperada.
--   * Ejecútala siempre de modo que se detenga ante el primer error (el cliente mysql
--     lo hace por defecto; no uses --force).
--   * Este archivo no registra qué migraciones se aplicaron: el control es manual.
--
-- CONVENCIÓN DE FECHAS (UTC)
--   created_at y updated_at son DATETIME, que no guarda zona horaria ni convierte
--   valores: se almacena el valor tal cual y la convención es que SIEMPRE sea UTC.
--   * Valores predeterminados: DEFAULT (UTC_TIMESTAMP()) devuelve la hora UTC sin
--     depender de la zona horaria de la sesión ni del servidor. Se evita
--     CURRENT_TIMESTAMP, que usa la zona horaria de la sesión.
--   * Actualizaciones: MySQL solo admite ON UPDATE CURRENT_TIMESTAMP (no UTC_TIMESTAMP()),
--     de modo que updated_at NO se actualiza solo. Toda sentencia UPDATE sobre products
--     debe incluir updated_at = UTC_TIMESTAMP(). Esa responsabilidad corresponde al código
--     que escriba en la tabla (futuro repositorio de productos).
--   * Cualquier valor de fecha enviado explícitamente por la aplicación debe estar
--     ya expresado en UTC.
-- =============================================================================

CREATE TABLE categories (
    id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug VARCHAR(40)  NOT NULL,
    name VARCHAR(60)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uq_categories_slug UNIQUE (slug),
    CONSTRAINT chk_categories_slug_not_empty CHECK (CHAR_LENGTH(TRIM(slug)) > 0),
    CONSTRAINT chk_categories_name_not_empty CHECK (CHAR_LENGTH(TRIM(name)) > 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE products (
    id                 INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    category_id        INT UNSIGNED  NOT NULL,
    name               VARCHAR(120)  NOT NULL,
    description        VARCHAR(1000) NOT NULL,
    price              DECIMAL(10,2) NOT NULL,
    stock              INT           NOT NULL,
    image_reference    VARCHAR(255)  NULL DEFAULT NULL,
    publication_status ENUM('published', 'unpublished') NOT NULL DEFAULT 'unpublished',
    created_at         DATETIME      NOT NULL DEFAULT (UTC_TIMESTAMP()) COMMENT 'UTC',
    updated_at         DATETIME      NOT NULL DEFAULT (UTC_TIMESTAMP()) COMMENT 'UTC. Se actualiza explicitamente con UTC_TIMESTAMP() en cada UPDATE',
    PRIMARY KEY (id),
    KEY idx_products_category_id (category_id),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT,
    CONSTRAINT chk_products_name_not_empty CHECK (CHAR_LENGTH(TRIM(name)) > 0),
    CONSTRAINT chk_products_price_positive CHECK (price > 0),
    CONSTRAINT chk_products_stock_non_negative CHECK (stock >= 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
