import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import { useContext, useEffect, useState } from "react"
import { motion } from "motion/react"
import Spinner from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

export default function LongAnswerClient(){
    const ctx = useContext<any>(ClassContext)
    const [responded, setResponded] = useState(false)
    const [value, setValue] = useState("")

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
            setValue("")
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
            <p className="font-semibold text-lg">Long Answer</p>
        </div>
        <div className="flex-1"/>
        
        {ctx.stage == 1 ? 
            (!responded ? 
            <>
                <div className="w-full max-w-[1000px] h-[150px] flex flex-col items-center justify-center bg-white border rounded-md">
                    <h1 className="text-2xl font-semibold">{ctx.taskData.question}</h1>
                </div>
                <Textarea value={value} onChange={(e)=> setValue(e.target.value)} placeholder="Enter a paragraph here" className="w-full max-w-[1000px] mt-4 h-[300px] text-lg sm:text-lg md:text-lg lg:text-lg"/>
                <div className="w-full flex mt-2 max-w-[1000px]">
                    <Button className="ml-auto" size={'lg'} onClick={()=>{
                            ctx.setResponse(value)
                            ctx.socket.emit("sendResponse", {token: window.localStorage.getItem("token"), response: value, task: ctx.activeTask})
                    }}>
                        Submit
                    </Button>
                </div>
            </>
            : <>
                <h2 className="text-2xl font-bold">Submitted!</h2>
                <p className="opacity-70 mb-4">Submitted your response to the host.</p>
                <motion.div initial={{y: 40, opacity: 0}} animate={{y: 0, opacity: 1}} className={`flex flex-col px-4 justify-center py-3 w-full max-w-[300px] text-black bg-[#E7F3F3] border border-primary rounded-md`}>
                    <p className="font-medium text-base w-full break-words max-w-full">{value}</p>
                </motion.div>
            </>)
        : ctx.stage == 2 ?
            <>
                <motion.h1 initial={{scale: 0}} animate={{scale: 1}} className="text-4xl font-bold">Look up!</motion.h1>
            </>
        : ctx.stage < 1 ? 
            <>Waiting for host <Spinner className="text-xl mt=2"/></>
        :
            <>{ctx.stage || 'unknown'}</>
        }
        <div className="flex-1"/>
    </div>
}