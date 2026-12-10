import { z } from "zod";
import { database } from "../src/db";
import { profiles,userRoles,users } from "../src/db/schema";
import { hashPassword } from "../src/modules/auth/password";
import { eq } from "drizzle-orm";

async function createUser() {
  const {name,email,password,role}=z.object({
    name:z.string().trim().min(2).max(100),email:z.string().trim().toLowerCase().email().max(254),password:z.string().min(12).max(128),
    role:z.enum(["SUPER_ADMIN","ADMIN","TEACHER","STAFF"]),
  }).parse({name:process.env.BOOTSTRAP_NAME,email:process.env.BOOTSTRAP_EMAIL,password:process.env.BOOTSTRAP_PASSWORD,role:process.env.BOOTSTRAP_ROLE});
  const passwordHash=await hashPassword(password);
  await database().transaction(async tx=>{
    const [existing]=await tx.select({id:users.id}).from(users).where(eq(users.email,email));
    let userId=existing?.id;
    if(existing){
      await tx.update(users).set({
        name,
        passwordHash,
        emailVerified:new Date(),
        disabled:false,
        sessionVersion:0,
      }).where(eq(users.id,existing.id));
      await tx.insert(userRoles).values({userId:existing.id,role}).onConflictDoUpdate({
        target:userRoles.userId,
        set:{role},
      });
    }else{
      const [created]=await tx.insert(users).values({
        name,email,passwordHash,emailVerified:new Date(),disabled:false,sessionVersion:0,
      }).returning({id:users.id});
      userId=created.id;
      await tx.insert(userRoles).values({userId:created.id,role});
      await tx.insert(profiles).values({userId:created.id});
    }
    if(!userId) throw new Error("Could not create the account");
  });
}
createUser().then(()=>console.log("Bootstrap account ready"),(error)=>{console.error("Could not create the account.",error instanceof Error?error.message:error);process.exitCode=1;});
