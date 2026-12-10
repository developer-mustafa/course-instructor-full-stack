"use client";

import { useState } from "react";
import { createColumnHelper,createSortedRowModel,rowSortingFeature,sortFns,tableFeatures,useTable,type SortingState } from "@tanstack/react-table";
type Payment={id:string;course:string;amount:number;method:string;status:string;reference:string;receipt:string|null};
const features=tableFeatures({rowSortingFeature,sortedRowModel:createSortedRowModel(),sortFns});
const column=createColumnHelper<typeof features,Payment>();
const amountFormat=new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT"});
const columns=column.columns([
  column.accessor("course",{header:"Course"}),
  column.accessor("amount",{header:"Amount",cell:cell=>amountFormat.format(cell.getValue()/100)}),
  column.accessor("method",{header:"Method"}),
  column.accessor("status",{header:"Status"}),
  column.accessor("reference",{header:"Reference"}),
  column.accessor("receipt",{header:"Receipt"}),
]);
export function PaymentHistory({data}:{data:Payment[]}) {
  const [sorting,setSorting]=useState<SortingState>([]);
  const table=useTable({data,columns,features,state:{sorting},onSortingChange:setSorting});
  if(!data.length) return <p>No payments have been submitted.</p>;
  return <div className="panel overflow-x-auto"><table className="w-full text-left">
    <caption className="mb-3 text-left font-semibold">Payment history</caption><thead>{table.getHeaderGroups().map(group=><tr key={group.id}>{group.headers.map(header=><th className="p-2" key={header.id} aria-sort={header.column.getIsSorted()==="asc"?"ascending":header.column.getIsSorted()==="desc"?"descending":"none"}>
      <button type="button" className="cursor-pointer" onClick={header.column.getToggleSortingHandler()}><table.FlexRender header={header}/>{header.column.getIsSorted()==="asc"?" ↑":header.column.getIsSorted()==="desc"?" ↓":""}</button>
    </th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map(row=><tr className="border-t" key={row.original.id}>{row.getAllCells().map(cell=><td className="p-2" key={cell.id}><table.FlexRender cell={cell}/></td>)}</tr>)}</tbody>
  </table></div>;
}
