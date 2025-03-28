import Editor from "@/components/Editor";
import { ClassContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle, DialogContent } from "@/components/ui/dialog";
import { presets } from "@/lib/presets";
import { SandpackPreview, SandpackProvider } from "@codesandbox/sandpack-react";
import localforage from "localforage";
import { useParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Icon from "@/components/ui/Icon";
import RestartTask from "./restartTask";

export default function EditorHost(){
    const ctx = useContext<any>(ClassContext)
    const { activeTask, classID }:{activeTask: string, classID:string} = useParams()
    const [editors, setEditors] = useState<any>({})
    const [previewID, setPreviewID] = useState<string | null>(null)
    const [previewFiles, setPreviewFiles] = useState<any>({})
    const [showPreview, setShowPreview] = useState<boolean>(false)
    const convertedTime = Math.floor(ctx.time / (60*60)) || Math.floor(ctx.time / 60) || ctx.time

    async function updateEditors(newEditors:any){
        var storedEditors: any | null = await localforage.getItem("editors")
        if (!storedEditors){
            storedEditors = {}
        }
        if (!storedEditors[classID]){
            storedEditors[classID] = {}
        }
        storedEditors[classID][activeTask] = newEditors
        console.log(storedEditors)
        await localforage.setItem("editors", storedEditors)
    }

    useEffect(()=>{
        if (ctx.stage == -1){
            if (!ctx.responses[activeTask]){
                ctx.setStage(1)
            } else {
                if (Object.keys(ctx.responses[activeTask]).length < 1){
                    ctx.setStage(1)
                } else if (ctx.resumeTask != activeTask){
                    ctx.setStage(0)
                }
            }
        }
    }, [ctx.stage, ctx.responses])

    useEffect(()=>{
        if (ctx.socket){
            // ctx.socket.on("clientEditorUpdate", async(data: any)=>{
            //     var copyEditors: any | null = await localforage.getItem("editors") || {}
            //     copyEditors = copyEditors[classID] || {}
            //     copyEditors = copyEditors[activeTask] || {}

            //     copyEditors[data.requesterID] = data.files
            //     ctx.socket.emit("arcusEditorUpdate", {token: localStorage.getItem("token"), editors: copyEditors, activeTask, classID})
            //     setEditors(copyEditors)
            //     updateEditors(copyEditors)
            // })
            // ctx.socket.on("getClientEditor", async(data: any)=>{
            //     console.log("[SOCKET] Getting editor", data)
            //     const storedEditors : any = await localforage.getItem("editors") || {}
            //     if (!storedEditors[classID]){
            //         storedEditors[classID] = {}
            //     }
            //     if (!storedEditors[classID][activeTask]){
            //         storedEditors[classID][activeTask] = {}
            //     }
            //     return ctx.socket.emit("getClientEditor", {token: localStorage.getItem('token'), requester: data.requester, files: storedEditors[classID][activeTask][data.requesterID] || null})
            // })
        }
        return ()=>{
            if (ctx.socket){
                // ctx.socket.off("clientEditorUpdate")
                // ctx.socket.off("getClientEditor")
            }
        }
    }, [ctx.socket])

    useEffect(()=>{
        console.log(editors)
    }, [editors])
    return <div className="flex flex-col items-center h-full w-full">
        <div className="flex-1"/>
        {ctx.stage == 0 ? 
            <RestartTask/>    
        : ctx.stage == 1 ? 
        <>
            <div className="w-full max-w-[1000px] flex gap-2">
                <div className="w-full flex flex-col items-center justify-center bg-white border rounded-md">
                    <h1 className="text-3xl font-bold">{ctx.taskData.name}</h1>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="min-w-[250px] h-[130px] flex flex-col items-center justify-center bg-white border rounded-md">
                        <h2 className="text-4xl font-bold">{convertedTime}</h2>
                        <p>{ctx.time > 60*60 ? "hours" : ctx.time > 60 ? "minutes" : "seconds"}</p>
                    </div>
                    <div className="min-w-[250px] h-[130px] flex flex-col items-center justify-center bg-white border rounded-md">
                        <h2 className="text-4xl font-bold">{Object.keys(ctx.responses[ctx.activeTask] || []).length}</h2>
                        <p>answers</p>
                    </div>
                </div>
            </div>
            <div className="mt-4 w-full max-w-[1000px] border rounded-md bg-white h-[300px] flex items-center justify-center">
                <p>Waiting for responses..</p>
            </div>
        </>
        : ctx.stage == 2 &&
            <>
                <AnimatePresence>
                {showPreview && <motion.div key={'previewBackdrop'} className={`fixed top-0 left-0 w-screen h-screen ${showPreview ? 'bg-black/30' : 'bg-transparent'} flex items-center z-[30] justify-center`} onClick={()=> {
                            setShowPreview(false)
                            setPreviewID(null)
                            setPreviewFiles({})
                        }} >
                <motion.div layoutId={`preview-${previewID}`} key={'previewWindow'} className="flex flex-col rounded-md bg-white w-[95vw] h-[90vh] p-4" onClick={(e)=>{
                    e.stopPropagation()
                }}>
                    <div className="flex items-center mb-2 mt-1 pl-2">
                        <h1 className="text-lg font-semibold">Preview</h1>
                        <Button className="ml-auto p-0 w-[30px] h-[30px]" onClick={()=> {
                            setShowPreview(false)
                            setPreviewID(null)
                            setPreviewFiles({})
                        }} variant={'outline'}><Icon className="text-base" icon="close"/></Button>
                    </div>
                    <div className="h-full w-full">
                        {/* @ts-ignore */}
                        <Editor files={previewFiles} setFiles={setPreviewFiles} onFilesChange={()=>{}} template={presets[ctx.taskData.preset].template} readOnly />
                    </div>
                </motion.div>
                </motion.div>}
                </AnimatePresence>
                <div className="w-full max-w-[1000px] flex gap-2">
                    <div className="w-full flex flex-col items-center justify-center bg-white border rounded-md">
                        <h1 className="text-2xl font-semibold">{ctx.taskData.name}</h1>
                    </div>
                    <div className="min-w-[150px] h-[65px] flex items-center justify-center bg-white border rounded-md">
                        <h2 className="text-xl font-semibold">{Object.keys(ctx.responses[ctx.activeTask] || []).length} answers</h2>
                    </div>
                </div>
                <div className="mt-4 w-full max-w-[1000px] border rounded-md bg-white h-[60%] flex flex-wrap py-3 px-3">
                    {ctx.responses[ctx.activeTask] && Object.values(ctx.responses[ctx.activeTask]).map((response: any, index: number)=> {
                        return <div key={index} className="w-[300px] h-[175px] rounded-md border overflow-hidden relative">
                            <div onClick={(e)=>{
                                e.stopPropagation()
                                setPreviewFiles(response)
                                setPreviewID(Object.keys(ctx.responses[ctx.activeTask])[index])
                                setShowPreview(true)
                            }} className="absolute z-[20] top-0 left-0 w-full h-full cursor-pointer flex px-4 py-2 flex-col" style={{backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.8), 20%, rgba(0,0,0,0))'}}>
                                <div className="flex-1"/>
                                <p className="text-white font-medium">{ctx.users.find((x:any)=> x.id == Object.keys(ctx.responses[ctx.activeTask])[index]) ? ctx.users.find((x:any)=> x.id == Object.keys(ctx.responses[ctx.activeTask])[index]).name : "Unknown"}</p>
                            </div>
                            {!showPreview && <motion.div layoutId={`preview-${Object.keys(ctx.responses[ctx.activeTask])[index]}`} >
                                {/* @ts-ignore */}
                                <SandpackProvider style={{height: '100%'}} files={response} template={presets[ctx.taskData.preset].template}>
                                    <SandpackPreview style={{height: '100%'}} showOpenInCodeSandbox={false} showRefreshButton={false} />
                                </SandpackProvider>
                            </motion.div>
                            }
                        </div>
                    })}
                </div>
            </>
        }
        <div className="flex-1"/>
    </div>
}