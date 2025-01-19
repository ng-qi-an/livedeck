'use client';

import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import { useContext } from "react"

export default function Page(){
    const ctx = useContext<any>(ClassContext)
    return <div className="w-full h-full bg-white pt-4 pb-6 px-10 rounded-lg flex flex-col items-center justify-center">
        <div className="flex items-center h-[40px] mb-4 w-full max-w-[500px]">
            <Icon icon="flag_2" filled className="text-2xl text-primary"/>
            {ctx.tasks.map((task:any, indx:number)=>{
                return <>
                    <div className="w-full h-[1px] bg-neutral-300 mx-2"/>
                    <Icon key={indx} thin icon={task.type == "editor" ? "code" : task.type == "mcq" ? "list" : task.type == "short-answer" ? "short_text" : task.type == "long-answer" ? "notes" : "question_mark"} className="text-2xl"/>
                </>
            })}
            <div className="w-full h-[1px] bg-neutral-300 mx-2"/>
            <Icon thin icon={"star"} className="text-2xl"/>
        </div>
        <img src="/computer.png" className="w-full max-w-[450px] object-cover bg-white rounded-[10px]"/>
        <h4 className="text-3xl font-semibold mt-6">{ctx.lesson.name}</h4>
        <p className="opacity-80 mt-2 text-justify text-center max-w-[450px] text-base">{ctx.lesson.description}</p>
        <Button className="w-full mt-6 max-w-[450px] justify-end px-6 py-6 border-primary text-primary bg-primary/5" variant={'outline'} size={'lg'}>Start Lesson <Icon icon="arrow_right_alt" className="text-base"/></Button>
    </div>
}