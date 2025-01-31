'use client';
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

    // Class states
    const [activeTask, setActiveTask] = useState("")
    const [stage, setStage] = useState<null | number>(null)
    const [lesson, setLesson] = useState<any>(null)
    const [tasks, setTasks] = useState<any>([])
    const [classID, setClassID] = useState("")
    const [responses, setResponses] = useState([])
    
    // Use this one for events related to joining a class
    useEffect(()=>{
        (async()=>{
            const _socket = io(process.env.NEXT_PUBLIC_API)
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
                    setClassID(data.data.id)
                    setResponses(data.data.yourResponses)

                    console.log("[SOCKET] Active class found", data.data)
                    setLoading(false)
                } else {
                    console.log("[SOCKET] No active class found")
                    console.log(data)
                }
            })
            _socket.on("classEnd", (data:any)=>{
                _socket.disconnect()
                setEnded(true)
                console.log("Class ended")
            })
        })();
        return ()=>{
            if (socket){
                socket.off("connect")
                socket.off("getActiveClass")
                socket.off("classStart")
                socket.off("classEnd")
            }
        }
    }, [])

    // Use this for events related to the class updates
    useEffect(()=>{
        if (socket && classID){
            socket.on("classUpdated", (data:any)=>{
                if (data.classID == classID){
                    setActiveTask(data.activeTask)
                    setStage(data.stage)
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
    }, [classID, socket])
    return <ClassContext.Provider value={{}}>
        {(loading || ended) ? <div className="h-screen w-screen flex flex-col justify-center items-center">
            {loading ? <Spinner className="text-2xl"/> : <>
                <h2 className="text-2xl font-bold">Class Ended</h2>
                <p className="text-center max-w-[500px] mt-2">The current class has ended. If this was a mistake, try <a onClick={()=> window.location.reload()} className="cursor-pointer underline text-primary">refreshing the page</a>.</p>
            </>}
        </div>
        : <ClassContext.Provider value={{socket, activeTask, lesson, tasks, classID, responses, setResponses}}>
            <div className="flex flex-col w-full h-screen items-center justify-center">
                {activeTask == 'start' ? 
                    <Start/>
                :
                    <NotFound taskName={activeTask} stage={stage}/>
                }
            </div>
        </ClassContext.Provider>}
    </ClassContext.Provider>
}