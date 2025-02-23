import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import { DialogContent, Dialog, DialogHeader, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import {  } from "@radix-ui/react-dialog"
import { useContext } from "react"
  

export default function RestartTaskAlert(props:{taskToRestart:string | null, changeTask:Function}){
    const ctx = useContext<any>(ClassContext)
    return <Dialog open={props.taskToRestart != null} onOpenChange={(open:boolean)=>{if (!open) props.changeTask(false)}}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Restart task?</DialogTitle>
                <DialogDescription>
                    This will delete {Object.keys(ctx.responses[props.taskToRestart!] || {}).length} responses permernantly!
                </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex flex-row">
                <Button variant={'outline'} onClick={()=>{
                    props.changeTask(false)
                }}>Cancel</Button>
                <Button variant={'outline'} onClick={()=>{
                    props.changeTask(true, true)
                }}>Restart</Button>
                <Button variant={'default'} onClick={()=>{
                    props.changeTask(true, false)
                }}>View Results</Button>
            </DialogFooter>
        </DialogContent>
  </Dialog>
}