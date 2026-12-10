import { InquiryLink } from "@/components/inquiry-link";
import { websiteContent } from "@/modules/communication/cms";
import { PublicPage } from "@/components/public";
import { submitContact } from "@/modules/communication/contact";
export const metadata = { title: "Contact" };
export default async function Page({searchParams}:{searchParams:Promise<{status?:string}>}) {
  const [{status},page]=await Promise.all([searchParams,websiteContent("contact")]);
  return <PublicPage title={page.title}><div className="panel narrow"><p>{page.body}</p>
    {status && <p role="status">{status === "sent" ? "Your message has been received." : "Your message could not be saved. Check your details and try again."}</p>}
    <form action={submitContact}><label>Name<input name="name" required maxLength={100}/></label><label>Email<input name="email" type="email" required/></label><label>Message<textarea name="message" required maxLength={3000}/></label><button className="button primary">Send message</button></form><div className="actions"><InquiryLink/></div>
  </div></PublicPage>;
}
