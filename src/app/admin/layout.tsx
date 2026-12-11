import { Workspace } from "@/components/workspace";
import { requireActor } from "@/modules/auth/authorize";
export const dynamic = "force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}) {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN"]);
  return <Workspace title="Administration" links={{
    "Overview":"/admin/dashboard",
    "Courses and batches":"/admin/catalog",
    "Admissions":"/admin/enrollments",
    "Payments":"/admin/payments",
    "Classes":"/admin/classes",
    "Academics":"/admin/academics",
    "Materials":"/admin/materials",
    "Announcements":"/admin/announcements",
    "Ledger":"/admin/ledger",
    "Reports":"/admin/reports",
    "Accounts":"/admin/users",
    ...(actor.role==="SUPER_ADMIN"?{"Website":"/admin/website","Permissions":"/admin/permissions","Audit":"/admin/audit"}:{}),
  }}>{children}</Workspace>;
}
