import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword,verifyPassword } from "../src/modules/auth/password";

test("hashes passwords with independent salts and verifies only the matching password",async()=>{
  const password="A good example password";
  const first=await hashPassword(password);
  const second=await hashPassword(password);
  assert.notEqual(first,second);
  assert.equal(await verifyPassword(password,first),true);
  assert.equal(await verifyPassword("Wrong password",first),false);
  assert.equal(await verifyPassword(password),false);
});
