'use client';
import { ClassContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import { useContext } from "react";

export default function Page(){
    const ctx = useContext<any>(ClassContext)
    return ctx.taskData && <div className="w-[80vw] max-w-[650px] h-[200px] mt-4 flex flex flex-col gap-3">
        <div className="flex items-center gap-3">
            <div className="w-full rounded-lg h-full bg-popover px-6 py-3 flex flex-col border">
                <h2 className="text-lg font-medium line-clamp-2">{ctx.taskData.name}</h2>
                <p className="opacity-70 mt-1 text-sm">Type: {ctx.taskData.type}</p>
                <p className="opacity-70 text-sm">Task ID: {ctx.activeTask}</p>
                <p className="opacity-70 text-sm">Class ID: {ctx.classID}</p>
                <div className="flex-1"/>
                <div className="flex items-center gap-2 w-full mb-1 mt-3">
                    <Button className="w-full bg-transparent" variant={'outline'}><Icon icon="arrow_back" className="text-base"/> Previous</Button>
                    <Button className="w-full bg-transparent" variant={'outline'}>End Lesson</Button>
                    <Button className="w-full bg-transparent" variant={'outline'}>Next <Icon icon="arrow_forward" className="text-base"/></Button>
                </div>
            </div>
            <div className="flex flex-col gap-3 min-w-[150px] h-full">
                <div className="border w-full max-w-[150px] h-full rounded-lg bg-popover px-6 py-3 flex flex-col items-center">
                    <p className="font-medium text-sm opacity-50 mb-1">Stage</p>
                    <h2 className="text-3xl font-medium">{ctx.stage}</h2>
                    <p className="opacity-70 font-medium text-sm">{ctx.stage == 0 ? "Deciding restart" : ctx.stage == 1 ? "In progress" : "Completed"}</p>
                </div>
                <div className="border w-full max-w-[150px] rounded-lg bg-popover px-6 py-3 flex items-center h-full flex-col justify-center">
                <p className="font-medium text-sm opacity-50 mb-1">Time (s)</p>
                    <h2 className="text-3xl font-medium">{ctx.time}</h2>
                </div>
            </div>
        </div>
        
        <div className="w-full rounded-lg border bg-popover px-6 py-3 flex flex-col">
            <p className="font-medium text-sm opacity-50 mb-1">Activity Log</p>
            <h2 className="text-3xl font-medium">{ctx.taskData.points}</h2>
        </div>
    </div>
}