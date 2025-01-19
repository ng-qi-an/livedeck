'use client';
import { ClassContext } from "@/components/providers";
import Spinner from "@/components/ui/spinner";
import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client";

export default function Join(){
    const [socket, setSocket] = useState<Socket | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(()=>{
        (async()=>{
            const _socket = io(process.env.NEXT_PUBLIC_API)
            _socket.on("connect", async() => {
                console.log("[SOCKET] Connected")
                setSocket(_socket)
                _socket.emit("getActiveClass", {token: localStorage.getItem("token")})
            })
            _socket.on("getActiveClass", (data: any)=>{
                if (data.status == 'OK'){
                    console.log("[SOCKET] Active class found", data.data)
                    setLoading(false)
                } else {
                    console.log("[SOCKET] No active class found")
                    console.log(data)
                }
            })
            _socket.on("classStart", (data: any)=>{
                _socket.emit("getActiveClass", {token: localStorage.getItem("token")})
            })
        })();
    }, [])
    return <ClassContext.Provider value={{}}>
        {loading ? <div className="h-screen w-screen flex flex-col justify-center items-center">
            <Spinner className="text-2xl"/>
        </div>
        : <></>}
    </ClassContext.Provider>
}