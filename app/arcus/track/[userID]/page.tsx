'use client';

import { ClassContext } from "@/components/providers"
import { Progress } from "@/components/ui/progress";
import { presets } from "@/lib/presets";
import { SandpackPreview, SandpackProvider } from "@codesandbox/sandpack-react";
import { useParams, useRouter } from "next/navigation";
import { useContext, useEffect } from "react"

export default function TrackUser(){
    const ctx = useContext<any>(ClassContext)
    const router = useRouter()
    const { userID } : {userID: string} = useParams()
    const user = ctx.users.find((user:any)=> user.id == userID)
    const isActive = Object.values(ctx.activeUsers).includes(userID)
    const userResponses = Object.keys(ctx.responses).filter((x:any) => Object.keys(ctx.responses[x] || {}).includes(userID))
    useEffect(()=>{
        if (!user){
            router.push('/arcus')
        }
    }, [])
    
    return user && <div className="w-[80vw] max-w-[650px] flex items-center mt-4 gap-2">
        <div className="flex flex-col max-w-[225px] w-full gap-2">
            <div className="w-full flex flex-col bg-popover rounded-lg px-4 py-3 border">
                <img src={user.avatar} className={`w-[100px] h-[100px] rounded-lg ${!isActive && 'grayscale'}`}/>
                <h1 className="text-lg font-medium mt-2 line-clamp-2 break-words">{user.name}</h1>
                <p className="opacity-70 text-sm">{user.id}</p>
            </div>
            <div className="w-full flex flex-col bg-popover rounded-lg px-4 py-2 border">
                <p className="text-sm mb-1.5">Progress</p>
                <Progress className="h-[7px]" value={(userResponses.length / ctx.tasks.length) * 100} />
                <p className="text-sm mb-1.5 mt-4">Correct Answers (MCQ)</p>
                <Progress className="h-[7px] mb-1" value={(userResponses.filter((x:any)=> {
                   const task = ctx.tasks.find((y:any)=> y.id == x && y.type == 'mcq')
                   if (task) {
                    return task.answers.includes(task.options.indexOf(task.options.find((z:any) => z.id == ctx.responses[x][userID])))
                   } else {
                    return false
                   }
                }).length / ctx.tasks.filter((y:any)=> y.type == 'mcq').length) * 100} />
            </div>
        </div>
        
        <div className="h-full w-full">
            <div className="w-full flex flex-col items-center justify-center h-full bg-popover rounded-lg overflow-hidden border">
                {ctx.taskData?.type == "editor" ?
                    (ctx.editors[userID] ? 
                        /* @ts-ignore */
                        <SandpackProvider style={{height: '100%', width: '100%'}} files={ctx.editors[userID]} template={presets[ctx.taskData.preset].template}>
                            <SandpackPreview style={{height: '100%', width: '100%'}} showOpenInCodeSandbox={false} showRefreshButton={false} />
                        </SandpackProvider>
                    :
                    <p className="font-medium opacity-70">No editor</p>)
                :
                    <p className="font-medium opacity-70">Not in an editor</p>
                }
            </div>
        </div>
    </div>
}