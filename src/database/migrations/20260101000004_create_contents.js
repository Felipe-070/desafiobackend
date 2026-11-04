/** @param {import('knex').Knex} knex */
exports.up = (knex) =>
  knex.schema.createTable("contents", (t) => {
    t.increments("id").primary();
    t.integer("module_id").notNullable().references("id").inTable("modules").onDelete("CASCADE");
    t.string("title", 200).notNullable();
    t.text("content").notNullable();
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    t.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    t.index("module_id");
  });

/** @param {import('knex').Knex} knex */
exports.down = (knex) => knex.schema.dropTableIfExists("contents");
