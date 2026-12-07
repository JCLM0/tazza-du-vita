// Pruebas de integración del esquema de categories y products contra un MySQL REAL.
//
// Estas pruebas ESCRIBEN datos. No forman parte de "npm test". Para ejecutarlas:
//   1. Aplica manualmente la migración db/migrations/001-create-categories-and-products.sql
//      en la base tazza_du_vita_test (ver backend/README.md).
//   2. Copia .env.test.example como .env.test y completa la contraseña de tazza_app.
//   3. npm run test:integration:schema
//
// Protecciones (se comprueban ANTES de cualquier escritura; si una falla, se aborta):
//   1. process.env.DB_NAME es exactamente "tazza_du_vita_test". Se lee de process.env,
//      no del archivo .env.test: las variables ya definidas en el sistema tienen prioridad
//      sobre el archivo, así que el archivo por sí solo no demuestra a qué base se conecta.
//   2. SELECT DATABASE() devuelve exactamente "tazza_du_vita_test".
//   3. El modo SQL de la sesión es estricto (STRICT_TRANS_TABLES o STRICT_ALL_TABLES);
//      sin él, MySQL recorta o ajusta valores en lugar de rechazarlos y las pruebas no
//      podrían verificar las restricciones ni los límites de los tipos.
//   4. categories y products existen y usan InnoDB.
//   5. FOREIGN_KEY_CHECKS está habilitado en la sesión.
//
// Reglas de estas pruebas: no ejecutan DDL, no usan TRUNCATE ni DROP, y cada prueba que
// escribe lo hace dentro de una transacción, con la misma conexión, que siempre termina en
// ROLLBACK. Al final se comprueba que no quedó ningún registro generado por la ejecución.
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

import { createDatabase } from "../../src/db.js";

const TEST_DATABASE = "tazza_du_vita_test";
const STRICT_SQL_MODES = ["STRICT_TRANS_TABLES", "STRICT_ALL_TABLES"];

// Códigos de error de MySQL usados en las comprobaciones.
const ER = {
    BAD_NULL: 1048, // ER_BAD_NULL_ERROR: NULL en una columna NOT NULL
    DUP_ENTRY: 1062, // ER_DUP_ENTRY: valor duplicado en una clave única
    OUT_OF_RANGE: 1264, // ER_WARN_DATA_OUT_OF_RANGE: valor fuera del rango del tipo
    DATA_TRUNCATED: 1265, // ER_WARN_DATA_TRUNCATED
    NO_DEFAULT: 1364, // ER_NO_DEFAULT_FOR_FIELD: columna obligatoria sin valor
    DATA_TOO_LONG: 1406, // ER_DATA_TOO_LONG: texto más largo que la columna
    ROW_IS_REFERENCED: 1451, // ER_ROW_IS_REFERENCED_2: la fila tiene hijos (clave foránea)
    NO_REFERENCED_ROW: 1452, // ER_NO_REFERENCED_ROW_2: el padre no existe (clave foránea)
    CHECK_VIOLATED: 3819, // ER_CHECK_CONSTRAINT_VIOLATED
};

// ---------------------------------------------------------------------------
// Guardas de seguridad (funciones puras: se pueden probar sin base de datos)
// ---------------------------------------------------------------------------

function assertExpectedDatabaseName(value, origin) {
    if (value !== TEST_DATABASE) {
        throw new Error(
            `${origin} debe ser exactamente "${TEST_DATABASE}", pero es ${JSON.stringify(value ?? null)}. ` +
                "Se aborta antes de modificar datos. Recuerda que las variables ya definidas en el sistema " +
                "tienen prioridad sobre backend/.env.test.",
        );
    }
}

function assertStrictSqlMode(sqlMode) {
    const modes = String(sqlMode ?? "")
        .split(",")
        .map((mode) => mode.trim().toUpperCase());

    if (!STRICT_SQL_MODES.some((strict) => modes.includes(strict))) {
        throw new Error(
            `El modo SQL de la sesión no es estricto (${JSON.stringify(sqlMode ?? null)}). ` +
                "Se requiere STRICT_TRANS_TABLES o STRICT_ALL_TABLES. Se aborta antes de modificar datos.",
        );
    }
}

function assertTransactionalTables(rows) {
    assert.deepEqual(rows.map((row) => row.table_name).sort(), ["categories", "products"],
        "Deben existir categories y products antes de escribir.");
    for (const row of rows) {
        assert.equal(row.engine, "InnoDB", `${row.table_name} debe usar InnoDB antes de escribir.`);
    }
}

function assertForeignKeyChecks(value) {
    assert.ok(value === 1 || value === "1", "FOREIGN_KEY_CHECKS debe estar habilitado antes de escribir.");
}

