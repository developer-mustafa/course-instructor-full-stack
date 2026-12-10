import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { database } from "../src/db";
import { users,userRoles } from "../src/db/schema";
import { hashPassword } from "../src/modules/auth/password";
import assert from "node:assert/strict";
import test from "node:test";

const origin=process.env.WEBSITE_TEST_ORIGIN;
test("HTTP routes expose the catalog and protect private workspaces", {skip:!origin}, async()=>{
  assert.ok(origin);
  for(const route of ["/","/bn","/courses","/about","/instructors","/batches","/admission","/contact","/login","/register","/privacy-policy","/terms-and-conditions"]) {
    const response:Response=await fetch(new URL(route,origin),{redirect:"manual"});
    assert.equal(response.status,200,route);
    assert.doesNotMatch(await response.text(),/chat\.whatsapp\.com|meet\.google\.com/);
  }
  for(const route of ["/admin/dashboard","/admin/reports/export","/student/dashboard","/teacher/dashboard","/staff/dashboard","/student/join/group/00000000-0000-0000-0000-000000000000"]) {
    const response:Response=await fetch(new URL(route,origin),{redirect:"manual"});
    assert.ok(response.status===307 || response.status===303,route+" should redirect");
    assert.match(response.headers.get("location")??"",/\/login/);
  }
  const catalog=await fetch(new URL("/courses/hsc-english-crush-course-2026",origin));
  assert.equal(catalog.status,200);
  assert.match(await catalog.text(),/HSC English Crush Course 2026/);
});

test("Auth.js signs in a verified student and denies the admin workspace", {skip:!origin || process.env.WEBSITE_AUTH_FIXTURE!=="yes"}, async(context)=>{
  assert.ok(origin);
  const base=new URL(origin);
  assert.ok(["127.0.0.1","localhost"].includes(base.hostname));
  const db=database();
  const email="http-test-"+randomUUID()+"@example.invalid";
  const password="test-password-"+randomUUID();
  const [account]=await db.insert(users).values({name:"HTTP test student",email,passwordHash:await hashPassword(password),emailVerified:new Date(),disabled:false,sessionVersion:0}).returning({id:users.id});
  context.after(async()=>{
    await db.delete(userRoles).where(eq(userRoles.userId,account.id));
    await db.delete(users).where(eq(users.id,account.id));
    await db.$client.end();
  });
  await db.insert(userRoles).values({userId:account.id,role:"STUDENT"});
  const cookies = new Map<string,string>();
  function absorb(response:Response) {
    for(const header of response.headers.getSetCookie()) {
      const pair=header.split(";")[0];
      const index=pair.indexOf("=");
      if(index>0) cookies.set(pair.slice(0,index),pair);
    }
  }
  const csrf=await fetch(new URL("/api/auth/csrf",base));
  assert.equal(csrf.status,200);
  absorb(csrf);
  const {csrfToken}=await csrf.json() as {csrfToken:string};
  const response=await fetch(new URL("/api/auth/callback/credentials",base),{method:"POST",redirect:"manual",headers:{
    cookie:Array.from(cookies.values()).join("; "),"Content-Type":"application/x-www-form-urlencoded",
  },body:new URLSearchParams({csrfToken,email,password,callbackUrl:"/dashboard",json:"true"})});
  absorb(response);
  const result=await response.json() as {url?:string};
  const error=result.url?new URL(result.url,base).searchParams.get("error"):null;
  assert.ok([...cookies.keys()].some(name=>name.endsWith("session-token")),
    "Credentials callback returned HTTP " + response.status + (error && /^[A-Za-z]{1,40}$/.test(error) ? " ("+error+")" : ""));
  const headers={cookie:Array.from(cookies.values()).join("; ")};
  const dashboard=await fetch(new URL("/student/dashboard",base),{headers});
  assert.equal(dashboard.status,200);
  assert.match(await dashboard.text(),/HTTP test student/);
  const admin=await fetch(new URL("/admin/dashboard",base),{redirect:"manual",headers});
  assert.equal(admin.status,307);
  assert.equal(admin.headers.get("location"),"/dashboard");
});
