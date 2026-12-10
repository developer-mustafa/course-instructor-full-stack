import Link from "next/link";
import type { ReactNode } from "react";
import { SignOut } from "./sign-out";
export function Workspace({title,links,children}:{title:string;links:Record<string,string>;children:ReactNode}) {
  return <section className="wrap section workspace"><div className="workspace-header"><h1 className="page-title">{title}</h1><SignOut/></div>
  <div className="workspace-grid"><aside className="panel"><nav aria-label="Workspace">{Object.entries(links).map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav></aside><div className="workspace-body">{children}</div></div></section>;
}
export function Message({message}:{message?:string}) {
  return message ? <p className="panel" role="status">{message}</p> : null;
}
