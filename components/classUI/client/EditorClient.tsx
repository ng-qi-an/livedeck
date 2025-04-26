import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import { useContext, useEffect, useState } from "react"
import { motion } from "motion/react"
import Spinner from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import Editor from "@/components/Editor"
import { presets } from "@/lib/presets"
import localforage from "localforage"

export default function EditorClient(){
    const ctx = useContext<any>(ClassContext)
    const [responded, setResponded] = useState(true)
    const [files, setFiles] = useState<any | null>(null)
    const [actualFiles, setActualFiles] = useState<any | null>(null)
    const [resetFiles, setResetFiles] = useState<null | string>(null)
    const [reloadEditor, setReloadEditor] = useState(false)

    useEffect(()=>{
        if (ctx.socket){
            ctx.socket.on("sendResponse", (data:any)=> {
                if (data.status == 'OK'){
                    setResponded(true)
                } else {
                    console.error("Failed to send response", data)
                }
            })
            ctx.socket.on("unsendResponse", (data:any)=> {
                if (data.status == 'OK'){
                    console.log("Unsend response")
                    setResponded(false)
                } else {
                    console.error("Failed to unsend response", data)
                }
            })
            ctx.socket.on('resetEditors', async(data:any)=>{
                console.log('reset editors')
                setResetFiles(data.taskID)
            })
            // ctx.socket.on("getEditor", (data:any)=>{
            //     console.log("[SOCKET] Getting editor", data)
            //     if (!data.files){
            //         setFiles(ctx.taskData.files)
            //     } else {
            //         setFiles(data.files)
            //     }
            // })
        }
        return ()=>{
            if (ctx.socket){
                ctx.socket.off("sendResponse")
                ctx.socket.off("resetEditors")
            }
        }
    }, [ctx.socket, ctx.taskData])
    useEffect(()=>{
        if (ctx.socket){        
            ctx.socket.on('retrieveEditor', (data:any)=>{
                if (data.taskID != ctx.activeTask) {
                    return console.error("task mismatch")
                }
                ctx.socket.emit('retrieveEditor', {token: window.localStorage.getItem('token'), activeTask: ctx.activeTask, classID: ctx.classID, files: files})
            })
        }
        return ()=>{
            if (ctx.socket){
                ctx.socket.off('retrieveEditor')
            }
        }
    }, [actualFiles])
    useEffect(()=>{
        if (ctx.taskData){
            async function getEditor(){
                const copyEditors: Record<string, any> = await localforage.getItem("editors") || {}
                if (resetFiles && resetFiles == ctx.activeTask){
                    setResponded(false)
                    copyEditors[ctx.activeTask] = {}
                    await localforage.setItem("editors", copyEditors)
                    setFiles(ctx.taskData.files)
                    setResetFiles(null)
                } else if (Object.keys(copyEditors[ctx.taskData.id] || {}).length < 1){
                    setFiles(ctx.taskData.files)
                } else {
                    setFiles(copyEditors[ctx.taskData.id])
                }
                setReloadEditor(false)
            }
            setReloadEditor(true)
            setTimeout(()=>{
                getEditor()
            }, 0)
            //ctx.socket.emit("getEditor", {token: localStorage.getItem('token')})
        }
    }, [ctx.taskData, resetFiles])
    useEffect(()=>{
        if (ctx.response){
            console.log(ctx.response)
            console.log("response existed, setting to true")
            setResponded(true)
        } else {
            setResponded(false)
        }
    }, [ctx.response, ctx.taskData])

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
                {!reloadEditor && <Editor showSubmit className="w-full" disconnected={ctx.disconnected} readOnly={responded} style={{width: '100% !important'}} files={files} setFiles={setFiles} template={presets[ctx.taskData.preset].template} onFilesChange={async(x:any)=> {
                        const copyEditors: Record<string, any> = await localforage.getItem("editors") || {}
                        copyEditors[ctx.activeTask] = x
                        await localforage.setItem("editors", copyEditors)
                        setActualFiles(x)
                        ctx.socket.emit("editorUpdate", {token: window.localStorage.getItem("token"), files: x, classID: ctx.classID, activeTask: ctx.activeTask})
                    }}
                    onSubmit={(x)=>{
                        ctx.socket.emit("sendResponse", {token: window.localStorage.getItem("token"), response: x, task: ctx.activeTask})
                        setResponded(true)
                    }}
                    onUnsubmit={()=>{
                        console.log("eqwrfq")
                        ctx.socket.emit("unsendResponse", {token: window.localStorage.getItem("token"), task: ctx.activeTask})
                    }}
                />}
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