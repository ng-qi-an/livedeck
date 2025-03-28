'use client';
import { ClassContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import { useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SandpackPreview, SandpackProvider } from "@codesandbox/sandpack-react";
import { presets } from "@/lib/presets";
import Editor from "@/components/Editor";

export default function Page(){
    const ctx = useContext<any>(ClassContext)
    const [previewID, setPreviewID] = useState<string | null>(null)
    const [previewFiles, setPreviewFiles] = useState<any>({})
    const [showPreview, setShowPreview] = useState<boolean>(false)

    return ctx.taskData && <div className="w-[80vw] max-w-[650px] h-[200px] mt-4 flex flex flex-col gap-3">
        <div className="flex items-center gap-3">
            <div className="w-full rounded-lg h-full bg-popover px-6 py-3 flex flex-col border">
                <h2 className="text-lg font-medium line-clamp-2">{ctx.taskData.name}</h2>
                <p className="opacity-70 mt-1 text-sm">Type: {ctx.taskData.type}</p>
                <p className="opacity-70 text-sm">Task ID: {ctx.activeTask}</p>
                <p className="opacity-70 text-sm">Class ID: {ctx.classID}</p>
                <div className="flex-1"/>
                <div className="flex items-center gap-2 w-full mb-1 mt-3">
                    <Button className="w-full bg-transparent" variant={'outline'}><Icon icon="arrow_back" className="text-base"/> Previous</Button>
                    <Button className="w-full bg-transparent" variant={'outline'}>End Lesson</Button>
                    <Button className="w-full bg-transparent" variant={'outline'}>Next <Icon icon="arrow_forward" className="text-base"/></Button>
                </div>
            </div>
            <div className="flex flex-col gap-3 min-w-[150px] h-full">
                <div className="border w-full max-w-[150px] h-full rounded-lg bg-popover px-6 py-3 flex flex-col items-center">
                    <p className="font-medium text-sm opacity-50 mb-1">Stage</p>
                    <h2 className="text-3xl font-medium">{ctx.stage}</h2>
                    <p className="opacity-70 font-medium text-sm">{ctx.stage == 0 ? "Deciding restart" : ctx.stage == 1 ? "In progress" : "Completed"}</p>
                </div>
                <div className="border w-full max-w-[150px] rounded-lg bg-popover px-6 py-3 flex items-center h-full flex-col justify-center">
                <p className="font-medium text-sm opacity-50 mb-1">Time (s)</p>
                    <h2 className="text-3xl font-medium">{ctx.time}</h2>
                </div>
            </div>
        </div>
        <AnimatePresence>
            {showPreview && <motion.div key={'previewBackdrop'} className={`fixed top-0 left-0 w-screen h-screen ${showPreview ? 'bg-black/30' : 'bg-transparent'} flex items-center z-[30] justify-center`} onClick={()=> {
                        setShowPreview(false)
                        setPreviewID(null)
                        setPreviewFiles({})
                    }} >
            <motion.div layoutId={`preview-${previewID}`} key={'previewWindow'} className="flex flex-col rounded-md bg-popover w-[95vw] h-[90vh] p-4" onClick={(e)=>{
                e.stopPropagation()
            }}>
                <div className="flex items-center mb-2 mt-1 pl-2">
                    <h1 className="text-lg font-semibold">{ctx.users.find((x:any)=> x.id == previewID) ? `${ctx.users.find((x:any)=> x.id == previewID).name}'s Editor` : "Unknown's Editor"}</h1>
                    <Button className="ml-auto p-0 w-[30px] h-[30px]" onClick={()=> {
                        setShowPreview(false)
                        setPreviewID(null)
                        setPreviewFiles({})
                    }} variant={'outline'}><Icon className="text-base" icon="close"/></Button>
                </div>
                <div className="h-full w-full">
                    {/* @ts-ignore */}
                    <Editor files={ctx.editors[previewID]} darkMode setFiles={setPreviewFiles} onFilesChange={()=>{}} template={presets[ctx.taskData.preset].template} readOnly />
                </div>
            </motion.div>
            </motion.div>}
        </AnimatePresence>
        <div className="w-full rounded-lg border bg-popover px-6 py-3 mt-2 mb-[-4] flex flex-col">
            <p className="font-medium text-sm opacity-50">Editors</p>
        </div>
        <div className="w-full rounded-md grid grid-cols-2 gap-2">
            {ctx.editors && Object.values(ctx.editors || {}).map((files: any, index: number)=> {
                return <div key={index} className="h-[175px] rounded-md border overflow-hidden relative">
                    <div onClick={(e)=>{
                        e.stopPropagation()
                        setPreviewFiles(files)
                        setPreviewID(Object.keys(ctx.editors)[index])
                        setShowPreview(true)
                    }} className="absolute z-[20] top-0 left-0 w-full h-full cursor-pointer flex px-4 py-2 flex-col" style={{backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.8), 20%, rgba(0,0,0,0))'}}>
                        <div className="flex-1"/>
                        <p className="text-white font-medium">{ctx.users.find((x:any)=> x.id == Object.keys(ctx.editors)[index]) ? ctx.users.find((x:any)=> x.id == Object.keys(ctx.editors)[index]).name : "Unknown"}</p>
                    </div>
                    {!(previewID == Object.keys(ctx.editors)[index]) && <motion.div layoutId={`preview-${Object.keys(ctx.editors)[index]}`} className="h-full">
                        {/* @ts-ignore */}
                        <SandpackProvider style={{height: '100%', width: '100%'}} files={files} template={presets[ctx.taskData.preset].template}>
                            <SandpackPreview style={{height: '100%', width: '100%'}} showOpenInCodeSandbox={false} showRefreshButton={false} />
                        </SandpackProvider>
                    </motion.div>
                    }
                </div>
            })}
        </div>
    </div>
}