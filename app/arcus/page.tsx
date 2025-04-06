'use client';
import { ClassContext } from "@/components/providers";
import { useContext, useState } from "react";
import ArcusEditorView from "./mainViews/ArcusEditorView";
import ArcusMCQView from "./mainViews/ArcusMCQView";

export default function Dashboard(){
    const ctx = useContext<any>(ClassContext)

    return ctx.taskData && <div className="w-full px-4 h-full flex flex flex-col gap-3">
        {ctx.taskData ? (ctx.taskData.type == 'editor' ? <ArcusEditorView/> : ctx.taskData.type == "mcq" && <ArcusMCQView/>) : <></>}
    </div>
}