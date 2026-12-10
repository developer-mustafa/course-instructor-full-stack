import { staffGrants } from "@/modules/auth/permissions";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page() { const actor=await requireActor(["STAFF"]); const grants=await staffGrants(); return <><h2>Welcome, {actor.name}</h2><p>{grants.size ? "Use the workspace navigation to open your assigned operations." : "Your staff account has no assigned operations."}</p></>; }
