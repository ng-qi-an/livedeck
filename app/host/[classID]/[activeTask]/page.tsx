'use client';

import NotFound from "@/components/classUI/NotFound";
import Start from "@/components/classUI/Start"
import { ClassContext } from "@/components/providers"
import { useParams, useRouter } from "next/navigation"
import { useContext } from "react"

export default function Page(){
    const { activeTask, classID } = useParams()
    const router = useRouter()
    const ctx = useContext<any>(ClassContext)
    return <>
        {activeTask == "start" ? 
            <Start teacher onClick={()=> router.push(`/host/${classID}/${ctx.tasks[0].id}`)}/> : <NotFound taskName={activeTask?.toString()} stage={ctx.stage}/>
        }
    </>
}