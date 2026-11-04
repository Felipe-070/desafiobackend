/** @param {import('knex').Knex} knex */
exports.up = (knex) =>
  knex.schema.createTable("courses", (t) => {
    t.increments("id").primary();
    t.string("unique_code", 50).notNullable().unique();
    t.string("title", 200).notNullable();
    t.text("description");
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    t.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("RESTRICT");
    t.index("user_id");
  });

/** @param {import('knex').Knex} knex */
exports.down = (knex) => knex.schema.dropTableIfExists("courses");
