import { ClassContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import { useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SandpackPreview, SandpackProvider } from "@codesandbox/sandpack-react";
import { presets } from "@/lib/presets";
import Editor from "@/components/Editor";

export default function ArcusEditorView(){
    const ctx = useContext<any>(ClassContext)
    const [previewID, setPreviewID] = useState<string | null>(null)
    const [previewFiles, setPreviewFiles] = useState<any>({})
    const [showPreview, setShowPreview] = useState<boolean>(false)
    
    return <>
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
        {ctx.responses[ctx.activeTask] && Object.keys(ctx.responses[ctx.activeTask] || {}).length > 0 && <>
            <p className="font-medium opacity-70 text-sm">Submitted</p>
            <div className={`w-full rounded-md grid grid-cols-1 ${ctx.showTaskList ? "sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl-grid-cols-4" : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl-grid-cols-4"} gap-2`}>
                {Object.values(ctx.responses[ctx.activeTask]).map((files: any, index: number)=> {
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
        </>}
        <p className="font-medium opacity-70 text-sm">In progress</p>
        <div className={`w-full rounded-md grid grid-cols-1 ${ctx.showTaskList ? "sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl-grid-cols-4" : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl-grid-cols-4"} gap-2`}>
        {ctx.editors && Object.values(ctx.editors || {}).map((files: any, index: number)=> {
                return (ctx.responses[ctx.activeTask] ? !ctx.responses[ctx.activeTask][Object.keys(ctx.editors)[index]] : true) && <div key={index} className="h-[175px] rounded-md border overflow-hidden relative">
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
    </>
}