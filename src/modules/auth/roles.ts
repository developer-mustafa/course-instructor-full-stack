export const roles = ["SUPER_ADMIN", "ADMIN", "TEACHER", "STAFF", "STUDENT"] as const;
export type Role = typeof roles[number];

export const workspace: Record<Role, string> = {
  SUPER_ADMIN: "admin", ADMIN: "admin", TEACHER: "teacher", STAFF: "staff", STUDENT: "student",
};
