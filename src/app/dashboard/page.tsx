import { redirect } from "next/navigation";
import { requireActor } from "@/modules/auth/authorize";
import { workspace } from "@/modules/auth/roles";

export default async function Dashboard() {
  const actor = await requireActor();
  redirect("/" + workspace[actor.role] + "/dashboard");
}
