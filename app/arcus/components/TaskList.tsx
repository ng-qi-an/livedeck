import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import Icon from "@/components/ui/Icon"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AnimatePresence, motion } from "motion/react"
import { useContext, useState } from "react"

export default function TaskList(){
    const ctx = useContext<any>(ClassContext)
    
    return <AnimatePresence>
        {ctx.showTaskList && ctx.socket && <motion.div key={"taskList"}  initial={{x: -50, opacity: 1}} animate={{x: 0, opacity: 1}} exit={{x: -300}}  className="h-full min-w-[250px] xl:min-w-[275px] flex items-center z-30">
            <ScrollArea className=" py-3 pl-6 px-4 w-full border-r h-full bg-background">
                <h2 className="text-lg font-medium line-clamp-2 pl-2">{ctx.activeTask == "start" ? ctx.lesson.name : ctx.activeTask == "end" ? "End" : ctx.taskData.name}</h2>
                {ctx.taskData && <>
                    <p className="opacity-70 mt-1 text-sm pl-2">Type: {ctx.taskData.type}</p>
                    <p className="opacity-70 text-sm pl-2">Task ID: {ctx.activeTask}</p>
                </>
                }                    
                <p className="opacity-70 text-sm pl-2">Class ID: {ctx.classID}</p>
                <div className="h-[1px] bg-border mt-3 mb-2.5"/>
                <div className="border-b">
                    <div onClick={()=>{
                        if (ctx.activeTask == "start"){
                            return
                        }
                        ctx.socket.emit("hostChangeTask", {token: localStorage.getItem("token"), taskID: "start"})
                    }} className={`flex items-center gap-2 my-1 border ${ctx.activeTask == "start" ? 'opacity-100 bg-neutral-900' : "opacity-90 hover:opacity-100 hover:bg-neutral-900/70 border-transparent"}  py-1.5 px-3 rounded cursor-pointer`}>
                        <Icon thin icon={"flag"} className="text-xl"/>
                        <p className={`text-sm line-clamp-2 w-full`}>Start</p>
                    </div>
                </div>
                {ctx.tasks.map((task:any)=> {
                    const hasResponses = Object.keys(ctx.responses[task.id] || {}).length > 0
                    return <div className="border-b" key={task.id}>
                        <div onClick={()=>{
                            if (ctx.activeTask == task.id){
                                return
                            }
                            if (hasResponses){
                                ctx.setTaskToRestart(task.id)
                            } else {
                                ctx.socket.emit("hostChangeTask", {token: localStorage.getItem("token"), taskID: task.id})
                            }
                        }} className={`flex items-center gap-2 my-1 border ${ctx.activeTask == task.id ? 'opacity-100 bg-neutral-900' : "opacity-90 hover:opacity-100 hover:bg-neutral-900/70 border-transparent"}  py-1.5 px-3 rounded cursor-pointer`}>
                            <Icon thin icon={task.type == "editor" ? "code" : task.type == "mcq" ? "list" : task.type == "short-answer" ? "short_text" : task.type == "long-answer" ? "notes" : "question_mark"} className="text-xl"/>
                            <p className={`text-sm line-clamp-2 w-full ${hasResponses ? 'opacity-70' : 'opacity-100'}`}>{task.name}</p>
                            <Icon icon={hasResponses ? "check_circle" : 'circle'} filled={hasResponses} className="ml-auto text-xl opacity-40"/>
                        </div>
                    </div>
                })}
            </ScrollArea>
        </motion.div>}
    </AnimatePresence>
}