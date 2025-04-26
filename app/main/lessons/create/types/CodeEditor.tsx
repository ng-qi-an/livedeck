'use client';

import { useEffect, useState } from "react";
import Tiptap from "@/components/Tiptap";
import { Editor as EditorProps } from "@tiptap/react";
import Editor from "@/components/Editor";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import TaskHeader from "./TaskHeader";
import { presets } from "@/lib/presets";
import { Select } from "@radix-ui/react-select";
import { SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
  
export default function CodeEditor({selectedTask, setSelectedTask, tasks, setTasks}:{selectedTask:number, setSelectedTask: any, tasks: any[], setTasks: any}){
    const [selectedTaskFiles, setSelectedTaskFiles] = useState<any | null>({});
    const [preset, setPreset] = useState<keyof typeof presets | null>(null)

    useEffect(()=>{
        if (!tasks[selectedTask].files){
            console.log("Preset files", presets[tasks[selectedTask].preset as keyof typeof presets || "static"].files)
            setSelectedTaskFiles(presets[tasks[selectedTask].preset as keyof typeof presets || "static"].files)
        } else {
            setSelectedTaskFiles(tasks[selectedTask].files)
        }
        setPreset(tasks[selectedTask].preset || 'static')
    }, [])
    useEffect(()=>{
        if (preset){
            const copytasks = [...tasks]
            copytasks[selectedTask].preset = preset
            setTasks(copytasks)
        }
    }, [preset])
    return <>
        <div className="w-full flex flex-col h-full max-h-full">
            <div className="w-full flex items-center pb-2 border-b border-neutral-200 mb-2">
                <TaskHeader setSelectedTask={setSelectedTask} selectedTask={selectedTask} tasks={tasks} setTasks={setTasks}/>
                <Select value={preset || undefined} onValueChange={(value)=> {
                    setPreset(value as keyof typeof presets)
                    setSelectedTaskFiles(null)
                    setTimeout(()=>{
                        setSelectedTaskFiles(presets[value as keyof typeof presets].files)
                    }, 0)
                }}>
                    <SelectTrigger className="w-[225px] h-[33px] ml-2">
                        <SelectValue placeholder="Select a preset" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Base</SelectLabel>
                            <SelectItem value="static">Static</SelectItem>
                            <SelectItem value="vanilla">Vanilla JS</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
            <div className="h-[91%] w-full">
                {selectedTaskFiles != null && preset != null && <Editor setFiles={(files)=>{
                    const copytasks = [...tasks]
                    copytasks[selectedTask].files = files
                    setTasks(copytasks)
                    setSelectedTaskFiles(copytasks[selectedTask].files)

                }} instructionsEditable files={selectedTaskFiles}
                    preset={preset}
                    //@ts-ignore
                    template={presets[preset].template}
                    onFilesChange={(files: any)=>{
                        //console.log("FilesChange", {files})
                        const copytasks = [...tasks]
                        copytasks[selectedTask].files = files
                        setTasks(copytasks)
                    }}
                />}
            </div>
        </div>
    </>
}