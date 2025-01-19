'use client';

import { useEffect, useState } from "react";
import Tiptap from "@/components/Tiptap";
import { Editor as EditorProps } from "@tiptap/react";
import Editor from "@/components/Editor";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import TaskHeader from "./TaskHeader";
  
export default function CodeEditor({selectedTask, setSelectedTask, tasks, setTasks}:{selectedTask:number, setSelectedTask: any, tasks: any[], setTasks: any}){
    const [selectedTaskInstructions, setSelectedTaskInstructions] = useState<string | null>(null)
    const [selectedTaskFiles, setSelectedTaskFiles] = useState<any | null>(null)
    const [showInstructionPanel, setShowInstructionPanel] = useState<boolean>(true)

    useEffect(()=>{
        setSelectedTaskInstructions(tasks[selectedTask].instructions || '')
        setSelectedTaskFiles(tasks[selectedTask].files || {})
    }, [])
    return <>
        <div className="w-full flex flex-col h-full">
            <div className="w-full flex items-center pb-2 border-b border-neutral-200">
                <TaskHeader setSelectedTask={setSelectedTask} selectedTask={selectedTask} tasks={tasks} setTasks={setTasks}/>
                <Button size={'icon'} variant={showInstructionPanel ? 'secondary' : 'outline'} className="h-[32px] min-w-[32px] max-w-[32px] ml-2" onClick={()=> setShowInstructionPanel(!showInstructionPanel)}><Icon icon="import_contacts" className="text-base"/></Button>
            </div>
            {selectedTaskFiles != null && <Editor files={selectedTaskFiles} options={{
                    classes: {
                        "sp-layout": "mt-4",
                        "sp-wrapper": "",
                    },
                }} 
                template="static"
                onFilesChange={(files: any)=>{
                    console.log("FilesChange", {files})
                    const copytasks = [...tasks]
                    copytasks[selectedTask].files = files
                    setTasks(copytasks)
                }}
            />}
        </div>
        {showInstructionPanel && selectedTaskInstructions != null && <div className="min-w-[400px] max-w-[400px] pl-4 ml-4 border-l border-neutral-200">
            <div className="h-[41px] flex items-center border-b pb-2 border-neutral-200">
                <h2 className="text-lg font-semibold">Instructions</h2>
                <div className="flex-1"/>
                <Button size={'icon'} variant={'outline'} className="h-[30px] w-[30px]" onClick={()=> setShowInstructionPanel(false)}><Icon icon="close" className="text-base"/></Button>
            </div>
            <Tiptap className="h-[85vh] mt-4" content={selectedTaskInstructions} onChange={({editor}:{editor:EditorProps})=>{
                setSelectedTaskInstructions(editor.getHTML())
                const copytasks = [...tasks]
                copytasks[selectedTask].instructions = editor.getHTML()
                setTasks(copytasks)
            }}/>
        </div>}
    </>
}