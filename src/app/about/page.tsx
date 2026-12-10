import { pageMetadata,WebsiteContentPage } from "@/components/website-page";
export const dynamic="force-dynamic";
export function generateMetadata() { return pageMetadata("about"); }
export default function Page() { return <WebsiteContentPage slug="about"/>; }
