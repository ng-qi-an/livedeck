import { ClassContext } from "@/components/providers"
import { usePathname, useRouter } from "next/navigation"
import { KeyboardEventHandler, useContext, useEffect, useRef, useState } from "react"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/components/ui/command"
import { AnimatePresence, motion } from "motion/react"
import Icon from "@/components/ui/Icon"
import { Button } from "@/components/ui/button"

export default function CommandBox(){
    const ctx = useContext<any>(ClassContext)
    const router = useRouter()
    const pathname = usePathname()

    const inputRef = useRef<HTMLInputElement>(null)
    
    const [value, setValue] = useState("")
    const [pages, setPages] = useState<string[]>([])
    const page:string = pages[pages.length - 1] || "index"
    const [scale, setScale] = useState(1)
    const [autofocus, setAutofocus] = useState(false)

    function constructTrackUsers(users: any[], activeUsers: any){
        const copyTrackUsers:any = {}
        users.map((user:any)=> {
            if (Object.values(activeUsers).includes(user.id)){
                if (!copyTrackUsers["Active"]){
                    copyTrackUsers["Active"] = []
                }
                copyTrackUsers["Active"].push({
                    icon: "",
                    name: user.name,
                    image: user.avatar,
                    onSelect: ()=>{
                        router.push(`/arcus/track/${user.id}`)
                        ctx.setCommandOpen(false)
                    }
                })
            } else {
                if (!copyTrackUsers["Others"]){
                    copyTrackUsers["Others"] = []
                }
                copyTrackUsers["Others"].push({
                    icon: "",
                    name: user.name,
                    image: user.avatar,
                    onSelect: ()=>{
                        router.push(`/arcus/track/${user.id}`)
                        ctx.setCommandOpen(false)
                    }                
                })
            }
        })
        return copyTrackUsers
    }
    const commandPages:any = {
        "index": {
            "Navigation" : [
                {
                    icon: "home",
                    name: "Home",
                    onSelect: ()=>{
                        router.push('/arcus')
                        ctx.setCommandOpen(false)
                    },
                },
                {
                    icon: "space_dashboard",
                    name: "Dashboard",
                    onSelect: ()=>{
                        router.push('/arcus/dashboard')
                        ctx.setCommandOpen(false)
                    },
                },
            ],
            "Tasks": [
                {
                    icon: "list_alt",
                    name: "Toggle tasks",
                    onSelect: ()=>{
                        ctx.setCommandOpen(false)
                        ctx.setShowTaskList(!ctx.showTaskList)
                    },
                },
                {
                    icon: "arrow_forward",
                    name: "Next task",
                    onSelect: ()=>{
    
                    },
                },
                {
                    icon: "arrow_back",
                    name: "Previous task",
                    onSelect: ()=>{
    
                    },
                }
            ],
            "Users": [
                {
                    icon: 'group',
                    name: "Toggle users",
                    onSelect: ()=>{
                        ctx.setCommandOpen(false)
                        ctx.setShowUsersList(!ctx.showUsersList)
                    },
                },
                {
                    icon: "frame_person",
                    name: "Track user",
                    onSelect: ()=>{
                        setPages([...pages, "Track user"])
                        animateCommandBox()
                    },
                },
                {
                    icon: "person_remove",
                    name: "Kick user",
                    onSelect: ()=>{
                        setPages([...pages, "Kick user"])
                        animateCommandBox()
                    },
                }
            ],
            "Class": [
                {
                    icon: "logout",
                    name: "End class",
                    onSelect: ()=>{
    
                    },
                }
            ]
        },
        "Track user": constructTrackUsers,
    }
    
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "/") {
                e.preventDefault()
                console.log("e")
                inputRef.current?.focus()
            }
        }
        document.addEventListener("keydown", down)
        return () => document.removeEventListener("keydown", down)
    }, [])
    const keyDown: KeyboardEventHandler = (e:any) => {
        if ((e.key === 'Escape' && value) || (e.key === 'Backspace' && !value && pages.length > 0)) {
            e.preventDefault()
            setPages((pages) => pages.slice(0, -1))
            animateCommandBox()
        }
    }

    function animateCommandBox(){
        setScale(0.95)
        setTimeout(()=>{
            setScale(1)
        }, 40)
    }

    return <div className="flex items-center max-w-[650px] fixed bottom-0 z-10" style={{width: 'calc(100% - 20px)'}}>
        <div className="flex items-center justify-center h-[46px] min-w-16 bg-popover border rounded-md text-sm mr-2">
            {ctx.time}s
        </div>
        <motion.div animate={{scale: scale}} key={"commandWrapper"+page} className={`relative h-max w-full overflow-visible rounded-lg border mt-4 mb-4`}>
            <Command onKeyDown={keyDown} className="w-full max-w-[650px]">
                <AnimatePresence>
                    {ctx.commandOpen && 
                    <motion.div key={page} className="absolute bottom-[53px] z-20 w-full max-w-[650px] h-max bg-popover rounded-lg border" initial={{opacity: 0, scale: 0.99, y: 5}} animate={{opacity: 1, scale: 1, y: 0}}>
                        <CommandList onClick={(e)=> e.stopPropagation()}>
                            <CommandEmpty>No results found.</CommandEmpty>
                            {commandPages[page] && Object.keys((typeof commandPages[page] == "object" ? commandPages[page] : typeof commandPages[page] == 'function' ? commandPages[page](ctx.users, ctx.activeUsers) : {})).map((group)=>{
                                return <div key={'wrapper-'+group}>
                                    <CommandGroup key={group} heading={group}>
                                        {(typeof commandPages[page] == "object" ? commandPages[page] : typeof commandPages[page] == 'function' ? commandPages[page](ctx.users, ctx.activeUsers) : {})[group].map((item:any)=>{
                                            return <CommandItem key={item.name} onSelect={()=> {
                                                setValue("")
                                                item.onSelect()
                                            }}>
                                                {item.icon ? 
                                                    <Icon icon={item.icon} thinner className="text-[22px]"/> 
                                                : item.image &&
                                                    <img src={item.image} className="w-[22px] h-[22px] rounded-full"/>
                                                }
                                                {item.name}
                                            </CommandItem>
                                        })}
                                    </CommandGroup>
                                <CommandSeparator/>
                                </div>
                            })}
                        </CommandList>
                    </motion.div>
                    }
                </AnimatePresence>
                <CommandInput autoFocus={autofocus} currentPage={page == 'index' ? "" : page} ref={inputRef} value={value} onValueChange={(x)=>{
                    ctx.setCommandOpen(true)
                    setAutofocus(true)
                    setValue(x)
                }} onFocus={()=> ctx.setCommandOpen(true)} onClick={(e)=> e.stopPropagation()} className={`text-sm transition-all ease-in-out duration-300`} placeholder="Press '/' to search" />
            </Command>
        </motion.div>
        <Button size={'icon'} className="min-w-[46px] ml-2 bg-popover border h-[46px]" variant={'secondary'}>
            <Icon icon="arrow_back" className="text-xl"/>
        </Button>
        <Button onClick={()=>{
            ctx.socket.emit("hostEndClass", {token: localStorage.getItem("token")})
        }} size={'icon'} className="min-w-[46px] ml-1.5 bg-popover border h-[46px]" variant={'secondary'}>
            <Icon icon="stop" className="text-xl" filled/>
        </Button>
        <Button size={'icon'} className="min-w-[46px] ml-1.5 h-[46px]">
            <Icon icon="arrow_forward" className="text-xl"/>
        </Button>
    </div>
}