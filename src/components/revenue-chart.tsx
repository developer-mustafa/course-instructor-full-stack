"use client";

import { Bar,BarChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis } from "recharts";
export function RevenueChart({data}:{data:{month:string;bdt:number}[]}) {
  if(!data.length) return null;
  return <figure className="panel my-4"><figcaption className="mb-4 font-semibold">Verified revenue by payment month in BDT</figcaption>
    <div className="h-64"><ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} accessibilityLayer><CartesianGrid stroke="#e5ebf4" vertical={false}/><XAxis dataKey="month"/><YAxis width={76}/><Tooltip/><Bar dataKey="bdt" name="Verified BDT" fill="#1769aa" radius={[5,5,0,0]}/></BarChart>
    </ResponsiveContainer></div>
  </figure>;
}
