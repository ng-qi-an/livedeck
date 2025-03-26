import { useSandpack } from "@codesandbox/sandpack-react"
import { Button } from "../ui/button"

export default function SubmitBox(props:{onSubmit: (files:any) => void, readOnly: boolean, disconnected?:boolean}){
    const { sandpack } = useSandpack()
    return <div className="rounded-md bg-white flex flex-col lg:flex-row items-center border ml-2 mt-2 px-4 py-3">
        <div className="flex flex-col mr-1">
            <p className="text-base font-semibold">{props.readOnly ? "Submitted to host" : props.disconnected ? "Reconnecting to server.." : "I'm done!"}</p>
            <p className="text-sm opacity-70">{props.readOnly ? "You can no longer edit your code." : props.disconnected ? "The host or you may have been disconnected. Do not leave." : "Submit your work before the time ends."}</p>
        </div>
        <Button disabled={props.readOnly || props.disconnected} variant={props.readOnly ? 'outline' : 'default'} className="ml-auto" onClick={(e)=>{
            if (props.readOnly || props.disconnected) return;
            e.stopPropagation()
            props.onSubmit(sandpack.files)
        }}>Submit</Button>
    </div>
}