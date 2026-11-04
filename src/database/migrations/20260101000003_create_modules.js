/** @param {import('knex').Knex} knex */
exports.up = (knex) =>
  knex.schema.createTable("modules", (t) => {
    t.increments("id").primary();
    t.integer("course_id").notNullable().references("id").inTable("courses").onDelete("CASCADE");
    t.string("title", 200).notNullable();
    t.text("description");
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    t.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("RESTRICT");
    t.index("course_id");
    t.index("user_id");
  });

/** @param {import('knex').Knex} knex */
exports.down = (knex) => knex.schema.dropTableIfExists("modules");
