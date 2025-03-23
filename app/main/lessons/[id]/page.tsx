"use client";

import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import CodeEditor from "../create/types/CodeEditor";
import MCQ from "../create/types/MCQ";
import ShortAnswer from "../create/types/ShortAnswer";
import LongAnswer from "../create/types/LongAnswer";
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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Icon from "@/components/ui/Icon";
import { Textarea } from "@/components/ui/textarea";
import localforage from "localforage"
import { stripImages } from "@/lib/utils";
import { toast } from "sonner";

export default function Page(){
    const { id } = useParams()
    const [lesson, setLesson] = useState<any>(null)
    const [tasks, setTasks] = useState<any[] | null>(null)
    const [selectedTask, setSelectedTask] = useState<number>(-1)
    const [editMode, setEditMode] = useState<boolean>(false)
    const [addTaskOpen, setAddTaskOpen] = useState(false)
    const [addTaskType, setAddTaskType] = useState<string>('editor')
    const [errorTasks, setErrorTasks] = useState<any[]>([])
    const router = useRouter()

    const taskTypes = {
        'editor': 'Code Editor',
        'mcq': 'Multiple Choice',
        'short-answer': 'Short Answer',
        'long-answer': 'Long Answer',
    }
    useEffect(()=>{
        if (id){
            (async()=>{
                try {
                    const r = await fetch(`${process.env.NEXT_PUBLIC_API}/lessons/get/${id}`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                    const data = await r.json()
                    if (data.status == 'OK'){
                        setLesson(data.data)
                        setTasks(data.data.tasks)
                    } else {
                        console.error(data)
                    }
                } catch (e){
                    console.error(`GetLesson: [${e}]`)
                    toast.error(`GetLesson: [${e}]`)
                }
            })();
        }
    }, [id])
    
    return <div className="p-4 w-full h-full flex items-center">
        {lesson && <>
            <div className="h-full min-w-[300px] max-w-[300px] border-r border-neutral-200 pl-2 pr-4 pt-8 pb-4 flex flex-col">
                <div className="flex items-center mb-3">
                    <Button className="px-0 min-w-[30px] h-[30px] mr-1" variant={"ghost"} onClick={()=> router.push('/main')}>
                        <Icon icon="arrow_back_ios_new" className="text-base"/>
                    </Button>
                    <h1 className="text-2xl font-semibold">Lesson Details</h1>
                </div>
                <img src="/noactive.png" className="w-full h-[150px] object-cover border rounded-lg border-neutral-300"/>
                <form onSubmit={async(e)=>{
                    e.preventDefault()
                    if (!editMode) {
                        return setEditMode(true)
                    }
                    if (!tasks) return

                    setSelectedTask(-1)
                    // Error validation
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
                        if (Object.keys(errorPayload).length > 0){
                            copyErrorTasks = [...copyErrorTasks, errorPayload]
                        }
                    })
                    console.log(copyErrorTasks)
                    setErrorTasks(copyErrorTasks)

                    if (copyErrorTasks.length > 0) return
                    
                    const formData = new FormData(e.target as HTMLFormElement)
                    const copyTasks = [...tasks]
                    for (const task of copyTasks){
                        if (task.type == 'editor'){
                            task.files = stripImages(task.files)
                        }
                    }
                    const payload = {
                        "id": lesson.id,
                        "name": formData.get('name'),
                        "description": formData.get('description'),
                        "tasks": copyTasks
                    }
                    console.log(payload)
                    try {
                        const r = await fetch(`${process.env.NEXT_PUBLIC_API}/lessons/edit`, {
                            headers: {"Authorization": `Bearer ${localStorage.getItem('token')}`, 'Content-Type':'application/json'},
                            method: "post",
                            body: JSON.stringify(payload)
                        })
                        const data = await r.json()
                        if (data.status == 'OK'){
                            setEditMode(false)
                            setLesson({...lesson, name: payload.name, description: payload.description, tasks: payload.tasks})
                        }
                    } catch (e){
                        console.error(`EditLesson: [${e}]`)
                        toast.error(`EditLesson: [${e}]`)
                    }
                }} className="flex flex-col mt-6 h-full">
                    {editMode ? <>
                            <Label className="mb-2">Lesson Name</Label>
                            <Input placeholder="Lorem Ipsum" name="name" required defaultValue={lesson.name}/>
                            <Label className="mb-2 mt-3">Lesson Description</Label>
                            <Textarea placeholder="A very cool lesson..." name="description" required defaultValue={lesson.description}/>
                        </>
                        : <>
                            <h3 className="text-2xl font-semibold">{lesson.name}</h3>
                            <p className="mt-1 opacity-70">{lesson.description}</p>
                        </>}
                    <div className="flex-1"/>
                    <Button type={"submit"} variant={"outline"} className="mb-2">{editMode ? "Save" : "Edit"}</Button>
                    <Button type="button" disabled={selectedTask != -1 || editMode} onClick={async()=> {
                        const payload = {
                            "id": Math.random().toString(36).substr(2, 9),
                            "lesson": lesson.id,
                            "users": [],
                            "responses": {}
                        }
                        const classes:any[] = await localforage.getItem("classes") || []
                        classes.push(payload)
                        await localforage.setItem("classes", classes)
                        window.open(`/host/${payload.id}/start`)
                    }}>Host Live</Button>
                </form>
            </div>
        </>}
        {tasks && ((selectedTask == -1 || !tasks[selectedTask]) ? 
            <div className="flex flex-col ml-4 h-full w-full pt-8">
                <h3 className="text-xl font-semibold mb-4">Tasks</h3>
                {tasks.map((task:any, i:number)=>{
                    return <div key={i} className={`w-full border ${errorTasks.find((x)=> x.id == task.id) ? "border-destructive" : ""} rounded-md py-3 px-5 pr-4 flex items-center mb-2`}>
                        <div className="flex flex-col">
                            <h2 className="text-xl font-semibold">{i + 1} - {task.name}</h2>
                            {errorTasks.find((x)=> x.id == task.id) ?
                                <p className="text-destructive text-base">{errorTasks.find((x)=> x.id == task.id).error}</p>
                            : <div className="flex items-center gap-1">
                                <p className="text-base mt-0 opacity-70">{task.type == "editor" ? "Code Editor" : task.type == "short-answer" ? "Short Answer" : task.type == "mcq" ? "Multiple Choice" : "Long Answer"}</p>
                                <p className="opacity-50">- {task.timeLimit > 59 ? `${Math.round(task.timeLimit / 60)} mins` : `${task.timeLimit} s`} </p>
                            </div>}
                        </div>
                        <div className="flex-1"/>
                        <Button variant={'outline'} size={'lg'} onClick={()=> setSelectedTask(i)} disabled={!editMode}>Edit</Button>
                    </div>
                })}
                <Dialog open={addTaskOpen} onOpenChange={setAddTaskOpen}>
                    <DialogTrigger asChild>
                        <Button disabled={!editMode} className="fixed bottom-6 right-8 rounded-lg text-base px-5 z-20" size={"lg"}>
                            <Icon icon="add_task" thin/>
                            Add Task
                        </Button>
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
            </div>
            : <div className="w-full h-full pt-7 px-4 flex overflow-auto">
                {tasks[selectedTask].type === 'editor' ? 
                    <CodeEditor tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
                : tasks[selectedTask].type === 'mcq' ?
                    <MCQ tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
                : tasks[selectedTask].type === 'short-answer' ?
                    <ShortAnswer tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
                : tasks[selectedTask].type === 'long-answer' &&
                    <LongAnswer tasks={tasks} setTasks={setTasks} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
                }
            </div>
        )}
    </div>
}