-- SQL 01: users with the most courses
SELECT u.id, u.name, u.email, COUNT(c.id) AS total_courses
FROM users u
LEFT JOIN courses c ON c.user_id = u.id
GROUP BY u.id, u.name, u.email
ORDER BY total_courses DESC, u.name;

-- SQL 02: course(s) with the most contents (ties included)
WITH totals AS (
  SELECT c.id, c.unique_code, c.title, COUNT(ct.id) AS total_contents
  FROM courses c
  LEFT JOIN modules m ON m.course_id = c.id
  LEFT JOIN contents ct ON ct.module_id = m.id
  GROUP BY c.id, c.unique_code, c.title
)
SELECT * FROM totals
WHERE total_contents = (SELECT MAX(total_contents) FROM totals);

-- SQL 03: all courses with total modules and contents (single query)
SELECT c.id, c.unique_code, c.title,
       COUNT(DISTINCT m.id) AS total_modules,
       COUNT(ct.id)         AS total_contents
FROM courses c
LEFT JOIN modules m ON m.course_id = c.id
LEFT JOIN contents ct ON ct.module_id = m.id
GROUP BY c.id, c.unique_code, c.title
ORDER BY c.id;

-- SQL 04: all contents with the course name (single query)
SELECT ct.id AS content_id, ct.title AS content_title, c.title AS course_title
FROM contents ct
JOIN modules m ON m.id = ct.module_id
JOIN courses c ON c.id = m.course_id
ORDER BY c.id, m.id, ct.id;

-- SQL 05: users who watched content ID = 2
SELECT u.id, u.name, u.email, cv.watched_at
FROM content_views cv
JOIN users u ON u.id = cv.user_id
WHERE cv.content_id = 2;
