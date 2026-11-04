/**
 * Seed: 5 users, 5 courses, modules and contents.
 *  - Course 1: 5 modules x 3 contents
 *  - Course 2: 3 modules x 5 contents
 *  - Course 3: 2 modules x 4 contents
 *  - Courses 4 and 5: 1 module x 2 contents (to reach 5 records per table)
 * Re-runnable: wipes the tables and restarts the ids.
 * @param {import('knex').Knex} knex
 */
exports.seed = async (knex) => {
  await knex.raw(
    "TRUNCATE content_views, contents, modules, courses, users RESTART IDENTITY CASCADE"
  );

  const users = await knex("users")
    .insert([
      { name: "Ana Silva", email: "ana@example.com", status: "active" },
      { name: "Bruno Costa", email: "bruno@example.com", status: "active" },
      { name: "Carla Souza", email: "carla@example.com", status: "active" },
      { name: "Diego Lima", email: "diego@example.com", status: "inactive" },
      { name: "Elisa Rocha", email: "elisa@example.com", status: "active" },
    ])
    .returning("id");
  const u = users.map((r) => r.id);

  // [unique_code, title, owner index, modules, contents per module]
  const plan = [
    ["NODE-101", "Node.js Fundamentals", 0, 5, 3],
    ["REACT-201", "React from Scratch", 0, 3, 5],
    ["SQL-301", "SQL and PostgreSQL", 1, 2, 4],
    ["TS-401", "TypeScript Essentials", 2, 1, 2],
    ["DOCKER-501", "Docker for Developers", 0, 1, 2],
  ];

  for (const [code, title, owner, modCount, contentCount] of plan) {
    const [course] = await knex("courses")
      .insert({
        unique_code: code,
        title,
        description: `Course: ${title}`,
        user_id: u[owner],
      })
      .returning("id");

    for (let m = 1; m <= modCount; m++) {
      const [mod] = await knex("modules")
        .insert({
          course_id: course.id,
          title: `Module ${m} - ${title}`,
          description: `Module ${m} of ${title}`,
          user_id: u[owner],
        })
        .returning("id");

      const rows = [];
      for (let c = 1; c <= contentCount; c++) {
        rows.push({
          module_id: mod.id,
          title: `Lesson ${m}.${c}`,
          content: `Content of lesson ${m}.${c} from ${title}.`,
        });
      }
      await knex("contents").insert(rows);
    }
  }

  // Who watched what (content id 2 = second lesson of the first course).
  await knex("content_views").insert([
    { user_id: u[0], content_id: 1 },
    { user_id: u[0], content_id: 2 },
    { user_id: u[1], content_id: 2 },
    { user_id: u[2], content_id: 2 },
    { user_id: u[4], content_id: 2 },
    { user_id: u[1], content_id: 3 },
    { user_id: u[3], content_id: 5 },
  ]);
};
