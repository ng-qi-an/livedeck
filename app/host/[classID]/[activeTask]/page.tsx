'use client';

import EditorHost from "@/components/classUI/host/EditorHost";
import LongAnswerHost from "@/components/classUI/host/LongAnswerHost";
import MCQHost from "@/components/classUI/host/MCQHost";
import ShortAnswerHost from "@/components/classUI/host/ShortAnswerHost";
import NotFound from "@/components/classUI/NotFound";
import Start from "@/components/classUI/Start"
import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation"
import { useContext, useEffect, useState } from "react"

export default function Page(){
    const { activeTask, classID } = useParams()
    const router = useRouter()
    const ctx = useContext<any>(ClassContext)


    return <div className="flex flex-col h-screen w-full">
        {activeTask == "start" ? 
            <Start teacher onClick={()=> router.push(`/host/${classID}/${ctx.tasks[0].id}`)}/> 
        : ctx.taskData ? <>
            <div className="w-full bg-white border-b flex items-center justify-center h-[70px]">
                <p className="absolute left-[30px] font-semibold">{ctx.tasks.indexOf(ctx.taskData) + 1} of {ctx.tasks.length}</p>
                <p className="font-semibold text-lg">{ctx.taskData.type == "editor" ? "Code Editor" : ctx.taskData.type == "mcq" ? "Multiple Choice" : ctx.taskData.type == "short-answer" ? "Short Answer" : ctx.taskData.type == "long-answer" ? "Long Answer" : "Unknown"}</p>
                <Button variant={ctx.stage == 2 ? 'default' : 'outline'} className="absolute right-[30px] px-7" onClick={()=>{
                    if (ctx.stage == 1){
                        ctx.setStage(2)
                    } else if (ctx.stage == 2){
                        if (ctx.tasks.indexOf(ctx.taskData) < ctx.tasks.length - 1){
                            router.push(`/host/${classID}/${ctx.tasks[ctx.tasks.indexOf(ctx.taskData) + 1].id}`)
                        } else {
                            router.push(`/host/${classID}/end`)
                        }
                    }
                }}>{ctx.stage == 2 ? "Next" : "Skip"}</Button>
            </div>
            {ctx.taskData.type == "mcq" ? 
                <MCQHost/>
            : ctx.taskData.type == "short-answer" ?
                <ShortAnswerHost/>
            : ctx.taskData.type == "long-answer" ?
                <LongAnswerHost/>
            : ctx.taskData.type == "editor" ?
                <EditorHost/>
            :
                <NotFound taskName={activeTask?.toString()} stage={ctx.stage}/>
            }
        </>
        :
            <NotFound taskName={activeTask?.toString()} stage={ctx.stage}/>
        }
    </div>
}