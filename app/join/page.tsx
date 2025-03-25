'use client';
import EditorClient from "@/components/classUI/client/EditorClient";
import LongAnswerClient from "@/components/classUI/client/LongAnswerClient";
import MCQClient from "@/components/classUI/client/MCQClient";
import ShortAnswerClient from "@/components/classUI/client/ShortAnswerClient";
import Disconnected from "@/components/classUI/Disconnected";
import NotFound from "@/components/classUI/NotFound";
import Start from "@/components/classUI/Start";
import { ClassContext } from "@/components/providers";
import Spinner from "@/components/ui/spinner";
import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client";

export default function Join(){
    const [socket, setSocket] = useState<Socket | null>(null)
    // Visual states
    const [loading, setLoading] = useState(true)
    const [ended, setEnded] = useState(false)
    const [noActive, setNoActive] = useState(false)
    const [disconnected, setDisconnected] = useState(false)

    // Class states
    const [activeTask, setActiveTask] = useState("")
    const [taskData, setTaskData] = useState<any>(null)
    const [stage, setStage] = useState<null | number>(null)
    const [lesson, setLesson] = useState<any>(null)
    const [tasks, setTasks] = useState<any>([])
    const [classID, setClassID] = useState("")
    const [response, setResponse] = useState(null)
    
    // Use this one for events related to joining a class
    useEffect(()=>{
        (async()=>{
            if (!localStorage.getItem("token")){
                window.location.replace("/auth")
            } else {
                const _socket = io(process.env.NEXT_PUBLIC_SOCKET,  {path: process.env.NEXT_PUBLIC_SOCKET_PATH, transports: ['websocket']})
                
                _socket.on("connect", async() => {
                    console.log("[SOCKET] Connected")
                    setDisconnected(false)
                    setSocket(_socket)
                    _socket.emit("getActiveClass", {token: localStorage.getItem("token")})
                })
                _socket.on("disconnect", async()=>{
                    console.log("[SOCKET] Disconnected")
                    setDisconnected(true)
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
                        if (activeTask != 'start' && activeTask != 'end' && (!tasks.find((x:any)=> x.id == data.activeTask) ? true : tasks.find((x:any)=> x.id == data.activeTask).type != 'editor')){
                            console.log("Getting Response...")
                            _socket.emit("getResponse", {token: localStorage.getItem("token"), task: data.data.activeTask})
                        }
                        console.log("[SOCKET] Active class found", data.data)
                        setLoading(false)
                        setNoActive(false)
                    } else {
                        console.log("[SOCKET] No active class found")
                        setNoActive(true)
                        setLoading(false)
                    }
                })
                _socket.on("getResponse", (data)=>{
                    console.log("Got response", data)
                    if (data.status == "OK"){
                        setResponse(data.response)
                    }
                })
                _socket.on("classEnd", (data:any)=>{
                    _socket.disconnect()
                    setEnded(true)
                    console.log("Class ended")
                })
            }
        })();
        return ()=>{
            if (socket){
                socket.off("connect")
                socket.off("getActiveClass")
                socket.off("classStart")
                socket.off("getResponse")
                socket.off("classEnd")
                socket.off('disconnected')
            }
        }
    }, [])

    // Use this for events related to the class updates
    useEffect(()=>{
        if (socket && classID){
            socket.on("classUpdated", (data:any)=>{
                if (data.classID == classID){
                    if (activeTask != 'start' && activeTask != 'end' && (!tasks.find((x:any)=> x.id == data.activeTask) ? true : tasks.find((x:any)=> x.id == data.activeTask).type != 'editor')){
                        console.log("Getting Response...")
                        socket.emit("getResponse", {token: localStorage.getItem("token"), task: data.activeTask})
                    }
                    setTaskData(tasks.find((x:any)=> x.id == data.activeTask))
                    setActiveTask(data.activeTask)
                    setStage(data.stage)
                    console.log("classUpdate", data)
                } else {
                    console.log(`[INFO] This client isn't connected to the same class. Client: ${classID}; Host: ${data.classID}`)
                }
            })
        }
        return ()=>{
            if (socket && classID){
                socket.off("classUpdated")
            }
        }
    }, [classID, socket, tasks])

    useEffect(()=>{
        if (!activeTask){
            setResponse(null)
        }
    }, [activeTask])
    return <ClassContext.Provider value={{}}>
        <Disconnected isOpen={disconnected} setIsOpen={()=> setDisconnected(false)}/>
        {(loading || ended || noActive) ? <div className="h-screen w-screen flex flex-col justify-center items-center">
            {loading ? <Spinner className="text-2xl"/> : ended ? <>
                <h2 className="text-2xl font-bold">Class Ended</h2>
                <p className="text-center max-w-[500px] mt-2">The current class has ended. If this was a mistake, try <a onClick={()=> window.location.reload()} className="cursor-pointer underline text-primary">refreshing the page</a>.</p>
            </>
            : noActive && <>
                <h2 className="text-2xl font-bold">No classes found</h2>
                <p className="text-center max-w-[500px] mt-2">The class isn't ready yet. You'll join automatically once it starts.</p>
            </>}
        </div>
        : <ClassContext.Provider value={{socket, activeTask, lesson, tasks, taskData, classID, stage, response, setResponse}}>
            <div className="flex flex-col w-full h-screen items-center justify-center bg-muted">
                {activeTask == 'start' ? 
                    <Start/>
                : !taskData ?
                    <NotFound taskName={activeTask} stage={stage}/>
                : taskData.type == "editor" ?
                    <EditorClient/>
                : taskData.type == "mcq" ? 
                    <MCQClient/>
                : taskData.type == "short-answer" ?
                    <ShortAnswerClient/>
                : taskData.type == "long-answer" &&
                    <LongAnswerClient/>
                }
            </div>
        </ClassContext.Provider>}
    </ClassContext.Provider>
}