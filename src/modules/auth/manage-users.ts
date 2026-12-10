import { and,desc,eq,ilike,ne,or,sql } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,profiles,userRoles,users } from "@/db/schema";
import type {Role} from "./roles";
import { hashPassword } from "./password";

export function userRows(page:number,query:string,canManageAll:boolean) {
  return database().select({id:users.id,name:users.name,email:users.email,verified:users.emailVerified,disabled:users.disabled,role:userRoles.role})
    .from(users).innerJoin(userRoles,eq(userRoles.userId,users.id))
    .where(and(canManageAll?undefined:eq(userRoles.role,"STUDENT"),
      query?or(ilike(users.name,"%"+query+"%"),ilike(users.email,"%"+query+"%")):undefined))
    .orderBy(desc(users.createdAt),users.id).limit(26).offset((page-1)*25);
}

export async function updateUser(actor:{id:string;role:Role},targetId:string,change:{role?:Role;disabled?:boolean}) {
  if(actor.id===targetId || (actor.role!=="ADMIN" && actor.role!=="SUPER_ADMIN")) throw new Error("Permission denied");
  return database().transaction(async tx=>{
    const [target]=await tx.select({id:users.id,verified:users.emailVerified,role:userRoles.role}).from(users)
      .innerJoin(userRoles,eq(userRoles.userId,users.id)).where(and(eq(users.id,targetId),ne(userRoles.role,"SUPER_ADMIN"))).for("update");
    if(!target || (actor.role==="ADMIN" && (target.role!=="STUDENT" || change.role)) || (change.role==="SUPER_ADMIN" && actor.role!=="SUPER_ADMIN") ||
      (change.role && !target.verified)) throw new Error("Permission denied");
    if(change.role) await tx.update(userRoles).set({role:change.role}).where(eq(userRoles.userId,targetId));
    await tx.update(users).set({disabled:change.disabled,sessionVersion:sql`${users.sessionVersion} + 1`}).where(eq(users.id,targetId));
    await tx.insert(auditLogs).values({actorId:actor.id,operation:"user.update",entity:"user",entityId:targetId,details:change});
  });
}

export async function createManagedUser(
  actor:{id:string;role:Role},
  account:{name:string;email:string;password:string;role:Exclude<Role,"SUPER_ADMIN">|"SUPER_ADMIN"},
) {
  if(actor.role==="ADMIN" && account.role!=="STUDENT") throw new Error("Permission denied");
  if(actor.role!=="ADMIN" && actor.role!=="SUPER_ADMIN") throw new Error("Permission denied");
  if(account.role==="SUPER_ADMIN" && actor.role!=="SUPER_ADMIN") throw new Error("Permission denied");
  const passwordHash=await hashPassword(account.password);
  return database().transaction(async tx=>{
    const [user]=await tx.insert(users).values({
      name:account.name,
      email:account.email,
      passwordHash,
      emailVerified:new Date(),
      disabled:false,
      sessionVersion:0,
    }).onConflictDoNothing({target:users.email}).returning({id:users.id});
    if(!user) throw new Error("An account with this email already exists");
    await tx.insert(userRoles).values({userId:user.id,role:account.role});
    await tx.insert(profiles).values({userId:user.id});
    await tx.insert(auditLogs).values({
      actorId:actor.id,
      operation:"user.create",
      entity:"user",
      entityId:user.id,
      details:{role:account.role,email:account.email},
    });
  });
}

export async function resetManagedPassword(actor:{id:string;role:Role},targetId:string,password:string) {
  if(actor.role!=="SUPER_ADMIN" || actor.id===targetId) throw new Error("Permission denied");
  const passwordHash=await hashPassword(password);
  return database().transaction(async tx=>{
    const [target]=await tx.select({id:users.id}).from(users)
      .where(eq(users.id,targetId)).for("update");
    if(!target) throw new Error("Account not found");
    await tx.update(users).set({
      passwordHash,
      sessionVersion:sql`${users.sessionVersion} + 1`,
    }).where(eq(users.id,targetId));
    await tx.insert(auditLogs).values({
      actorId:actor.id,
      operation:"user.password_reset",
      entity:"user",
      entityId:targetId,
      details:{method:"admin"},
    });
  });
}

export function auditRows() {
  return database().select({id:auditLogs.id,actor:users.name,operation:auditLogs.operation,entity:auditLogs.entity,createdAt:auditLogs.createdAt})
    .from(auditLogs).leftJoin(users,eq(users.id,auditLogs.actorId)).orderBy(desc(auditLogs.createdAt)).limit(100);
}
