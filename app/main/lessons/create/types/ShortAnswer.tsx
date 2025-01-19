'use client';

import { Input } from "@/components/ui/input";
import TaskHeader from "./TaskHeader";
import { useEffect, useState } from "react";

export default function ShortAnswer({selectedTask, setSelectedTask, tasks, setTasks}:{selectedTask:number, setSelectedTask: any, tasks: any[], setTasks: any}){
    const [question, setQuestion] = useState<string | null>(null)

    useEffect(()=>{
        setQuestion(tasks[selectedTask].question || '')
    }, [])

    useEffect(()=>{
        if (question == null) return
        const copytasks = [...tasks]
        copytasks[selectedTask].question = question
        setTasks(copytasks)
    }, [question])

    return <div className="w-full flex flex-col h-full items-center">
        <div className="w-full flex items-center pb-2 border-b border-neutral-200">
            <TaskHeader setSelectedTask={setSelectedTask} selectedTask={selectedTask} tasks={tasks} setTasks={setTasks}/>
        </div>
        <div className="w-full max-w-[1000px] mt-4">
            <div className="w-full flex flex-col">
                {question != null && <Input placeholder="Enter a question" className="placeholder:text-xl sm:text-xl md:text-xl lg:text-xl text-xl font-semibold h-[60px] text-center" value={question} onChange={(e)=> setQuestion(e.target.value)}/>}
            </div>
            <p className="text-center opacity-50 mt-1">This is a short answer</p>
        </div>
    </div>
}