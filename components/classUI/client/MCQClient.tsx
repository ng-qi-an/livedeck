import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import { useContext, useEffect, useState } from "react"
import { motion } from "motion/react"
import { Check, Cross, X } from "lucide-react"
import Spinner from "@/components/ui/spinner"

export default function MCQClient(){
    const ctx = useContext<any>(ClassContext)
    const [responded, setResponded] = useState(false)
    const optionColors = ["bg-red-600", "bg-blue-600", "bg-amber-600", "bg-emerald-600"]
    const optionColorsTransparent = ["bg-red-600/90", "bg-blue-600/90", "bg-amber-600/90", "bg-emerald-600/90"]

    useEffect(()=>{
        if (ctx.socket){
            ctx.socket.on("sendResponse", (data:any)=> {
                if (data.status == 'OK'){
                    setResponded(true)
                } else {
                    console.error("Failed to send response", data)
                }
            })
        }
        return ()=>{
            if (ctx.socket){
                ctx.socket.off("sendResponse")
            }
        }
    }, [ctx.socket])
    useEffect(()=>{
        if (ctx.taskData){
            setResponded(false)
        }
    }, [ctx.taskData])
    useEffect(()=>{
        if (ctx.response){
            setResponded(true)
        }
    }, [ctx.response])

    return <div className="flex flex-col items-center h-screen w-full">
        <div className="w-full bg-white border-b flex items-center justify-center h-[60px]">
            <p className="absolute left-[30px] font-semibold">{ctx.tasks.indexOf(ctx.taskData) + 1} of {ctx.tasks.length}</p>
            <p className="font-semibold text-lg">Multiple Choice</p>
        </div>
        <div className="flex-1"/>
        
        {ctx.stage == 1 ? 
            (!responded ? 
            <>
                <div className="w-full max-w-[1000px] h-[150px] flex flex-col items-center justify-center bg-white border rounded-md">
                    <h1 className="text-2xl font-semibold">{ctx.taskData.question}</h1>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 w-full max-w-[1000px]">
                    {ctx.taskData.options.map((option:any, index:number)=> {
                        return option.content && <motion.div key={index} onClick={()=>{
                            ctx.setResponse(option.id)
                            ctx.socket.emit("sendResponse", {token: window.localStorage.getItem("token"), response: option.id, task: ctx.activeTask})
                        }} className={`flex flex-col px-8 justify-center h-[65px] w-full ${optionColorsTransparent[index]} text-white border rounded-md cursor-pointer hover:scale-[1.02] active:scale-95 transition-all`}>
                            <p className="font-medium text-lg">{option.content}</p>
                        </motion.div>
                    })}
                </div>
            </>
            : <>
                <h2 className="text-2xl font-bold">Submitted!</h2>
                <p className="opacity-70 mb-4">Submitted your response to the host.</p>
                <motion.div initial={{scale: 0}} animate={{scale: 1}} className={`flex flex-col px-8 justify-center py-4 w-full max-w-[300px] text-white ${optionColors[ctx.taskData.options.indexOf(ctx.taskData.options.find((x:any)=> x.id == ctx.response))]} rounded-md`}>
                    <p className="font-medium text-base text-center">{ctx.taskData.options.find((x:any)=> x.id == ctx.response).content}</p>
                </motion.div>
            </>)
        : ctx.stage == 2 ?
            <>
                <motion.div initial={{scale: 0}} animate={{scale: 1}} className={`flex items-center justify-center w-[100px] h-[100px] ${ctx.taskData.answers.includes(ctx.taskData.options.indexOf(ctx.taskData.options.find((x:any)=> x.id == ctx.response))) ? 'bg-emerald-500 border-emerald-900' : 'bg-red-500 border-red-900'} border-4  rounded-full`}>
                    {ctx.taskData.answers.includes(ctx.taskData.options.indexOf(ctx.taskData.options.find((x:any)=> x.id == ctx.response))) ? <Check size={50} color="white" strokeWidth={'3px'}/> : <X size={50} color="white" strokeWidth={'3px'}/>}
                </motion.div>
                <motion.h2 transition={{delay: 0}} initial={{y: 50, opacity: 0}} animate={{y: 0, opacity: 1}}  className="text-3xl mt-3 font-bold">{ctx.taskData.answers.includes(ctx.taskData.options.indexOf(ctx.taskData.options.find((x:any)=> x.id == ctx.response))) ? "Correct!" : "Wrong!"}</motion.h2>
                <motion.p transition={{delay: 0}}  initial={{y: 50, opacity: 0}} animate={{y: 0, opacity: 1}}  className="mt-1 text-lg">{ctx.taskData.answers.includes(ctx.taskData.options.indexOf(ctx.taskData.options.find((x:any)=> x.id == ctx.response))) ? "Keep the good work up!" : "Try better next time"}</motion.p>
            </>
        : ctx.stage < 1 ? 
            <>Waiting for host <Spinner className="text-xl mt=2"/></>
        :
            <>{ctx.stage || 'unknown'}</>
        }
        <div className="flex-1"/>
    </div>
}