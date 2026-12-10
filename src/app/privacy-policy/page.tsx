import { pageMetadata,WebsiteContentPage } from "@/components/website-page";
export const dynamic="force-dynamic";
export function generateMetadata() { return pageMetadata("privacy-policy"); }
export default function Page() { return <WebsiteContentPage slug="privacy-policy"/>; }
