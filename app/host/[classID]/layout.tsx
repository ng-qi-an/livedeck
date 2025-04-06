'use client';

import Disconnected from "@/components/classUI/Disconnected";
import { ClassContext } from "@/components/providers";
import Spinner from "@/components/ui/spinner";
import localforage from "localforage";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client"
import { toast } from "sonner";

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
    const [activeArcus, setActiveArcus] = useState<any>({})
    const [responses, setResponses] = useState<any>({})
    const [taskData, setTaskData] = useState<any>(null)
    const [timerInterval, setTimerInterval] = useState<any>(null)
    const [checkedResponses, setCheckedResponses] = useState<any>(false)
    const [resumeTask, setResumeTask] = useState("")
    const [disconnected, setDisconnected] = useState(false)
    const [classEnded, setClassEnded] = useState(false)
    
    const { classID, activeTask } : {classID: string, activeTask: string} = useParams()
    const router = useRouter()
    useEffect(()=>{
        (async()=>{
            //@ts-ignore
            var ended = false
            const classes = await localforage.getItem("classes") as any[] | null;
            if (!classID || !classes || !(classes.find((x: any)=> x.id == classID))){
                router.replace("/main")
            } else {
                const classes:any[] | null = await localforage.getItem("classes")
                const _class = classes!.find((x: any)=> x.id == classID)
                setClassData(_class)
                setResponses(_class.responses)
                setUsers(_class.users)
                const _socket = io(process.env.NEXT_PUBLIC_SOCKET, {path: process.env.NEXT_PUBLIC_SOCKET_PATH, transports: ["websocket"]})
                _socket.once("connect", async() => {
                    console.log("[SOCKET] Connected")
                    setSocket(_socket)
                    try {
                        const r = await fetch(`${process.env.NEXT_PUBLIC_API}/lessons/get/${_class.lesson}`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                        const data = await r.json()
                        if (data.status == 'OK'){
                            setLesson(data.data)
                            setTasks(data.data.tasks)
                            console.log("[SOCKET] Emitting hostClass")
                            _socket.emit("hostClass", {token: localStorage.getItem('token'), classID})
                        } else {
                            toast.error(`Error fetching lesson: ${data.status}`)
                        }
                    } catch (e) {
                        toast.error(`Error fetching lesson: ${e}`)
                    }
                })
                _socket.on("hostReconnect", (data:any)=>{
                    if (data.status == 'OK'){
                        setDisconnected(false)
                    }
                })
                
                _socket.on("disconnect", async()=>{
                    if (!ended){
                        setDisconnected(true)
                        console.log("[SOCKET] Disconnected")
                        _socket.once("connect", async()=>{
                            _socket.emit("hostClass", {token: localStorage.getItem('token'), classID})
                        })
                    }
                })
                _socket.on("hostClass", (data: any)=>{
                    if (data.status == 'OK'){
                        console.log("[SOCKET] Class hosted!")
                        setLoading(false)
                    } else if (data.status == "ALREADY_ACTIVE"){
                        console.error("Host Reconnect: Class already active")
                        toast.error("A host has already reconnected")
                    } else if (data.status == "CLASS_MISMATCH"){
                        console.error("Host Reconnect: Class is mismatched")
                        toast.error("This class does not match the previously hosted one")
                    } else {
                        toast.error(`Failed to host class: ${data.status}`)
                        console.error(data)
                    }
                })
                _socket.on("classEnd", (data:any)=>{
                    setClassEnded(true)
                    ended = true
                    _socket.disconnect()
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
                        activeArcus: null,
                        activeUsers: null,
                        responses: null,
                        users: null,
                        token: localStorage.getItem('token')
                    }
                    if (data.rank < 2){
                        const copyActiveUsers = {...activeUsers}
                        copyActiveUsers[data.requester] = data.requesterID
                        setActiveUsers(copyActiveUsers)
                        if (!_class.users.find((x:any)=> x.id == data.requesterID)){
                            setUsers((x:any)=> [...x, {
                                name: data.requesterName,
                                id: data.requesterID,
                                avatar: data.requesterAvatar
                            }])
                            _class.users.push({
                                name: data.requesterName,
                                id: data.requesterID,
                                avatar: data.requesterAvatar
                            })
                        }
                        classes![classes!.indexOf(_class)] = _class
                        await localforage.setItem("classes", classes)
                    } else if (data.rank == 2){
                        const copyActiveArcus = {...activeArcus}
                        copyActiveArcus[data.requester] = {
                            id: data.requesterID,
                            name: data.requesterName,
                            avatar: data.requesterAvatar
                        }
                        setActiveArcus(copyActiveArcus)
                        payload.activeArcus = copyActiveArcus
                        payload.activeUsers = activeUsers
                        payload.responses = responses
                        payload.users = users

                        // var storedEditors: any | null = await localforage.getItem("editors")
                        // if (!storedEditors){
                        //     storedEditors = {}
                        // }
                        // if (!storedEditors[classID]){
                        //     storedEditors[classID] = {}
                        // }
                        // payload.editors = storedEditors
                    }
                    socket.emit("retrieveClassData", payload)
                })
            })();
        }
        return ()=>{
            if (socket){
                socket.off("retrieveClassData")
            }
        }
    }, [socket, lesson, tasks, activeTask, stage, activeUsers, activeArcus, responses, users])

    useEffect(()=>{
        if (socket){
            socket.on("clientDisconnect", async(data: any)=>{
                console.log("[SOCKET] Client disconnected", data)
                const copyActiveUsers = {...activeUsers}
                const copyActiveArcus = {...activeArcus}
                if (copyActiveUsers[data.sid]){
                    delete copyActiveUsers[data.sid]
                    setActiveUsers(copyActiveUsers)
                } else if (copyActiveArcus[data.sid]){
                    delete copyActiveArcus[data.sid]
                    setActiveArcus(copyActiveArcus)
                }
            })
            socket.on("submitResponse", async(data: any)=>{
                const copyResponses = {...responses}
                if (!copyResponses[data.task]){
                    copyResponses[data.task] = {}
                }
                copyResponses[data.task][data.requesterID] = data.response
                await updateResponses(copyResponses)
                console.log("[SOCKET] Submitted response", data)
                socket.emit("submitResponse", {token: localStorage.getItem('token'), requester: data.requester})
            })
            socket.on("unsubmitResponse", async(data: any)=>{
                const copyResponses = {...responses}
                if (!copyResponses[data.task]){
                    copyResponses[data.task] = {}
                }
                delete copyResponses[data.task][data.requesterID]
                await updateResponses(copyResponses)
                console.log("[SOCKET] Unsubmitted response", data)
                socket.emit("unsubmitResponse", {token: localStorage.getItem('token'), requester: data.requester})
            })
            socket.on("getClientResponse", (data: any)=>{
                console.log("[SOCKET] Getting response", data)
                const copyResponses = {...responses}
                if (!copyResponses[data.task]){
                    copyResponses[data.task] = {}
                }
                return socket.emit("getClientResponse", {token: localStorage.getItem('token'), requester: data.requester, response: copyResponses[data.task][data.requesterID]})
            })
            socket.on("arcusChangeTask", async(data: any)=>{
                console.log("[SOCKET] Changing task", data)
                if (data.data.restart){
                    const copyResponses = {...responses}
                    copyResponses[data.data.taskID] = {}
                    socket.emit("resetEditors", {token: localStorage.getItem('token'), taskID: data.data.taskID})
                    await updateResponses(copyResponses)
                }
                if (data.data.resume){
                    setResumeTask(data.data.taskID)
                }
                router.push(`/host/${classID}/${data.data.taskID}`)
            })
            socket.emit("arcusClassUpdate", {classID, responses, activeArcus, activeUsers, users})
        }
        return ()=>{
            if (socket){
                socket.off("clientDisconnect")
                socket.off("submitResponse")
                socket.off("getClientResponse")
                socket.off("arcusChangeTask")
            }
        }
    }, [socket, activeArcus, activeUsers, responses, users])

    useEffect(()=>{
        if (socket){
            socket.emit("classUpdate", {
                activeTask,
                classID,
                stage,
            })
        }
        return ()=>{
            if (socket){
                socket.off("classUpdate")
            }
        }
    }, [socket, activeTask, stage])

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
                    if (resumeTask == activeTask){
                        console.log("reusme task")
                        setStage(1)
                    } else {
                        console.log("don't resume task")
                        setStage(2)
                    }
                }
            }
            setCheckedResponses(true)
        }
    }, [tasks, activeTask, resumeTask])

    
    useEffect(()=>{
        if (activeTask == "start" || activeTask == "end"){
            if (timerInterval){
                clearInterval(timerInterval)
                setTime(-1)
            }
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
        if (checkedResponses && stage == 1 && time != 0 && Object.keys(activeUsers).length > 0 && Object.keys(responses[activeTask] || []).length >= users.length){
            setStage(2)
            setCheckedResponses(false)
        }
    }, [responses, activeUsers, time, activeTask, stage, checkedResponses])

    useEffect(()=>{
        if (time == 0){
            clearInterval(timerInterval)
            setStage(2)
            setCheckedResponses(false)
        }
    }, [time])
    useEffect(()=>{
        if (socket){
            console.log(time)
            socket.emit("arcusTimeUpdate", {classID, time})
        }
    }, [time, socket])

    return <ClassContext.Provider value={{socket, activeTask, lesson, tasks, classData, taskData, stage, setStage, time, setTime, responses, updateResponses, users, resumeTask}}>
        <Disconnected isOpen={disconnected} setIsOpen={()=> setDisconnected(false)}/>
        {loading ? <div className="h-screen w-screen flex flex-col justify-center items-center">
            <Spinner className="text-2xl"/>
        </div>
        : classEnded ? 
            <div className="flex flex-col h-screen w-screen items-center justify-center">
                <h2 className="text-2xl font-bold">Class Ended</h2>
                <p className="text-center max-w-[500px] mt-2">The current class has ended. If this was a mistake, try <a onClick={()=> window.location.reload()} className="cursor-pointer underline text-primary">hosting it again</a>.</p>
            </div>
        : <div className="h-screen w-full bg-muted">
        <div className="flex flex-col w-full h-screen items-center justify-center">
            {children}
        </div>
        </div>}
    </ClassContext.Provider>
}