describe("guardas de seguridad del entorno de pruebas (sin base de datos)", () => {
    test("solo acepta exactamente tazza_du_vita_test", () => {
        assert.doesNotThrow(() => assertExpectedDatabaseName("tazza_du_vita_test", "DB_NAME"));
    });

    test("rechaza cualquier otro nombre, aunque termine en _test", () => {
        const rejected = [
            "tazza_du_vita",
            "tazza_du_vita_test2",
            "tazza_du_vita_test_backup",
            "otra_base_test",
            "TAZZA_DU_VITA_TEST",
            " tazza_du_vita_test",
            "tazza_du_vita_test ",
            "",
            undefined,
            null,
        ];
        for (const value of rejected) {
            assert.throws(
                () => assertExpectedDatabaseName(value, "DB_NAME"),
                /debe ser exactamente/,
                `Debía rechazar ${JSON.stringify(value ?? null)}`,
            );
        }
    });

    test("exige ambas tablas con motor InnoDB", () => {
        const categories = { table_name: "categories", engine: "InnoDB" };
        const products = { table_name: "products", engine: "InnoDB" };
        assert.doesNotThrow(() => assertTransactionalTables([categories, products]));
        assert.throws(() => assertTransactionalTables([categories]));
        assert.throws(() => assertTransactionalTables([categories, { ...products, engine: "MyISAM" }]));
    });

    test("exige FOREIGN_KEY_CHECKS habilitado", () => {
        for (const value of [1, "1"]) assert.doesNotThrow(() => assertForeignKeyChecks(value));
        for (const value of [0, "0", null, undefined]) assert.throws(() => assertForeignKeyChecks(value));
    });

    test("exige un modo SQL estricto", () => {
        assert.doesNotThrow(() =>
            assertStrictSqlMode(
                "ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION",
            ),
        );
        assert.doesNotThrow(() => assertStrictSqlMode("STRICT_ALL_TABLES"));

        for (const value of ["", "NO_ENGINE_SUBSTITUTION", "ONLY_FULL_GROUP_BY", "NOT_STRICT_TRANS_TABLES", undefined, null]) {
            assert.throws(
                () => assertStrictSqlMode(value),
                /no es estricto/,
                `Debía rechazar ${JSON.stringify(value ?? null)}`,
            );
        }
    });
});

// ---------------------------------------------------------------------------
// Esquema en MySQL real
// ---------------------------------------------------------------------------

const runId = randomBytes(4).toString("hex");
const SLUG_PREFIX = `tzt-${runId}-`; // todos los slugs generados empiezan así (máx. 40 caracteres en total)
let slugCounter = 0;
const nextSlug = () => `${SLUG_PREFIX}${++slugCounter}`;

let db = null;
let conn = null;
const observed = {}; // datos de la sesión leídos al conectar

async function withRollback(work) {
    await conn.beginTransaction();
    try {
        return await work();
    } finally {
        await conn.rollback();
    }
}

async function insertCategory(fields = {}) {
    const { slug = nextSlug(), name = "Categoría de prueba" } = fields;
    const [result] = await conn.query("INSERT INTO categories (slug, name) VALUES (?, ?)", [slug, name]);
    return result.insertId;
}

