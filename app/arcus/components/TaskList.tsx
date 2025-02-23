import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import Icon from "@/components/ui/Icon"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AnimatePresence, motion } from "motion/react"
import { useContext, useState } from "react"

export default function TaskList(){
    const ctx = useContext<any>(ClassContext)
    
    return <AnimatePresence>
        {ctx.showTaskList && ctx.socket && <motion.div key={"taskList"}  initial={{x: -50, scale: 0.9, opacity: 1}} animate={{x: 0, scale: 1, opacity: 1}} exit={{x: -300, scale: 0.7}}  className="fixed left-4 top-0 h-screen w-[275px] flex items-center z-30">
            <ScrollArea className=" py-3 px-4 w-full border-r h-[50vh] bg-background">
                <h2 className="flex items-center justify-between font-medium mb-3 border-b pb-2.5">Tasks <Button onClick={()=> ctx.setShowTaskList(false)} className="h-[25px] w-[25px]" variant={"ghost"} size={'icon'}><Icon className="text-lg opacity-70" thin icon="chevron_left"/></Button></h2>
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