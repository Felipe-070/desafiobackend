// Extra table to answer "which users watched content X".
// N:N between users and contents, one row per (user, content).
/** @param {import('knex').Knex} knex */
exports.up = (knex) =>
  knex.schema.createTable("content_views", (t) => {
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.integer("content_id").notNullable().references("id").inTable("contents").onDelete("CASCADE");
    t.timestamp("watched_at").notNullable().defaultTo(knex.fn.now());
    t.primary(["user_id", "content_id"]);
    t.index("content_id");
  });

/** @param {import('knex').Knex} knex */
exports.down = (knex) => knex.schema.dropTableIfExists("content_views");
