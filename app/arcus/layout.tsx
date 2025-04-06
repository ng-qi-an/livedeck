"use client"


import { useContext, useEffect, useState } from "react"
import { io, Socket } from "socket.io-client"
import Spinner from "@/components/ui/spinner"
import { ClassContext, MainContext } from "@/components/providers"
import { usePathname, useRouter } from "next/navigation"
import TaskList from "./components/TaskList"
import CommandBox from "./components/CommandBox"
import RestartTaskAlert from "./components/RestartTaskAlert"
import UsersList from "./components/UsersList"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import Icon from "@/components/ui/Icon"
import { motion } from "motion/react"

export default function Arcus({children}:any) {
    const [socket, setSocket] = useState<Socket | null>(null)
    const ctx = useContext(MainContext)
    const pathname = usePathname()
    const router = useRouter()
    

    // Visual states
    const [loadingStage, setLoadingStage] = useState(0)
    const [showTaskList, setShowTaskList] = useState(true)
    const [commandOpen, setCommandOpen] = useState(false)
    const [showUsersList, setShowUsersList] = useState(false)
    const [taskToRestart, setTaskToRestart] = useState<string | null>(null)


    // Data states
    const [lesson, setLesson] = useState<any>(null)
    const [tasks, setTasks] = useState<any>([])
    const [stage, setStage] = useState(0)
    const [time, setTime] = useState(-1)
    const [users, setUsers] = useState<any>([])
    const [classID, setClassID] = useState("")
    const [activeTask, setActiveTask] = useState("")
    const [activeUsers, setActiveUsers] = useState<any>({})
    const [activeArcus, setActiveArcus] = useState<any>({})
    const [responses, setResponses] = useState<any>({})
    const [taskData, setTaskData] = useState<any>(null)
    const [editors, setEditors] = useState<Record<string, any>>({})

    // Initial events
    useEffect(()=>{
        const _socket = io(process.env.NEXT_PUBLIC_SOCKET,  {path: process.env.NEXT_PUBLIC_SOCKET_PATH, transports: ['websocket']})
        _socket.on("connect", async() => {
            console.log("[SOCKET] Connected")
            setSocket(_socket)
            _socket.emit("getActiveClass", {token: localStorage.getItem("token")})
            
        })
        _socket.on("classStart", (data: any)=>{
            _socket.emit("getActiveClass", {token: localStorage.getItem("token")})
        })
        _socket.on("getActiveClass", (data: any)=>{
            if (data.status == 'OK'){
                setActiveTask(data.data.activeTask)
                setStage(data.data.stage)
                setLesson({
                    name: data.data.name,
                    description: data.data.description
                })
                setTasks(data.data.tasks)
                setTaskData(data.data.tasks.find((x:any)=> x.id == data.data.activeTask))
                setClassID(data.data.id)
                setResponses(data.data.responses)
                setActiveUsers(data.data.activeUsers)
                setActiveArcus(data.data.activeArcus)
                setUsers(data.data.users)
                // setEditors(data.data.editors[data.data.id][data.data.activeTask])
                _socket.emit("retrieveClientEditors", {token: localStorage.getItem("token"), taskID: data.data.activeTask})
                console.log("[SOCKET] Active class found", data.data)
                ctx.setTheme("dark")
                setLoadingStage(2)
            } else {
                console.log("[SOCKET] No active class found")
                setLoadingStage(1)
            }
        })
        _socket.on("classEnd", (data:any)=>{
            _socket.disconnect()
            setLoadingStage(3)
            console.log("Class ended")
        })
        return ()=>{
            if (socket){
                socket.off("connect")
                socket.off("getActiveClass")
                socket.off("classStart")
                socket.off("classEnd")
            }
        }
    }, [])

    // Class update events
    useEffect(()=>{
        if (socket && classID){
            socket.on("classUpdated", (data:any)=>{
                if (data.classID == classID){
                    setTaskData(tasks.find((x:any)=> x.id == data.activeTask))
                    setActiveTask(data.activeTask)
                    setStage(data.stage)
                    console.log("classUpdate", data)
                } else {
                    console.log(`[Class Updated]: Arcus connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                }
            })
            socket.on("arcusClassUpdated", (data:any)=>{
                if (data.classID == classID){
                    setResponses(data.responses)
                    setActiveUsers(data.activeUsers)
                    setActiveArcus(data.activeArcus)
                    setUsers(data.users)
                    console.log("arcusClassUpdate", data)
                } else {
                    toast.info(`[Arcus Class Updated]: Arcus isn't connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                    console.log(`[Arcus Class Updated]: Arcus isn't connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                }
            })
            socket.on("arcusTimeUpdated", (data:any)=>{
                if (data.classID == classID){
                    setTime(data.time)
                    console.log("arcusTimeUpdated", data)
                } else {
                    toast.info(`[Arcus Time Updated]: Arcus isn't connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                    console.log(`[Arcus Time Updated]: Arcus isn't connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                }
            })
            socket.on("arcusEditorUpdated", (data:any)=>{
                console.log('editor updated')
                if (data.classID == classID && data.activeTask == activeTask){
                    const copyEditors = {...editors}
                    copyEditors[data.requesterID] = data.files
                    setEditors(copyEditors)
                } else {
                    toast.info(`[Arcus Editor Updated]: Arcus isn't connected to the same class or active task mismatch [ClassID, ActiveTask]. Arcus: ${classID}, ${activeTask}; Host: ${data.classID}, ${data.activeTask}`)
                    console.log(`[Arcus Editor Updated]: Arcus isn't connected to the same class or active task mismatch [ClassID, ActiveTask]. Arcus: ${classID}, ${activeTask}; Host: ${data.classID}, ${data.activeTask}`)
                }
            })
        }
        return ()=>{
            if (socket && classID){
                socket.off("classUpdated")
                socket.off("arcusClassUpdated")
                socket.off("arcusTimeUpdated")
                socket.off("arcusEditorUpdated")
            }
        }
    }, [classID, socket, tasks, activeTask, editors])


  return (
    <div className="flex flex flex-col items-center h-screen w-screen h-screen bg-background transition-all" onClick={()=>{setCommandOpen(false)}}>        
    <ClassContext.Provider value={{socket, activeTask, classID, lesson, tasks, activeUsers, activeArcus, taskData, stage, setStage, time, setTime, responses, users, setActiveTask, commandOpen, setCommandOpen, showTaskList, setShowTaskList, showUsersList, setShowUsersList, taskToRestart, setTaskToRestart, editors, setEditors}}>
        {loadingStage <= 1 ? <Spinner className="mt-2"/>
        : loadingStage == 3 ?
            <div className="flex flex-col h-screen w-screen items-center justify-center">
                <h2 className="text-2xl font-bold">Class Ended</h2>
                <p className="text-center max-w-[500px] mt-2">The current class has ended. If this was a mistake, try <a onClick={()=> window.location.reload()} className="cursor-pointer underline text-primary">refreshing the page</a>.</p>
            </div>
        : <>
            <div className="w-full border-b h-[70px] flex items-center px-2 relative">
                <Button variant={'ghost'} size={'icon'} className="rounded-full" onClick={()=> setShowTaskList(!showTaskList)}>
                    <Icon icon="menu" className="text-lg"/>
                </Button>
                <p className="font-bold absolute left-14 text-lg">Arcus</p>
                <div className="flex-1"/>
                <p className="">{activeTask == "start" ? "Start" : activeTask == "end" ? "End" : taskData.name}</p>
                <div className="flex-1"/>
                <Button variant={'ghost'} size={'icon'} className="rounded-full" onClick={()=> setShowUsersList(!showUsersList)}>
                    <Icon icon="people" className="text-lg" thin/>
                </Button>
            </div>
            <motion.div className="flex w-full h-full">
                <RestartTaskAlert key={"restartTaskAlert"} taskToRestart={taskToRestart} changeTask={(changeTask:boolean, restart:boolean, resume?:boolean)=>{
                    if (changeTask){
                        socket!.emit("hostChangeTask", {token: localStorage.getItem("token"), taskID: taskToRestart, restart, resume})
                    }
                    setTaskToRestart(null)
                }}/>
                <TaskList/>
                <div className="flex flex-col w-full overflow-auto items-center pt-4" style={{height: 'calc(100vh - 135px)'}}>
                    {children}
                    <CommandBox/>
                </div>
                <UsersList/>
            </motion.div>
        </>
        }
        </ClassContext.Provider>
    </div>
  )
}