// Una propiedad con valor undefined se omite del INSERT; con null se envía NULL explícito.
async function insertProduct(fields) {
    const columns = Object.keys(fields).filter((column) => fields[column] !== undefined);
    const values = columns.map((column) => fields[column]);
    const [result] = await conn.query(
        `INSERT INTO products (${columns.map((column) => `\`${column}\``).join(", ")}) ` +
            `VALUES (${columns.map(() => "?").join(", ")})`,
        values,
    );
    return result.insertId;
}

function validProduct(categoryId, overrides = {}) {
    return {
        category_id: categoryId,
        name: "Producto de prueba",
        description: "Descripción de prueba con más de diez caracteres.",
        price: "10.00",
        stock: 5,
        ...overrides,
    };
}

async function selectProduct(id) {
    const [rows] = await conn.query("SELECT * FROM products WHERE id = ?", [id]);
    return rows[0];
}

async function assertSqlError(statement, expectedErrno, context = "Sentencia") {
    const equivalentErrors = {
        1452: [1452, 1216],
        1451: [1451, 1217],
    };

    const acceptedErrnos = equivalentErrors[expectedErrno] ?? [expectedErrno];

    await assert.rejects(statement, (error) => {
        assert.ok(
            acceptedErrnos.includes(error.errno),
            `${context}: se esperaba uno de los errores ${acceptedErrnos.join(", ")} y se obtuvo ${error.errno} (${error.code}: ${error.sqlMessage ?? error.message})`,
        );
        return true;
    });
}

describe("esquema de categories y products (MySQL real, solo tazza_du_vita_test)", () => {
    before(async () => {
        // Guarda 1: antes de abrir ninguna conexión.
        assertExpectedDatabaseName(process.env.DB_NAME, "DB_NAME");

        db = createDatabase();
        try {
            const pool = await db.getPool();
            conn = await pool.getConnection();

            const [[row]] = await conn.query(
                "SELECT DATABASE() AS current_database, @@SESSION.sql_mode AS sql_mode, " +
                    "VERSION() AS version, @@SESSION.time_zone AS time_zone, CURRENT_USER() AS account, " +
                    "@@SESSION.foreign_key_checks AS foreign_key_checks",
            );

            // Guardas 2 y 3: antes de cualquier escritura.
            assertExpectedDatabaseName(row.current_database, "SELECT DATABASE()");
            assertStrictSqlMode(row.sql_mode);
            assertForeignKeyChecks(row.foreign_key_checks);
            const [tables] = await conn.query(
                "SELECT TABLE_NAME AS table_name, ENGINE AS engine FROM information_schema.TABLES " +
                    "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('categories', 'products')",
            );
            assertTransactionalTables(tables);

            observed.version = row.version;
            observed.sqlMode = row.sql_mode;
            observed.timeZone = row.time_zone;
            observed.account = row.account;
        } catch (error) {
            conn?.release();
            conn = null;
            await db.close();
            db = null;
            throw error;
        }
    });

    after(async () => {
        if (!conn) {
            return;
        }
        try {
            // Verificación final: nada de lo generado por esta ejecución debe haber quedado guardado.
            const [leftover] = await conn.query("SELECT id, slug FROM categories WHERE slug LIKE ?", [`${SLUG_PREFIX}%`]);
            if (leftover.length > 0) {
                const [products] = await conn.query("SELECT id, category_id FROM products WHERE category_id IN (?)", [leftover.map((row) => row.id)]);
                assert.fail(`Registros residuales de ${SLUG_PREFIX}: ${JSON.stringify({ categories: leftover, products })}. ` +
                    "No se eliminaron registros; el propietario debe revisar la recuperación.");
            }
        } finally {
            conn.release();
            await db.close();
        }
    });

    // --- Entorno -----------------------------------------------------------

    test("MySQL es compatible (8.0.16 o superior, no MariaDB) y se registra la versión observada", (t) => {
        t.diagnostic(`VERSION()=${observed.version}`);
        t.diagnostic(`sql_mode=${observed.sqlMode}`);
        t.diagnostic(`time_zone de la sesión=${observed.timeZone}`);
        t.diagnostic(`CURRENT_USER()=${observed.account}`);

        assert.ok(!/mariadb/i.test(observed.version), "MariaDB no es compatible (collation utf8mb4_0900_ai_ci).");

        const [major, minor, patch] = observed.version.match(/^(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);
        const supported = major > 8 || (major === 8 && (minor > 0 || patch >= 16));
        assert.ok(supported, `Se requiere MySQL 8.0.16 o superior (restricciones CHECK); versión observada: ${observed.version}`);

        if (!(major === 8 && (minor === 0 || minor === 4))) {
            t.diagnostic("Aviso: la versión no es 8.0.x ni 8.4.x, que son las compatibilidades aprobadas.");
        }
    });

    // --- Estructura --------------------------------------------------------

    test("las tablas existen, usan InnoDB, utf8mb4 y utf8mb4_0900_ai_ci", async () => {
        const [rows] = await conn.query(
            "SELECT TABLE_NAME AS table_name, ENGINE AS engine, TABLE_COLLATION AS collation_name " +
                "FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() " +
                "AND TABLE_NAME IN ('categories', 'products') ORDER BY TABLE_NAME",
        );

        assert.deepEqual(
            rows.map((row) => row.table_name),
            ["categories", "products"],
            "Faltan tablas: ¿se aplicó la migración 001 en tazza_du_vita_test?",
        );
        for (const row of rows) {
            assert.equal(row.engine, "InnoDB", row.table_name);
            assert.equal(row.collation_name, "utf8mb4_0900_ai_ci", row.table_name);
        }
    });

    test("las columnas tienen los tipos, tamaños, nulabilidad y valores predeterminados aprobados", async () => {
        const expected = {
            categories: [
                { name: "id", type: "int unsigned", nullable: "NO", key: "PRI", extra: "auto_increment" },
                { name: "slug", type: "varchar(40)", nullable: "NO", key: "UNI" },
                { name: "name", type: "varchar(60)", nullable: "NO" },
            ],
            products: [
                { name: "id", type: "int unsigned", nullable: "NO", key: "PRI", extra: "auto_increment" },
                { name: "category_id", type: "int unsigned", nullable: "NO", key: "MUL" },
                { name: "name", type: "varchar(120)", nullable: "NO" },
                { name: "description", type: "varchar(1000)", nullable: "NO" },
                { name: "price", type: "decimal(10,2)", nullable: "NO" },
                { name: "stock", type: "int", nullable: "NO" },
                { name: "image_reference", type: "varchar(255)", nullable: "YES", defaultValue: null },
                {
                    name: "publication_status",
                    type: "enum('published','unpublished')",
                    nullable: "NO",
                    defaultValue: "unpublished",
                },
                { name: "created_at", type: "datetime", nullable: "NO", extra: "DEFAULT_GENERATED" },
                { name: "updated_at", type: "datetime", nullable: "NO", extra: "DEFAULT_GENERATED" },
            ],
        };

        const [rows] = await conn.query(
            "SELECT TABLE_NAME AS table_name, COLUMN_NAME AS column_name, COLUMN_TYPE AS column_type, " +
                "IS_NULLABLE AS is_nullable, COLUMN_DEFAULT AS column_default, EXTRA AS extra, " +
                "COLUMN_KEY AS column_key, CHARACTER_SET_NAME AS character_set_name, COLLATION_NAME AS collation_name " +
                "FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() " +
                "AND TABLE_NAME IN ('categories', 'products') ORDER BY TABLE_NAME, ORDINAL_POSITION",
        );

        for (const [table, columns] of Object.entries(expected)) {
            const actual = rows.filter((row) => row.table_name === table);

            // Mismas columnas y en el mismo orden: detecta columnas ausentes o añadidas.
            assert.deepEqual(
                actual.map((row) => row.column_name),
                columns.map((column) => column.name),
                `Columnas de ${table}`,
            );

            columns.forEach((column, index) => {
                const row = actual[index];
                const label = `${table}.${column.name}`;
                // En MySQL < 8.0.19 los enteros incluyen ancho de visualización, p. ej. int(10) unsigned.
                const type = row.column_type.replace(/^(tinyint|smallint|mediumint|int|bigint)\(\d+\)/, "$1");

                assert.equal(type, column.type, `${label}: tipo`);
                assert.equal(row.is_nullable, column.nullable, `${label}: nulabilidad`);
                assert.equal(row.column_key, column.key ?? "", `${label}: clave`);

                if (column.extra === "DEFAULT_GENERATED") {
                    assert.match(row.extra, /DEFAULT_GENERATED/, `${label}: el valor predeterminado debe ser una expresión`);
                } else {
                    assert.equal(row.extra, column.extra ?? "", `${label}: extra`);
                }
                if ("defaultValue" in column) {
                    assert.equal(row.column_default, column.defaultValue, `${label}: valor predeterminado`);
                }
                if (/^(varchar|enum)/.test(column.type)) {
                    assert.equal(row.character_set_name, "utf8mb4", `${label}: charset`);
                    assert.equal(row.collation_name, "utf8mb4_0900_ai_ci", `${label}: collation`);
                }
            });
        }
    });

    test("claves, índices y restricciones coinciden con el diseño, sin índices adicionales", async () => {
        const [indexes] = await conn.query(
            "SELECT TABLE_NAME AS table_name, INDEX_NAME AS index_name, NON_UNIQUE AS non_unique, " +
                "CAST(GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS CHAR) AS index_columns " +
                "FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() " +
                "AND TABLE_NAME IN ('categories', 'products') GROUP BY TABLE_NAME, INDEX_NAME, NON_UNIQUE",
        );
        // Se ordena en JavaScript: el orden de information_schema depende de la collation.
        assert.deepEqual(
            indexes
                .map((row) => `${row.table_name}.${row.index_name}(${row.index_columns}) ${Number(row.non_unique) === 0 ? "unique" : "non-unique"}`)
                .sort(),
            [
                "categories.PRIMARY(id) unique",
                "categories.uq_categories_slug(slug) unique",
                "products.PRIMARY(id) unique",
                "products.idx_products_category_id(category_id) non-unique",
            ].sort(),
        );

        const [constraints] = await conn.query(
            "SELECT TABLE_NAME AS table_name, CONSTRAINT_NAME AS constraint_name, CONSTRAINT_TYPE AS constraint_type, " +
                "ENFORCED AS enforced FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() " +
                "AND TABLE_NAME IN ('categories', 'products')",
        );
        assert.deepEqual(
            constraints.map((row) => `${row.table_name}.${row.constraint_name} [${row.constraint_type}]`).sort(),
            [
                "categories.chk_categories_name_not_empty [CHECK]",
                "categories.chk_categories_slug_not_empty [CHECK]",
                "categories.PRIMARY [PRIMARY KEY]",
                "categories.uq_categories_slug [UNIQUE]",
                "products.chk_products_name_not_empty [CHECK]",
                "products.chk_products_price_positive [CHECK]",
                "products.chk_products_stock_non_negative [CHECK]",
                "products.fk_products_category [FOREIGN KEY]",
                "products.PRIMARY [PRIMARY KEY]",
            ].sort(),
        );
        for (const row of constraints.filter((item) => item.constraint_type === "CHECK")) {
            assert.equal(row.enforced, "YES", `${row.constraint_name} debe estar activa (ENFORCED)`);
        }
    });

    test("la clave foránea products.category_id → categories.id usa RESTRICT en UPDATE y DELETE", async () => {
        const [rows] = await conn.query(
            "SELECT rc.CONSTRAINT_NAME AS constraint_name, rc.UPDATE_RULE AS update_rule, rc.DELETE_RULE AS delete_rule, " +
                "kcu.COLUMN_NAME AS column_name, kcu.REFERENCED_TABLE_NAME AS referenced_table, " +
                "kcu.REFERENCED_COLUMN_NAME AS referenced_column " +
                "FROM information_schema.REFERENTIAL_CONSTRAINTS rc " +
                "JOIN information_schema.KEY_COLUMN_USAGE kcu " +
                "ON kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA AND kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME " +
                "AND kcu.TABLE_NAME = rc.TABLE_NAME " +
                "WHERE rc.CONSTRAINT_SCHEMA = DATABASE() AND rc.TABLE_NAME = 'products'",
        );

        // Se copian las filas a objetos simples: deepEqual estricto también compara prototipos.
        assert.deepEqual(rows.map((row) => ({ ...row })), [
            {
                constraint_name: "fk_products_category",
                update_rule: "RESTRICT",
                delete_rule: "RESTRICT",
                column_name: "category_id",
                referenced_table: "categories",
                referenced_column: "id",
            },
        ]);
    });

    // --- Identificadores ---------------------------------------------------

    test("los identificadores se generan automáticamente y aumentan", () =>
        withRollback(async () => {
            const firstCategory = await insertCategory();
            const secondCategory = await insertCategory();
            assert.ok(Number.isInteger(firstCategory) && firstCategory > 0);
            assert.ok(secondCategory > firstCategory);

            const firstProduct = await insertProduct(validProduct(firstCategory));
            const secondProduct = await insertProduct(validProduct(firstCategory));
            assert.ok(Number.isInteger(firstProduct) && firstProduct > 0);
            assert.ok(secondProduct > firstProduct);
        }));

    // --- categories --------------------------------------------------------

    test("categories.slug es único (la comparación ignora mayúsculas y acentos por la collation)", () =>
        withRollback(async () => {
            const slug = `${SLUG_PREFIX}cafe`;
            await insertCategory({ slug });

            await assertSqlError(insertCategory({ slug }), ER.DUP_ENTRY, "slug idéntico");
            await assertSqlError(insertCategory({ slug: `${SLUG_PREFIX}CAFE` }), ER.DUP_ENTRY, "slug con otras mayúsculas");
            await assertSqlError(insertCategory({ slug: `${SLUG_PREFIX}café` }), ER.DUP_ENTRY, "slug con acento");
        }));

    test("categories: el slug no puede estar vacío ni ser solo espacios", () =>
        withRollback(async () => {
            await assertSqlError(insertCategory({ slug: "" }), ER.CHECK_VIOLATED, "slug vacío");
            await assertSqlError(insertCategory({ slug: "   " }), ER.CHECK_VIOLATED, "slug solo con espacios");
            await insertCategory();
        }));

    test("categories: el nombre no puede estar vacío ni ser solo espacios", () =>
        withRollback(async () => {
            await assertSqlError(insertCategory({ name: "" }), ER.CHECK_VIOLATED, "nombre vacío");
            await assertSqlError(insertCategory({ name: "   " }), ER.CHECK_VIOLATED, "nombre solo con espacios");
            await insertCategory({ name: "x" });
        }));

    test("categories: campos obligatorios y longitudes máximas (slug 40, name 60)", () =>
        withRollback(async () => {
            await assertSqlError(conn.query("INSERT INTO categories (slug, name) VALUES (NULL, 'x')"), ER.BAD_NULL, "slug NULL");
            await assertSqlError(conn.query("INSERT INTO categories (slug, name) VALUES (?, NULL)", [nextSlug()]), ER.BAD_NULL, "name NULL");
            await assertSqlError(conn.query("INSERT INTO categories (name) VALUES ('x')"), ER.NO_DEFAULT, "slug omitido");
            await assertSqlError(conn.query("INSERT INTO categories (slug) VALUES (?)", [nextSlug()]), ER.NO_DEFAULT, "name omitido");

            const slug40 = SLUG_PREFIX + "a".repeat(40 - SLUG_PREFIX.length);
            await insertCategory({ slug: slug40, name: "n".repeat(60) });
            await assertSqlError(insertCategory({ slug: slug40 + "b" }), ER.DATA_TOO_LONG, "slug de 41 caracteres");
            await assertSqlError(insertCategory({ name: "n".repeat(61) }), ER.DATA_TOO_LONG, "name de 61 caracteres");
        }));

    // --- products: obligatorios, longitudes y valores predeterminados -------

    test("products: un producto válido se guarda y se lee igual", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();
            const id = await insertProduct(
                validProduct(categoryId, {
                    name: "Café de prueba",
                    description: "Descripción válida para el producto de prueba.",
                    price: "1234.50",
                    stock: 42,
                    image_reference: "images/cafe.jpg",
                    publication_status: "published",
                }),
            );

            const row = await selectProduct(id);
            assert.equal(row.category_id, categoryId);
            assert.equal(row.name, "Café de prueba");
            assert.equal(row.description, "Descripción válida para el producto de prueba.");
            assert.equal(String(row.price), "1234.50");
            assert.equal(row.stock, 42);
            assert.equal(row.image_reference, "images/cafe.jpg");
            assert.equal(row.publication_status, "published");
        }));

    test("products: un producto nuevo queda 'unpublished' y sin imagen si no se indica otra cosa", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();
            const row = await selectProduct(await insertProduct(validProduct(categoryId)));

            assert.equal(row.publication_status, "unpublished");
            assert.equal(row.image_reference, null);
        }));

    test("products: publication_status solo admite 'published' y 'unpublished'", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();
            await insertProduct(validProduct(categoryId, { publication_status: "published" }));
            await insertProduct(validProduct(categoryId, { publication_status: "unpublished" }));
            await assertSqlError(
                insertProduct(validProduct(categoryId, { publication_status: "draft" })),
                ER.DATA_TRUNCATED,
                "estado inválido",
            );
            await assertSqlError(
                insertProduct(validProduct(categoryId, { publication_status: null })),
                ER.BAD_NULL,
                "estado NULL",
            );
        }));

    test("products: las columnas obligatorias no admiten NULL ni omitirse", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            for (const column of ["category_id", "name", "description", "price", "stock"]) {
                await assertSqlError(
                    insertProduct(validProduct(categoryId, { [column]: undefined })),
                    ER.NO_DEFAULT,
                    `${column} omitida`,
                );
                await assertSqlError(
                    insertProduct(validProduct(categoryId, { [column]: null })),
                    ER.BAD_NULL,
                    `${column} NULL`,
                );
            }
            for (const column of ["created_at", "updated_at"]) {
                await assertSqlError(
                    insertProduct(validProduct(categoryId, { [column]: null })),
                    ER.BAD_NULL,
                    `${column} NULL`,
                );
            }
        }));

    test("products: nombre no vacío y longitudes máximas (name 120, description 1000, image_reference 255)", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            await assertSqlError(insertProduct(validProduct(categoryId, { name: "" })), ER.CHECK_VIOLATED, "nombre vacío");
            await assertSqlError(insertProduct(validProduct(categoryId, { name: "    " })), ER.CHECK_VIOLATED, "nombre en blanco");

            await insertProduct(validProduct(categoryId, { name: "n".repeat(120) }));
            await assertSqlError(insertProduct(validProduct(categoryId, { name: "n".repeat(121) })), ER.DATA_TOO_LONG, "name de 121");

            await insertProduct(validProduct(categoryId, { description: "d".repeat(1000) }));
            await assertSqlError(
                insertProduct(validProduct(categoryId, { description: "d".repeat(1001) })),
                ER.DATA_TOO_LONG,
                "description de 1001",
            );

            await insertProduct(validProduct(categoryId, { image_reference: "i".repeat(255) }));
            await assertSqlError(
                insertProduct(validProduct(categoryId, { image_reference: "i".repeat(256) })),
                ER.DATA_TOO_LONG,
                "image_reference de 256",
            );
        }));

    test("products: el límite de longitud se cuenta en caracteres, no en bytes (utf8mb4)", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            // 120 emojis = 120 caracteres pero 480 bytes.
            await insertProduct(validProduct(categoryId, { name: "🍄".repeat(120) }));
            await assertSqlError(insertProduct(validProduct(categoryId, { name: "🍄".repeat(121) })), ER.DATA_TOO_LONG, "121 emojis");
        }));

    // --- products: precio ---------------------------------------------------

    test("products.price: debe ser estrictamente mayor que cero", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            for (const price of ["0", "0.00", "-0.01", "-1"]) {
                await assertSqlError(insertProduct(validProduct(categoryId, { price })), ER.CHECK_VIOLATED, `precio ${price}`);
            }
            const id = await insertProduct(validProduct(categoryId, { price: "0.01" }));
            assert.equal(String((await selectProduct(id)).price), "0.01");

            // También se rechaza al actualizar.
            await assertSqlError(conn.query("UPDATE products SET price = 0 WHERE id = ?", [id]), ER.CHECK_VIOLATED, "UPDATE a 0");
        }));

    test("products.price: DECIMAL(10,2) admite hasta 99999999.99 y rechaza lo que excede el rango", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            const id = await insertProduct(validProduct(categoryId, { price: "99999999.99" }));
            assert.equal(String((await selectProduct(id)).price), "99999999.99");

            await assertSqlError(
                insertProduct(validProduct(categoryId, { price: "100000000.00" })),
                ER.OUT_OF_RANGE,
                "precio sobre el máximo",
            );
        }));

    test("products.price: con más de dos decimales MySQL redondea (no rechaza) y genera una nota", (t) =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            // Comportamiento documentado de MySQL para DECIMAL: el exceso de decimales se redondea
            // (mitad hacia arriba, alejándose de cero) y se genera una nota 1265, que no es un error
            // ni siquiera en modo estricto. La validación de "máximo dos decimales" debe hacerla la aplicación.
            const cases = [
                ["10.005", "10.01"],
                ["10.004", "10.00"],
                ["10.995", "11.00"],
                ["1.999", "2.00"],
                ["0.005", "0.01"],
            ];
            for (const [sent, expectedStored] of cases) {
                await conn.query("INSERT INTO products (category_id, name, description, price, stock) VALUES (?, 'p', 'descripción de prueba', ?, 1)", [
                    categoryId,
                    sent,
                ]);
                const [warnings] = await conn.query("SHOW WARNINGS");
                const [[row]] = await conn.query("SELECT CAST(price AS CHAR) AS price FROM products WHERE id = LAST_INSERT_ID()");

                t.diagnostic(`price enviado ${sent} → guardado ${row.price}; avisos: ${JSON.stringify(warnings.map((w) => `${w.Level} ${w.Code}`))}`);
                assert.equal(row.price, expectedStored, `Precio enviado ${sent}`);
            }
        }));

    test("products.price: un valor positivo que se redondea a 0.00 no puede quedar guardado", (t) =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            // 0.004 es mayor que cero antes de redondear, pero DECIMAL(10,2) lo convertiría en 0.00.
            // Invariante exigida: o se rechaza, o lo guardado es mayor que cero. Nunca 0.00.
            let error = null;
            let stored = null;
            try {
                const id = await insertProduct(validProduct(categoryId, { price: "0.004" }));
                stored = String((await selectProduct(id)).price);
            } catch (caught) {
                error = caught;
            }

            t.diagnostic(`price 0.004 → ${error ? `rechazado (${error.code})` : `guardado ${stored}`}`);
            if (error) {
                assert.equal(error.errno, ER.CHECK_VIOLATED, `Error inesperado: ${error.code} ${error.sqlMessage}`);
            } else {
                assert.ok(Number(stored) > 0, `Se guardó un precio no positivo: ${stored}`);
            }
        }));

    // --- products: stock ----------------------------------------------------

    test("products.stock: no puede ser negativo y respeta los límites de INT", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            await assertSqlError(insertProduct(validProduct(categoryId, { stock: -1 })), ER.CHECK_VIOLATED, "stock -1");

            for (const stock of [0, 1, 2147483647]) {
                const id = await insertProduct(validProduct(categoryId, { stock }));
                assert.equal((await selectProduct(id)).stock, stock);
            }
            await assertSqlError(insertProduct(validProduct(categoryId, { stock: 2147483648 })), ER.OUT_OF_RANGE, "stock sobre INT");

            // También se rechaza al actualizar.
            const id = await insertProduct(validProduct(categoryId, { stock: 3 }));
            await assertSqlError(conn.query("UPDATE products SET stock = -5 WHERE id = ?", [id]), ER.CHECK_VIOLATED, "UPDATE a -5");
        }));

    // --- Integridad referencial ----------------------------------------------

    test("products.category_id: rechaza categorías inexistentes al insertar y al actualizar", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();
            const [[{ missing }]] = await conn.query("SELECT COALESCE(MAX(id), 0) + 1000000 AS missing FROM categories");

            await assertSqlError(insertProduct(validProduct(missing)), ER.NO_REFERENCED_ROW, "INSERT con categoría inexistente");

            const id = await insertProduct(validProduct(categoryId));
            await assertSqlError(
                conn.query("UPDATE products SET category_id = ? WHERE id = ?", [missing, id]),
                ER.NO_REFERENCED_ROW,
                "UPDATE a categoría inexistente",
            );
        }));

    test("categories: no se puede eliminar ni cambiar el id de una categoría con productos (RESTRICT)", () =>
        withRollback(async () => {
            const usedCategory = await insertCategory();
            const emptyCategory = await insertCategory();
            const productId = await insertProduct(validProduct(usedCategory));

            await assertSqlError(conn.query("DELETE FROM categories WHERE id = ?", [usedCategory]), ER.ROW_IS_REFERENCED, "DELETE con productos");
            await assertSqlError(
                conn.query("UPDATE categories SET id = ? WHERE id = ?", [usedCategory + 1000000, usedCategory]),
                ER.ROW_IS_REFERENCED,
                "UPDATE de id con productos",
            );

            // Una categoría sin productos sí puede eliminarse.
            const [deleteEmpty] = await conn.query("DELETE FROM categories WHERE id = ?", [emptyCategory]);
            assert.equal(deleteEmpty.affectedRows, 1);

            // Y la categoría usada, una vez eliminado su producto.
            await conn.query("DELETE FROM products WHERE id = ?", [productId]);
            const [deleteUsed] = await conn.query("DELETE FROM categories WHERE id = ?", [usedCategory]);
            assert.equal(deleteUsed.affectedRows, 1);
        }));

    // --- utf8mb4 -------------------------------------------------------------

    test("utf8mb4: la conexión y las columnas conservan acentos, eñes y emojis", () =>
        withRollback(async () => {
            const [[charsets]] = await conn.query(
                "SELECT @@SESSION.character_set_client AS client_cs, @@SESSION.character_set_connection AS connection_cs, " +
                    "@@SESSION.character_set_results AS results_cs",
            );
            assert.deepEqual({ ...charsets }, { client_cs: "utf8mb4", connection_cs: "utf8mb4", results_cs: "utf8mb4" });

            const name = "Té verde ☕ ñandú 🍄";
            const description = "Descripción con acentos, eñes y emojis: 🍄🌿 — ¡ü!";
            const categoryId = await insertCategory({ name });
            const id = await insertProduct(validProduct(categoryId, { name, description }));

            const row = await selectProduct(id);
            assert.equal(row.name, name);
            assert.equal(row.description, description);

            // El emoji ocupa 4 bytes: confirma almacenamiento utf8mb4 real y no una conversión.
            const [[sizes]] = await conn.query("SELECT LENGTH(name) AS bytes, CHAR_LENGTH(name) AS chars FROM products WHERE id = ?", [id]);
            assert.equal(Number(sizes.bytes), Buffer.byteLength(name, "utf8"));
            assert.equal(Number(sizes.chars), Array.from(name).length);
        }));

    // --- Fechas (UTC) ----------------------------------------------------------

    test("created_at y updated_at predeterminados son UTC, sea cual sea la zona horaria de la sesión", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();

            try {
                for (const [offset, hours] of [["+14:00", 14], ["-12:00", -12], ["+00:00", 0]]) {
                    await conn.query("SET time_zone = ?", [offset]);

                    // Control: con esta zona, NOW() (hora de sesión) difiere de UTC_TIMESTAMP() en esas horas.
                    const [[control]] = await conn.query("SELECT TIMESTAMPDIFF(HOUR, UTC_TIMESTAMP(), NOW()) AS hours");
                    assert.equal(Number(control.hours), hours, `La zona ${offset} no surtió efecto en la sesión`);

                    const id = await insertProduct(validProduct(categoryId));
                    const [[diff]] = await conn.query(
                        "SELECT TIMESTAMPDIFF(SECOND, created_at, UTC_TIMESTAMP()) AS created_seconds, " +
                            "TIMESTAMPDIFF(SECOND, updated_at, UTC_TIMESTAMP()) AS updated_seconds FROM products WHERE id = ?",
                        [id],
                    );

                    // Tolerancia de unos segundos por la duración de las sentencias.
                    for (const seconds of [diff.created_seconds, diff.updated_seconds]) {
                        assert.ok(
                            Number(seconds) >= -2 && Number(seconds) <= 10,
                            `Con zona de sesión ${offset} la fecha predeterminada no es UTC (diferencia: ${seconds} s)`,
                        );
                    }
                }
            } finally {
                await conn.query("SET time_zone = ?", [observed.timeZone]);
            }
        }));

    test("updated_at no se actualiza solo: cada UPDATE debe asignarlo con UTC_TIMESTAMP()", () =>
        withRollback(async () => {
            const categoryId = await insertCategory();
            const past = "2020-01-01 00:00:00";
            const id = await insertProduct(validProduct(categoryId, { created_at: past, updated_at: past }));
            const readUpdatedAt = async () => {
                const [[row]] = await conn.query("SELECT DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS value FROM products WHERE id = ?", [id]);
                return row.value;
            };

            // Diseño aprobado: no hay ON UPDATE CURRENT_TIMESTAMP (usaría la zona de la sesión, no UTC).
            await conn.query("UPDATE products SET name = 'Nombre actualizado' WHERE id = ?", [id]);
            assert.equal(await readUpdatedAt(), past, "updated_at cambió sin que la sentencia lo asignara");

            // Convención: el código que actualiza productos asigna updated_at en UTC.
            await conn.query("UPDATE products SET name = 'Otro nombre', updated_at = UTC_TIMESTAMP() WHERE id = ?", [id]);
            const [[diff]] = await conn.query("SELECT TIMESTAMPDIFF(SECOND, updated_at, UTC_TIMESTAMP()) AS seconds FROM products WHERE id = ?", [id]);
            assert.ok(Number(diff.seconds) >= -2 && Number(diff.seconds) <= 10, `updated_at no quedó en UTC (diferencia: ${diff.seconds} s)`);
            assert.notEqual(await readUpdatedAt(), past);
        }));
});
