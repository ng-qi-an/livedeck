import { ClassContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/Icon";
import { Check } from "lucide-react";
import { useParams } from "next/navigation";
import { useContext, useEffect } from "react";

export default function MCQHost(){
    const ctx = useContext<any>(ClassContext)
    const { activeTask }:{activeTask: string} = useParams()
    const optionColors = ["bg-red-600", "bg-blue-600", "bg-amber-600", "bg-emerald-600"]
    const optionColorsTransparent = ["bg-red-600/90", "bg-blue-600/90", "bg-amber-600/90", "bg-emerald-600/90"]

    // useEffect(()=>{
    //     if (ctx.stage == -1){
    //         if (!ctx.responses[activeTask]){
    //             ctx.setStage(1)
    //         } else {
    //             if (Object.keys(ctx.responses[activeTask]).length < 1){
    //                 ctx.setStage(1)
    //             } else {
    //                 ctx.setStage(0)
    //             }
    //         }
    //     }
    // }, [ctx.stage, ctx.responses])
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
                        <h2 className="text-4xl font-bold">{ctx.time}</h2>
                        <p>seconds</p>
                    </div>
                    <div className="min-w-[250px] h-[130px] flex flex-col items-center justify-center bg-white border rounded-md">
                        <h2 className="text-4xl font-bold">{Object.keys(ctx.responses[ctx.activeTask] || []).length}</h2>
                        <p>answers</p>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4 w-full max-w-[1000px]">
                {ctx.taskData.options.map((option:any, index:number)=> {
                    return option.content && <div key={index} className={`flex flex-col px-8 justify-center h-[75px] w-full ${optionColorsTransparent[index]} text-white rounded-md`}>
                        <p className="font-medium text-xl">{option.content}</p>
                    </div>
                })}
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
                <div className=" mt-4 flex gap-4 h-[280px]  px-12 items-end">
                    {ctx.taskData.options.map((option:any, index:number)=> {
                       return option.content && <div key={index} className="flex flex-col items-center h-full justify-end">
                            <p className="text-3xl font-bold mb-1.5 mt-3 flex items-center gap-1">{ctx.responses[ctx.activeTask] ? Object.values(ctx.responses[ctx.activeTask]).filter((x:any)=> x == option.id).length : 0}</p>
                            <div className={`w-[85px] min-h-[10px] ${optionColors[index]} rounded-t-md`} style={{height: `${ctx.responses[ctx.activeTask] ? ((Object.values(ctx.responses[ctx.activeTask]).filter((x: any)=> x == option.id).length / Object.keys(ctx.responses[ctx.activeTask]).length) * 100) : "0"}%`, opacity: ctx.taskData.answers.includes(index) ? 1 : 0.5}}/>                    
                        </div>
                    })}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 w-full max-w-[1000px]">
                    {ctx.taskData.options.map((option:any, index:number)=> {
                        return option.content && <div key={index} className={`flex px-8 items-center gap-2 h-[75px] w-full ${optionColorsTransparent[index]} text-white rounded-md`} style={{opacity: ctx.taskData.answers.includes(index) ? '1' : '0.5'}}>
                            <p className="font-medium text-xl">{option.content}</p>
                            {ctx.taskData.answers.includes(index) && <Check strokeWidth={'5px'} className="ml-auto"/>}
                        </div>
                    })}
                </div>
            </>
        }
        <div className="flex-1"/>
    </div>
}