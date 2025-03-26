import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import { useContext, useEffect, useState } from "react"
import { motion } from "motion/react"
import Spinner from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import Editor from "@/components/Editor"
import { presets } from "@/lib/presets"

export default function EditorClient(){
    const ctx = useContext<any>(ClassContext)
    const [responded, setResponded] = useState(false)
    const [files, setFiles] = useState<any | null>(null)

    useEffect(()=>{
        if (ctx.socket){
            ctx.socket.on("sendResponse", (data:any)=> {
                if (data.status == 'OK'){
                    setResponded(true)
                } else {
                    console.error("Failed to send response", data)
                }
            })
            ctx.socket.on("getEditor", (data:any)=>{
                console.log("[SOCKET] Getting editor", data)
                if (!data.files){
                    setFiles(ctx.taskData.files)
                } else {
                    setFiles(data.files)
                }
            })
        }
        return ()=>{
            if (ctx.socket){
                ctx.socket.off("sendResponse")
                ctx.socket.off("getEditor")
            }
        }
    }, [ctx.socket, ctx.taskData])
    useEffect(()=>{
        if (ctx.taskData){
            setResponded(false)
            console.log("Getting editpor!!")
            ctx.socket.emit("getEditor", {token: localStorage.getItem('token')})
        }
    }, [ctx.taskData])

    return <div className="flex flex-col items-center h-screen w-full">
        <div className="w-full bg-white border-b flex items-center justify-center h-[60px]">
            <p className="absolute left-[30px] font-semibold">{ctx.tasks.indexOf(ctx.taskData) + 1} of {ctx.tasks.length}</p>
            <p className="font-semibold text-lg">{ctx.taskData.name}</p>
        </div>
        <div className="flex-1"/>
        
        {!files ? 
            <>
            <Spinner/>
            </>
        : ctx.stage == 1 ? 
            <div className="w-full h-full p-2">
                {/* @ts-ignore */}
                <Editor showSubmit className="w-full" disconnected={ctx.disconnected} readOnly={responded} style={{width: '100% !important'}} files={files} setFiles={setFiles} template={presets[ctx.taskData.preset].template} onFilesChange={(x:any)=> {
                        ctx.socket.emit("editorUpdate", {token: window.localStorage.getItem("token"), files: x})
                    }}
                    onSubmit={(x)=>{
                        ctx.socket.emit("sendResponse", {token: window.localStorage.getItem("token"), response: x, task: ctx.activeTask})
                        setResponded(true)
                    }}
                />
            </div>
        : ctx.stage == 2 ?
            <>
                <motion.h1 initial={{scale: 0}} animate={{scale: 1}} className="text-4xl font-bold">Look up!</motion.h1>
            </>
        : ctx.stage < 1 ? 
            <>Waiting for host <Spinner className="text-xl mt=2"/></>
        :
            <>{ctx.stage || 'unknown'}</>
        }
        <div className="flex-1"/>
    </div>
}