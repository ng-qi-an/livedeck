import { ClassContext } from "@/components/providers"
import { Button } from "@/components/ui/button"
import Icon from "@/components/ui/Icon"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AnimatePresence, motion } from "motion/react"
import { useContext, useEffect, useState } from "react"

export default function UsersList(){
    const ctx = useContext<any>(ClassContext)
    return <AnimatePresence>
        {ctx.socket && <motion.div key={"usersList"} initial={{x: 50, scale: 0.9}} animate={{x: 0, scale: 1}} exit={{x: 300, scale: 0.7}}  className={`h-full ${ctx.showUsersList ? "min-w-[275px]" : 'fixed right-0 top-[65px]'} flex flex-col pr-2 items-end border-l ${ctx.showUsersList ? "pl-4" : 'border-transparent'}`}>
                <h2 className={`flex items-center pt-3 font-medium mb-3 border-b pb-2.5 w-full text-right ${ctx.showUsersList ? ' opacity-100' : 'opacity-0'}`}>Users</h2>
                <AnimatePresence>
                    {ctx.users.map((user:any)=> {
                        const isActive = Object.values(ctx.activeUsers).includes(user.id)
                        return <div key={user.id} className={`${ctx.showUsersList ? `w-full border ${isActive ? 'opacity-100 bg-neutral-900/50' : "opacity-70 bg-background"} px-3 rounded-lg` : "w-[50px] px-2 border-transparent bg-transparent justify-center"} flex items-center gap-2 my-1 transition-all duration-300 ease-out min-h-[48px] max-h-[48px]`}>
                                <img src={user.avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${user.name}`} className={`${ctx.showUsersList ? "min-h-[30px] max-h-[30px] min-w-[30px] border-transparent ml-0" : "min-h-[25px] max-h-[25px] min-w-[25px] hover:min-h-[30px] hover:max-h-[30px] hover:min-w-[30px] ml-5"} border transition-all duration-300 ease-out rounded-full ${isActive ? 'opacity-100' : 'opacity-70 grayscale'}`}/>
                                <p className={`text-sm ml-1 line-clamp-1 text-nowrap w-full ${ctx.showUsersList ? (isActive ? 'opacity-100' : 'opacity-70') : "opacity-0"} transition-all duration-500 ease-out`}>{user.name}</p>
                            </div>
                    })}
                </AnimatePresence>
        </motion.div>}
    </AnimatePresence>
}