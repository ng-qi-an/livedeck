'use client';

import { useEffect, useState } from "react";
import TaskHeader from "./TaskHeader";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export default function MCQ({selectedTask, setSelectedTask, tasks, setTasks}:{selectedTask:number, setSelectedTask: any, tasks: any[], setTasks: any}){
    const [question, setQuestion] = useState<string | null>(null)
    const [options, setOptions] = useState<any[] | null>(null)
    const [answers, setAnswers] = useState<number[] | null>(null)

    useEffect(()=>{
        setQuestion(tasks[selectedTask].question || '')
        if (!tasks[selectedTask].options || tasks[selectedTask].options.length == 0){
            setOptions([{
                id: Math.random().toString(36).substr(2, 9),
                content: '',
            }, {
                id: Math.random().toString(36).substr(2, 9),
                content: '',
            }])
        } else {
            setOptions(tasks[selectedTask].options)
        }
        setAnswers(tasks[selectedTask].answers || [])
    }, [])

    useEffect(()=>{
        if (question == null || options == null || answers == null) return
        const copytasks = [...tasks]
        copytasks[selectedTask].question = question
        copytasks[selectedTask].options = options
        copytasks[selectedTask].answers = answers
        setTasks(copytasks)
    }, [question, options, answers])

    return <div className="w-full flex flex-col h-full items-center">
        <div className="w-full flex items-center pb-2 border-b border-neutral-200">
            <TaskHeader setSelectedTask={setSelectedTask} selectedTask={selectedTask} tasks={tasks} setTasks={setTasks}/>
        </div>
        <div className="w-full max-w-[1000px] mt-4">
            <div className="w-full flex flex-col">
                {question != null && <Input placeholder="Enter a question" className="placeholder:text-xl sm:text-xl md:text-xl lg:text-xl text-xl font-semibold h-[60px] text-center" value={question} onChange={(e)=> setQuestion(e.target.value)}/>}
            </div>
            <div className="w-full grid grid-cols-2 gap-2 mt-4">
                {options != null && answers != null && options.map((option, index)=> {
                    return <div key={index} className="flex items-center gap-2 border rounded-md h-[50px] overflow-hidden pl-5 pr-3">
                        <input placeholder={`Option ${index + 1}`} className="w-full h-full w-full font-medium border-none outline-none" defaultValue={option.content} onChange={(e)=>{
                            if (index > 0 && options.length == index + 1){
                                console.log("Creating")
                                setOptions([...options, {id: Math.random().toString(36).substr(2, 9), content: ""}])
                            } else if (index > 0 && e.target.value == "" && options.length == index + 2){
                                const x = [...options]
                                x.splice(index, 1)
                                setOptions(x)
                            } else {
                                const x = [...options]
                                x[index].content = e.target.value
                                setOptions(x)
                            }
                        }}/>
                        <Checkbox checked={answers.includes(index)} className="h-[25px] w-[25px]" onCheckedChange={(checked)=>{
                            if (checked){
                                setAnswers([...answers, index])
                            } else {
                                setAnswers(answers.filter((x)=> x !== index))
                            }
                        }}/>
                    </div>
                })}
            </div>
        </div>
    </div>
}