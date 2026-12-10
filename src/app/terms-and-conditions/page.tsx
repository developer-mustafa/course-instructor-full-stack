import { pageMetadata,WebsiteContentPage } from "@/components/website-page";
export const dynamic="force-dynamic";
export function generateMetadata() { return pageMetadata("terms-and-conditions"); }
export default function Page() { return <WebsiteContentPage slug="terms-and-conditions"/>; }
