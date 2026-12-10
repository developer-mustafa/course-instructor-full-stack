import { MessageCircle } from "lucide-react";
export function InquiryLink() {
  const number=process.env.NEXT_PUBLIC_WHATSAPP_INQUIRY_NUMBER;
  if(!number || !/^[1-9]\d{7,14}$/.test(number)) return null;
  return <a className="button outline" href={"https://wa.me/"+number} target="_blank" rel="noreferrer"><MessageCircle size={18}/>WhatsApp inquiry</a>;
}
