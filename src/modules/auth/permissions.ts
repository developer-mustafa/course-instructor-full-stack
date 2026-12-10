import { and,eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { database } from "@/db";
import { auditLogs,permissions,rolePermissions } from "@/db/schema";
import { requireActor } from "./authorize";

export const staffPermissions={
  "admissions.review":"Review admissions",
  "payments.review":"Review manual payments",
} as const;
export type StaffPermission=keyof typeof staffPermissions;

export async function staffGrants() {
  const records=await database().select({key:permissions.key}).from(permissions)
    .innerJoin(rolePermissions,and(eq(rolePermissions.permissionId,permissions.id),eq(rolePermissions.role,"STAFF")));
  return new Set(records.map(record=>record.key));
}
export async function requireReview(permission:StaffPermission) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN","STAFF"]);
  if(actor.role==="STAFF" && !(await staffGrants()).has(permission)) notFound();
  return actor;
}
export function grantStaff(actorId:string,key:StaffPermission,enabled:boolean) {
  return database().transaction(async tx=>{
    const [permission]=await tx.insert(permissions).values({key,label:staffPermissions[key]})
      .onConflictDoUpdate({target:permissions.key,set:{label:staffPermissions[key]}}).returning({id:permissions.id});
    if(enabled) await tx.insert(rolePermissions).values({role:"STAFF",permissionId:permission.id}).onConflictDoNothing();
    else await tx.delete(rolePermissions).where(and(eq(rolePermissions.role,"STAFF"),eq(rolePermissions.permissionId,permission.id)));
    await tx.insert(auditLogs).values({actorId,operation:"permission.staff",entity:"permission",entityId:permission.id,details:{key,enabled}});
  });
}
