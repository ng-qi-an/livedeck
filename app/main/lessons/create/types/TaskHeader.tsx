import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import Icon from "@/components/ui/Icon"
import { PopoverClose } from "@radix-ui/react-popover"

export default function TaskHeader({selectedTask, setSelectedTask, tasks, setTasks}:{selectedTask:number, setSelectedTask: any, tasks: any[], setTasks: any}){
    const [selectedTaskTimeLimit, setSelectedTaskTimeLimit] = useState<number>(120)
    const [timeLimitField, setTimeLimitField] = useState<string>("0200")
    const [timeLimitOpen, setTimeLimitOpen] = useState<boolean>(false)
    
    useEffect(()=>{
        setSelectedTaskTimeLimit(tasks[selectedTask].timeLimit || 120)
        if (tasks[selectedTask].timeLimit){
            setTimeLimitField(`${Math.floor(tasks[selectedTask].timeLimit / 60).toLocaleString('en-US', {minimumIntegerDigits: 2, useGrouping:false})}${Math.floor(tasks[selectedTask].timeLimit % 60).toLocaleString('en-US', {minimumIntegerDigits: 2, useGrouping:false})}`)
        } else {
            setTimeLimitField("0200")
            const copytasks = [...tasks]
            copytasks[selectedTask].timeLimit = 120
            setTasks(copytasks)
        }
    }, [])
    return <>
        <Button className="px-0 min-w-[40px] mr-1" variant={"ghost"} onClick={()=> setSelectedTask(-1)}>
            <Icon icon="arrow_back_ios_new" className="text-base"/>
        </Button>
        <h1 className="text-2xl font-semibold min-w-max">Task {selectedTask + 1} - </h1>
        <input className="text-2xl font-semibold ml-1 w-full border-none outline-none" value={tasks[selectedTask].name} onChange={(e)=> {
            const x = [...tasks]
            x[selectedTask].name = e.target.value
            setTasks(x)
        }}/>
        <Popover>
            <PopoverTrigger asChild>                    
                <Button variant={'outline'} className="h-[32px] w-[32px] px-3 mr-2" disabled={tasks.length < 2}><Icon icon="delete" className="text-base"/></Button>                        
            </PopoverTrigger>
            <PopoverContent className="flex flex-col w-max text-center">
                <h3 className="text-base font-semibold">Are you sure?</h3>
                <p className="text-sm opacity-70">This is irreversible!</p>
                <Button onClick={()=>{
                    if (tasks.length > 1 && selectedTask > 0){
                        const copytasks = [...tasks]
                        copytasks.splice(selectedTask, 1)
                        setTasks(copytasks)
                        setSelectedTask(selectedTask - 1)
                    } else if (tasks.length > 1 && selectedTask == 0) {
                        const copytasks = [...tasks]
                        copytasks.splice(selectedTask, 1)
                        setSelectedTask(-1)
                        setTasks(copytasks)
                        setTimeout(()=>{
                            setSelectedTask(0)
                        })
                    }
                }} variant={"destructive"} className="mt-3 w-[200px]" size={"sm"}>Delete</Button>
                <PopoverClose asChild>
                    <Button variant={"outline"} className="mt-1 w-[200px]" size={'sm'}>Cancel</Button>
                </PopoverClose>
            </PopoverContent>
        </Popover>
        <Popover open={timeLimitOpen} onOpenChange={(open)=> {
            if (!open){
                console.log(timeLimitField)
                if (timeLimitField.split("").length < 4){
                    setTimeLimitOpen(true)
                } else {
                    const parts = timeLimitField.split("")
                    const minutes = Number(`${parts[0]}${parts[1]}`) * 60
                    const seconds = Number(`${parts[2]}${parts[3]}`)
                    if (seconds > 59){
                        setTimeLimitOpen(true)
                    } else if ((minutes + seconds) < 1){
                        setTimeLimitOpen(true)
                    } else {
                        setSelectedTaskTimeLimit(minutes + seconds)
                        const copytasks = [...tasks]
                        copytasks[selectedTask].timeLimit = minutes + seconds
                        setTimeLimitOpen(false)
                    }
                }
            } else {
                setTimeLimitOpen(true)
            }
        }}>
            <PopoverTrigger asChild>                    
                <Button variant={'outline'} className="h-[32px] px-3"><Icon icon="timer" className="text-base"/>{selectedTaskTimeLimit > 59 ? `${Math.round(selectedTaskTimeLimit / 60)} mins` : `${selectedTaskTimeLimit} s`} </Button>                        
            </PopoverTrigger>
            <PopoverContent className="flex flex-col w-max">
                <InputOTP maxLength={4} className="w-max" value={timeLimitField} onChange={(value)=>{
                    setTimeLimitField(value)
                }}>
                    <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                    </InputOTPGroup>
                    {/* <InputOTPSeparator/> */}
                    <InputOTPGroup>
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                    </InputOTPGroup>
                </InputOTP>
                <div className="w-full flex justify-between mt-1">
                    <p className="w-[80px] text-center text-sm">
                        minutes
                    </p>
                    <p className="w-[80px] text-center text-sm">
                        seconds
                    </p>
                </div>
            </PopoverContent>
        </Popover>
    </>
}