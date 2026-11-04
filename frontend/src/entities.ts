// Declarative description of each CRUD screen. CrudPage renders table + form from this.
export type Field = {
  name: string;
  label: string;
  type: "text" | "email" | "textarea" | "select" | "relation";
  required?: boolean;
  options?: string[]; // for "select"
  relation?: { resource: string; labelKey: string }; // for "relation" (foreign key)
};

export type Entity = {
  resource: string; // API path segment
  title: string;
  fields: Field[];
  showViewers?: boolean; // contents only
};

const userRel = { resource: "users", labelKey: "name" };

export const entities: Entity[] = [
  {
    resource: "users",
    title: "Users",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "status", label: "Status", type: "select", options: ["active", "inactive"], required: true },
    ],
  },
  {
    resource: "courses",
    title: "Courses",
    fields: [
      { name: "unique_code", label: "Unique code", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "user_id", label: "Created by", type: "relation", relation: userRel, required: true },
    ],
  },
  {
    resource: "modules",
    title: "Modules",
    fields: [
      { name: "course_id", label: "Course", type: "relation", relation: { resource: "courses", labelKey: "title" }, required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "user_id", label: "Created by", type: "relation", relation: userRel, required: true },
    ],
  },
  {
    resource: "contents",
    title: "Contents",
    showViewers: true,
    fields: [
      { name: "module_id", label: "Module", type: "relation", relation: { resource: "modules", labelKey: "title" }, required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "content", label: "Content", type: "textarea", required: true },
    ],
  },
];
