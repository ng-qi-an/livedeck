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
    const { classID, activeTask } = useParams()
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
                const _socket = io(process.env.NEXT_PUBLIC_API)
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
                        yourResponses: _class.responses[data.requesterID],
                        requester: data.requester,
                        activeTask,
                        stage,
                        token: localStorage.getItem('token')
                    }
                    socket.emit("retrieveClassData", payload)
                })
                socket.emit("classUpdate", {
                    activeTask,
                    classID,
                })
            })();
        }
        return ()=>{
            if (socket){
                socket.off("retrieveClassData")
                socket.off("classUpdate")
            }
        }
    }, [socket, classID, lesson, tasks, activeTask, stage])

    return <ClassContext.Provider value={{socket, activeTask, lesson, tasks, classData, stage}}>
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