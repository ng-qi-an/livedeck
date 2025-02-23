"use client"


import { useContext, useEffect, useRef, useState } from "react"
import { io, Socket } from "socket.io-client"
import Spinner from "@/components/ui/spinner"
import { ClassContext, MainContext } from "@/components/providers"
import { usePathname, useRouter } from "next/navigation"
import TaskList from "./components/TaskList"
import CommandBox from "./components/CommandBox"
import RestartTaskAlert from "./components/RestartTaskAlert"
import UsersList from "./components/UsersList"

export default function Arcus({children}:any) {
    const [socket, setSocket] = useState<Socket | null>(null)
    const ctx = useContext(MainContext)
    const pathname = usePathname()
    const router = useRouter()
    

    // Visual states
    const [loadingStage, setLoadingStage] = useState(0)
    const [showTaskList, setShowTaskList] = useState(false)
    const [commandOpen, setCommandOpen] = useState(true)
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
                    console.log(`[INFO] Arcus connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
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
                    console.log(`[INFO] Arcus isn't connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                }
            })
            socket.on("arcusTimeUpdated", (data:any)=>{
                if (data.classID == classID){
                    setTime(data.time)
                    console.log("arcusTimeUpdated", data)
                } else {
                    console.log(`[INFO] Arcus isn't connected to the same class. Arcus: ${classID}; Host: ${data.classID}`)
                }
            })
        }
        return ()=>{
            if (socket && classID){
                socket.off("classUpdated")
                socket.off("arcusClassUpdated")
                socket.off("arcusTimeUpdated")
            }
        }
    }, [classID, socket, tasks])


  return (
    <div className="flex flex-col items-center h-screen w-screen h-screen bg-background transition-all" onClick={()=>{setCommandOpen(false)}}>        
    <ClassContext.Provider value={{socket, activeTask, classID, lesson, tasks, activeUsers, activeArcus, taskData, stage, setStage, time, setTime, responses, users, setActiveTask, commandOpen, setCommandOpen, showTaskList, setShowTaskList, showUsersList, setShowUsersList, taskToRestart, setTaskToRestart}}>
        {loadingStage <= 1 ? <Spinner className="mt-2"/>
        : <>
            <RestartTaskAlert key={"restartTaskAlert"} taskToRestart={taskToRestart} changeTask={(changeTask:boolean, restart:boolean)=>{
                if (changeTask){
                    socket!.emit("hostChangeTask", {token: localStorage.getItem("token"), taskID: taskToRestart, restart})
                }
                setTaskToRestart(null)
            }}/>
            <TaskList/>
            <UsersList/>
            <div onClick={()=>{
                router.push('/arcus')
            }} className={`${pathname == '/arcus' ? 'mt-[25vh]' : 'mt-[10vh] cursor-pointer'} w-[80vw] max-w-[650px] flex flex-col transition-all ease-in-out duration-300 group`}>
                <h1 className={`${pathname == '/arcus' ? "text-6xl" : "text-3xl group-hover:scale-95 group-hover:opacity-90"} font-bold text-white transition-all ease-in-out duration-300 w-max`}>Arcus</h1>
                <p className={`${pathname == '/arcus' ? "text-xl" : "text-base group-hover:opacity-90"} text-white/50 mt-1 transition-all ease-in-out duration-300`}>Class: {lesson.name}</p>
            </div>
            <CommandBox/>
        </>
        }
        {pathname != '/arcus' && 
            children
        }
        </ClassContext.Provider>
    </div>
  )
}
