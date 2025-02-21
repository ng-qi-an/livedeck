'use client';

import { ClassContext } from "@/components/providers";
import Spinner from "@/components/ui/spinner";
import localforage from "localforage";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client"

export default function Layout({children}:{children: any}){
    const [socket, setSocket] = useState<Socket | null>(null)
    const [loading, setLoading] = useState(true)
    const [classData, setClassData] = useState<any>(null)
    const [lesson, setLesson] = useState<any>(null)
    const [tasks, setTasks] = useState<any>([])
    const [stage, setStage] = useState(0)
    const [time, setTime] = useState(-1)
    const [users, setUsers] = useState<any>([])
    const [activeUsers, setActiveUsers] = useState<any>({})
    const [responses, setResponses] = useState<any>({})
    const [taskData, setTaskData] = useState<any>(null)
    const [timerInterval, setTimerInterval] = useState<any>(null)
    const { classID, activeTask } : {classID: string, activeTask: string} = useParams()
    const router = useRouter()
    useEffect(()=>{
        (async()=>{
            //@ts-ignore
            if (!classID || !await localforage.getItem("classes") || !((await localforage.getItem("classes")).find((x: any)=> x.id == classID))){
                router.replace("/main")
            } else {
                const classes:any[] | null = await localforage.getItem("classes")
                const _class = classes!.find((x: any)=> x.id == classID)
                setClassData(_class)
                setResponses(_class.responses)
                setUsers(_class.users)
                const _socket = io(process.env.NEXT_PUBLIC_SOCKET, {path: process.env.NEXT_PUBLIC_SOCKET_PATH, transports: ['websocket']})
                _socket.on("connect", async() => {
                    console.log("[SOCKET] Connected")
                    setSocket(_socket)
                    const r = await fetch(`${process.env.NEXT_PUBLIC_API}/lessons/get/${_class.lesson}`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                    const data = await r.json()
                    if (data.status == 'OK'){
                        setLesson(data.data)
                        setTasks(data.data.tasks)
                        console.log("[SOCKET] Emitting hostClass")
                        _socket.emit("hostClass", {token: localStorage.getItem('token'), classID})
                    } else {
                        console.error(data)
                    }
                })
                _socket.on("hostClass", (data: any)=>{
                    if (data.status == 'OK'){
                        console.log("[SOCKET] Class hosted!")
                        setLoading(false)
                    } else {
                        console.error(data)
                    }
                })
                
            }
        })();
        return ()=>{
            if (socket){
                socket!.disconnect()
            }
        }
    }, [])
    useEffect(()=>{
        if (socket){
            (async()=>{
                socket.on("retrieveClassData", async(data: any)=>{
                    console.log("[SOCKET] Retrieving class data")
                    const classes:any[] | null = await localforage.getItem("classes")
                    const _class = classes!.find((x: any)=> x.id == classID)
                    const payload = {
                        id: classID,
                        name: lesson.name,
                        description: lesson.description,
                        tasks,
                        requester: data.requester,
                        activeTask,
                        stage,
                        token: localStorage.getItem('token')
                    }
                    const copyActiveUsers = {...activeUsers}
                    copyActiveUsers[data.requester] = {
                        id: data.requesterID,
                        name: data.requesterName
                    }
                    setActiveUsers(copyActiveUsers)
                    if (!_class.users.find((x:any)=> x.id == data.requesterID)){
                        setUsers((x:any)=> [...x, {
                            name: data.requesterName,
                            id: data.requesterID
                        }])
                        _class.users.push({
                            name: data.requesterName,
                            id: data.requesterID
                        })
                    }
                    classes![classes!.indexOf(_class)] = _class
                    await localforage.setItem("classes", classes)
                    socket.emit("retrieveClassData", payload)
                })

                socket.on("clientDisconnect", async(data: any)=>{
                    console.log("[SOCKET] Client disconnected", data)
                    const copyActiveUsers = {...activeUsers}
                    delete copyActiveUsers[data.requester]
                    setActiveUsers(copyActiveUsers)
                })
                socket.emit("classUpdate", {
                    activeTask,
                    classID,
                    stage,
                })
                socket.on("submitResponse", (data: any)=>{
                    const copyResponses = {...responses}
                    if (!copyResponses[data.task]){
                        copyResponses[data.task] = {}
                    }
                    copyResponses[data.task][data.requesterID] = data.response
                    updateResponses(copyResponses)
                    console.log("[SOCKET] Submitted response", data)
                    socket.emit("submitResponse", {token: localStorage.getItem('token'), requester: data.requester})
                })
                socket.on("getClientResponse", (data: any)=>{
                    console.log("[SOCKET] Getting response", data)
                    const copyResponses = {...responses}
                    if (!copyResponses[data.task]){
                        copyResponses[data.task] = {}
                    }
                    return socket.emit("getClientResponse", {token: localStorage.getItem('token'), requester: data.requester, response: copyResponses[data.task][data.requesterID]})
                })
            })();
        }
        return ()=>{
            if (socket){
                socket.off("retrieveClassData")
                socket.off("classUpdate")
                socket.off('submitResponse')
                socket.off("getClientResponse")
            }
        }
    }, [socket, classID, lesson, tasks, activeTask, stage])

    async function updateResponses(newResponses:any){
        setResponses(newResponses)
        const classes:any[] | null = await localforage.getItem("classes")
        const _class = classes!.find((x: any)=> x.id == classID)
        classes![classes!.indexOf(_class)] = {
            ..._class,
            responses: newResponses
        }
        await localforage.setItem("classes", classes)
    }

    useEffect(()=>{
        if (activeTask && tasks && tasks.length > 0){
            setTaskData(tasks.find((x: any)=> x.id == activeTask))
            if (!responses[activeTask]){
                setStage(1)
            } else {
                if (Object.keys(responses[activeTask]).length < 1){
                    setStage(1)
                } else {
                    setStage(0)
                }
            }
        }
    }, [tasks, activeTask])

    
    useEffect(()=>{
        if (activeTask == "start" || activeTask == "end"){
            return
        }
        if (taskData && taskData.timeLimit) {
            if (stage == 1){
                setTime(Number(taskData.timeLimit))
                if (timerInterval){
                    clearInterval(timerInterval)
                }
                setTimerInterval(setInterval(()=>{
                    setTime((x:number)=> x - 1)
                }, 1000))
            } else if (stage <= 2){
                if (timerInterval){
                    clearInterval(timerInterval)
                }
            }
        }
    }, [stage, tasks, taskData, activeTask])

    useEffect(()=>{
        console.log(Object.keys(responses[activeTask] || []).length)
        console.log(Object.keys(activeUsers).length)
        if (stage == 1 && time != 0 && Object.keys(activeUsers).length > 0 && Object.keys(responses[activeTask] || []).length >= Object.keys(activeUsers).length){
            setStage(2)
        }
    }, [responses, activeUsers, time, activeTask, stage])

    useEffect(()=>{
        if (time == 0){
            clearInterval(timerInterval)
            setStage(2)
        }
    }, [time])

    return <ClassContext.Provider value={{socket, activeTask, lesson, tasks, classData, taskData, stage, setStage, time, setTime, responses, updateResponses, users}}>
        {loading ? <div className="h-screen w-screen flex flex-col justify-center items-center">
            <Spinner className="text-2xl"/>
        </div>
        : <div className="h-screen w-full bg-muted">
        <div className="flex flex-col w-full h-screen items-center justify-center">
            {children}
        </div>
        </div>}
    </ClassContext.Provider>
}