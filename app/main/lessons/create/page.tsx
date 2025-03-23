'use client';

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

  
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import CodeEditor from "./types/CodeEditor";
import MCQ from "./types/MCQ";
import ShortAnswer from "./types/ShortAnswer";
import LongAnswer from "./types/LongAnswer";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { stripImages } from "@/lib/utils";

export default function Page(){
    const router = useRouter()
    const [name, setName] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [tasks, setTasks] = useState<any[]>([])
    const [errorTasks, setErrorTasks] = useState<any[]>([])
    const [selectedTask, setSelectedTask] = useState<number>(-1)
    const [selectedTaskLoaded, setSelectedTaskLoaded] = useState<boolean>(false)
    const [selectedTaskType, setSelectedTaskType] = useState<string>('')
    const [addTaskOpen, setAddTaskOpen] = useState(false)
    const [addTaskType, setAddTaskType] = useState<string>('editor')
    
    useEffect(()=>{
        setSelectedTaskLoaded(false)
        setTimeout(()=>{
            if (tasks[selectedTask]){
                setSelectedTaskLoaded(true)
                setSelectedTaskType(tasks[selectedTask].type)
            }
        }, 100)
    }, [selectedTask])

    const taskTypes = {"mcq": "Multiple Choice", "short-answer": "Short Answer", "long-answer": "Long Answer", "editor": "Code Editor"}
    return <div className="p-4 w-full h-screen flex items-center">
        <div className="h-full min-w-[300px] max-w-[300px] border-r border-neutral-200 pl-2 pr-4 py-8 flex flex-col">
            <div className="flex items-center mb-3">
                <Button className="px-0 min-w-[30px] h-[30px] mr-1" variant={"ghost"} onClick={()=> router.push('/main')}>
                    <Icon icon="arrow_back_ios_new" className="text-base"/>
                </Button>
                <h1 className="text-2xl font-semibold">Create Lesson</h1>
            </div>            
            <img src="/noactive.png" className="w-full h-[150px] object-cover border rounded-lg border-neutral-300"/>
            <div className="flex flex-col mt-6">
                <Label className="mb-2">Lesson Name</Label>
                <Input value={name} onChange={(e)=> setName(e.target.value)} placeholder="Lorem Ipsum" name="name" required/>
                <Label className="mb-2 mt-3">Lesson Description</Label>
                <Textarea value={description} onChange={(e)=> setDescription(e.target.value)} placeholder="A very cool lesson..." name="description" required/>
                <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger>Tasks</AccordionTrigger>
                        <AccordionContent className="flex flex-col gap-2 px-1 overflow-y-auto overflow-x-hidden h-full max-h-[40vh]">
                            {tasks.map((task:any, indx:number)=>{
                                return <TooltipProvider key={indx}>
                                        <Tooltip delayDuration={0} open={errorTasks.find((x)=> x.id == task.id) ? true : false}>
                                            <TooltipTrigger asChild>
                                                <div className={`cursor-pointer w-full justify-start flex px-4 py-2 gap-1 items-center rounded-md ${selectedTask == indx ? "bg-primary text-white" : "bg-secondary text-black"} ${errorTasks.find((x)=> x.id == task.id) ? "border-2 border-destructive" : ""}`} onClick={()=> setSelectedTask(indx)}>
                                                    <Icon icon={task.type == "editor" ? "code" : task.type == "mcq" ? "list" : task.type == "short-answer" ? "short_text" : task.type == "long-answer" ? "notes" : "question_mark"} className="text-lg"/>
                                                    <p className="w-[9.1px]">{indx + 1}</p>
                                                    <p>|</p>
                                                    <p className="text-ellipsis overflow-hidden">{task.name}</p>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent side="right">
                                                <p>{errorTasks.find((x)=> x.id == task.id) && errorTasks.find((x)=> x.id == task.id).error}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                            })}
                            <Dialog open={addTaskOpen} onOpenChange={setAddTaskOpen}>
                                <DialogTrigger asChild>
                                    <Button variant={'outline'} className="w-full">Add Task</Button>
                                </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                        <DialogTitle>Create Task</DialogTitle>
                                        </DialogHeader>
                                        <form className="flex flex-col" onSubmit={(e)=> {
                                            e.preventDefault()
                                            const formdata = new FormData(e.target as HTMLFormElement)
                                            setTasks([...tasks, {id: Math.random().toString(36).substr(2, 9), name: formdata.get('task-name'), type: addTaskType}])
                                            setSelectedTask(tasks.length)
                                            setAddTaskType("editor")
                                            setAddTaskOpen(false)
                                        }}>
                                            <Label className="mb-2">Task Name</Label>
                                            <Input placeholder="A general idea" name="task-name" className="w-full" required/>
                                            <Label className="mb-3 mt-4 flex items-center">
                                                Task Type
                                                <TooltipProvider delayDuration={100}>
                                                    <Tooltip>
                                                        <TooltipTrigger><Icon icon="help" className="text-base ml-1 opacity-50"/></TooltipTrigger>
                                                        <TooltipContent>
                                                        <p>Type can't be changed after creation</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            </Label>
                                            <div className="flex flex-wrap gap-2">
                                                {Object.keys(taskTypes).map((type) => {
                                                    return <Button key={type} type="button" className="w-max" variant={addTaskType === type ? 'default' : 'outline'} size={'sm'} onClick={() => setAddTaskType(type)}>{taskTypes[type as keyof typeof taskTypes]}</Button>
                                                })}
                                            </div>
                                            <DialogFooter className="mt-3">
                                                <Button type="submit">Add Task</Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                            </Dialog>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
                <Button type="submit" className="mt-3" onClick={()=>{
                    if (name == ''){
                        toast.error("Lesson name is required")
                        return
                    } else if (description == ''){
                        toast.error("Lesson description is required")
                        return
                    } else if (tasks.length == 0){
                        toast.error("At least one task is required")
                        return
                    }

                    setErrorTasks([])
                    var copyErrorTasks:any[] = []
                    tasks.map((task:any)=>{
                        var errorPayload = {}
                        if (task.name == ''){
                            errorPayload = {
                                "id": task.id,
                                "error": "Task name is required"
                            }
                        } else if (task.type == 'mcq' || task.type == 'short-answer' || task.type == 'long-answer'){
                            if (!task.question || task.question == ''){
                                errorPayload = {
                                    "id": task.id,
                                    "error": "Question is required"
                                }
                            } else if (task.type == 'mcq'){
                                if (!task.options || task.options.length < 2){
                                    errorPayload = {
                                        "id": task.id,
                                        "error": "At least two options are required"
                                    }
                                } else if (!task.answers || task.answers.length < 1){
                                    errorPayload = {
                                        "id": task.id,
                                        "error": "At least one answer is required"
                                    }
                                } else {
                                    task.options.map((option:any, index:number)=>{
                                        if (option.content == '' && (index != task.options.length - 1 || task.options.length == 2)){
                                            errorPayload = {
                                                "id": task.id,
                                                "error": "All options must be filled"
                                            }
                                        }
                                    })
                                }
                            }
                        }
                        //@ts-ignore
                        if (errorPayload.id) {
                            copyErrorTasks = [...copyErrorTasks, errorPayload]
                        }
                    })
                    console.log(copyErrorTasks)
                    setErrorTasks(copyErrorTasks)
                    if (copyErrorTasks.length > 0){
                        return
                    }

                    (async()=>{
                        const copyTasks = [...tasks]
                        for (const task of copyTasks){
                            if (task.type == 'editor'){
                                task.files = stripImages(task.files)
                            }
                        }
                        const payload = {
                            "name": name,
                            "description": description,
                            "tasks": copyTasks
                        }
                        try {
                            const r = await fetch(`${process.env.NEXT_PUBLIC_API}/lessons/create`, {
                                headers: {"Authorization": `Bearer ${localStorage.getItem('token')}`, 'Content-Type':'application/json'},
                                method: "post",
                                body: JSON.stringify(payload)
                            })
                            const data = await r.json()
                            if (data.status == "OK"){
                                router.push('/main')
                            }
                        } catch (e){
                            console.error(`CreateLesson: [${e}]`)
                            toast.error(`CreateLesson: [${e}]`)
                        }
                    })();
                }}>
                    Create
                </Button>
            </div>
        </div>
        {tasks[selectedTask] && selectedTaskLoaded && <div className="w-full h-full pt-8 px-4 flex overflow-auto">
            {selectedTaskType === 'editor' ? 
                <CodeEditor tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
            : selectedTaskType === 'mcq' ?
                <MCQ tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
            : selectedTaskType === 'short-answer' ?
                <ShortAnswer tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
            : selectedTaskType === 'long-answer' &&
                <LongAnswer tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
            }
        </div>}
    </div>
}