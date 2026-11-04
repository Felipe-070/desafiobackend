/** @param {import('knex').Knex} knex */
exports.up = async (knex) => {
  await knex.schema.createTable("users", (t) => {
    t.increments("id").primary();
    t.string("name", 150).notNullable();
    t.string("email", 255).notNullable().unique();
    t.string("status", 20).notNullable().defaultTo("active"); // active | inactive
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    t.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
  });
  await knex.raw(
    "ALTER TABLE users ADD CONSTRAINT users_status_check CHECK (status IN ('active','inactive'))"
  );
};

/** @param {import('knex').Knex} knex */
exports.down = (knex) => knex.schema.dropTableIfExists("users");
