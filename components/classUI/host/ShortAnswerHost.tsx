import { ClassContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { useParams } from "next/navigation";
import { useContext, useEffect } from "react";

export default function ShortAnswerHost(){
    const ctx = useContext<any>(ClassContext)
    const { activeTask }:{activeTask: string} = useParams()
    const convertedTime = Math.floor(ctx.time / (60*60)) || Math.floor(ctx.time / 60) || ctx.time

    useEffect(()=>{
        if (ctx.stage == -1){
            if (!ctx.responses[activeTask]){
                ctx.setStage(1)
            } else {
                if (Object.keys(ctx.responses[activeTask]).length < 1){
                    ctx.setStage(1)
                } else {
                    ctx.setStage(0)
                }
            }
        }
    }, [ctx.stage, ctx.responses])
    return <div className="flex flex-col items-center h-full w-full">
        <div className="flex-1"/>
        {ctx.stage == 0 ? 
        <>
            <h2 className="text-4xl font-bold mb-2">Restart Task?</h2>
            <p className="text-lg opacity-70">This will delete {Object.keys(ctx.responses[activeTask]).length} responses.</p>
            <div className="flex items-center mt-4 gap-3 w-full max-w-[300px]">
                <Button variant={'outline'} className="w-full text-base py-6" onClick={()=>{
                    const copyResponses = {...ctx.responses}
                    copyResponses[ctx.activeTask] = {}
                    ctx.updateResponses(copyResponses)
                    ctx.setStage(1)
                }}>Restart</Button>
                <Button className="w-full text-base py-6" onClick={()=>{
                    ctx.setStage(2)
                }}>View Results</Button>
            </div>
        </>
            
        : ctx.stage == 1 ? 
        <>
            <div className="w-full max-w-[1000px] flex gap-2">
                <div className="w-full flex flex-col items-center justify-center bg-white border rounded-md">
                    <h1 className="text-3xl font-bold">{ctx.taskData.question}</h1>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="min-w-[250px] h-[130px] flex flex-col items-center justify-center bg-white border rounded-md">
                        <h2 className="text-4xl font-bold">{convertedTime}</h2>
                        <p>{ctx.time > 60*60 ? "hours" : ctx.time > 60 ? "minutes" : "seconds"}</p>
                    </div>
                    <div className="min-w-[250px] h-[130px] flex flex-col items-center justify-center bg-white border rounded-md">
                        <h2 className="text-4xl font-bold">{Object.keys(ctx.responses[ctx.activeTask] || []).length}</h2>
                        <p>answers</p>
                    </div>
                </div>
            </div>
            <div className="mt-4 w-full max-w-[1000px] border rounded-md bg-white h-[300px] flex items-center justify-center">
                <p>Waiting for responses..</p>
            </div>
        </>
        : ctx.stage == 2 &&
            <>
                <div className="w-full max-w-[1000px] flex gap-2">
                    <div className="w-full flex flex-col items-center justify-center bg-white border rounded-md">
                        <h1 className="text-2xl font-semibold">{ctx.taskData.question}</h1>
                    </div>
                    <div className="min-w-[150px] h-[65px] flex items-center justify-center bg-white border rounded-md">
                        <h2 className="text-xl font-semibold">{Object.keys(ctx.responses[ctx.activeTask] || []).length} answers</h2>
                    </div>
                </div>
                <div className="mt-4 w-full max-w-[1000px] border rounded-md bg-white h-[60%] flex flex-wrap py-3 px-3">
                    {ctx.responses[ctx.activeTask] && Object.values(ctx.responses[ctx.activeTask]).map((response: any, index: number)=> {
                        return <Tooltip key={index} delayDuration={0}>
                            <TooltipTrigger asChild>
                                <div className="px-3 py-2 bg-[#E7F3F3] rounded-md h-max max-w-[250px] break-words cursor-pointer">
                                    <p>{response}</p>
                                </div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{ctx.users.find((x:any)=> x.id == Object.keys(ctx.responses[ctx.activeTask])[index]) ? ctx.users.find((x:any)=> x.id == Object.keys(ctx.responses[ctx.activeTask])[index]).name : "Unknown"}</p>
                            </TooltipContent>
                        </Tooltip>
                    })}
                </div>
            </>
        }
        <div className="flex-1"/>
    </div>
}