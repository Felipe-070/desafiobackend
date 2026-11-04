import { z } from "zod";
import { crudRouter } from "../crud";

export const userSchema = z.object({
  name: z.string().min(1).max(150),
  email: z.string().email().max(255),
  status: z.enum(["active", "inactive"]).default("active"),
});

export default crudRouter("users", userSchema);
