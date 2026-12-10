import { PublicPage } from "./public";
import { type WebsitePage,websiteContent } from "@/modules/communication/cms";
export async function pageMetadata(slug:WebsitePage) {
  const page=await websiteContent(slug);
  return {title:page.title,description:page.description ?? page.body.slice(0,160)};
}
export async function WebsiteContentPage({slug}:{slug:WebsitePage}) {
  const page=await websiteContent(slug);
  return <PublicPage title={page.title}><p className="narrow whitespace-pre-wrap">{page.body}</p></PublicPage>;
}
