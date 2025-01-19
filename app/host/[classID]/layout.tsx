'use client';

import { ClassContext } from "@/components/providers";
import Spinner from "@/components/ui/spinner";
import localforage from "localforage";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client"

export default function Layout({children}:{children: any}){
    const [socket, setSocket] = useState<Socket | null>(null)
    const [loading, setLoading] = useState(true)
    const [classData, setClassData] = useState<any>(null)
    const [lesson, setLesson] = useState<any>(null)
    const [tasks, setTasks] = useState<any>([])
    const { classID, segment } = useParams()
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
                        responses: _class.responses[data.requesterID],
                        requester: data.requester,
                        segment,
                        token: localStorage.getItem('token')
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
    }, [socket, classID, lesson, tasks])
    return <ClassContext.Provider value={{socket, segment, lesson, tasks, classData}}>
        {loading ? <div className="h-screen w-screen flex flex-col justify-center items-center">
            <Spinner className="text-2xl"/>
        </div>
        : <div className="h-screen w-full bg-muted">
        {/* <img src="/bbburst.svg" className="h-screen object-cover opacity-50"/> */}
        <div className="flex flex-col w-full h-screen items-center justify-center absolute top-0 left-0 z-10">
            {children}
        </div>
        </div>}
    </ClassContext.Provider>
}