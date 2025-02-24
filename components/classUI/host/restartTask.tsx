import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import { useParams } from "next/navigation"
import { useContext } from "react"

export default function RestartTask(){
    const ctx = useContext<any>(ClassContext)
    const { activeTask }:{activeTask: string} = useParams()
    
    return <>
        <h2 className="text-4xl font-bold mb-2">Restart Task?</h2>
        <p className="text-lg opacity-70">This will delete {Object.keys(ctx.responses[activeTask] || {}).length} responses.</p>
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
}