import { requireActor } from "@/modules/auth/authorize";
import { defaults,websiteContent,type WebsitePage } from "@/modules/communication/cms";
import { cmsAction } from "@/modules/communication/cms-actions";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireActor(["SUPER_ADMIN"]);
  const keys=Object.keys(defaults) as WebsitePage[];
  const [pages,{message}]=await Promise.all([Promise.all(keys.map(websiteContent)),searchParams]);
  return <><h2>Website content</h2><Message message={message}/><div className="grid">{pages.map((page,index)=><article className="panel" key={keys[index]}><h3 className="mb-4">{keys[index]}</h3><form action={cmsAction}>
    <input type="hidden" name="slug" value={keys[index]}/><label>Title<input name="title" defaultValue={page.title} required maxLength={160}/></label><label>Body<textarea name="body" defaultValue={page.body} required maxLength={8000}/></label><label>Search description<input name="description" defaultValue={page.description ?? ""} maxLength={240}/></label><button className="button primary">Save page</button>
  </form></article>)}</div></>;
}
