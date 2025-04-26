'use client';

import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { useContext } from "react";
import { DashboardContext } from "./providers";
import { toast } from "sonner";

export default function Menubar({title}:{title: string}){
    const router = useRouter()
    const ctx = useContext(DashboardContext)

    return <div className="flex items-center w-full px-7 py-4 justify-center relative">
        <p className="text-xl font-semibold absolute left-7">{title}</p>
        <Input className=" h-[45px] placeholder:text-black/40 px-5 max-w-sm w-full" placeholder="Search for Lessons"/>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className="w-10 h-10 rounded-full absolute right-7 cursor-pointer">
                    <img src={ctx.user.avatar} className="h-full w-full rounded-full"/>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10}>
                <DropdownMenuLabel>{ctx.user.name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={async ()=>{
                    try {
                        const r = await fetch(`${process.env.NEXT_PUBLIC_API}/admin/killClass`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                        const data = await r.json()
                        if (data.status != 'OK'){
                            toast.error("Could not kill class")
                        } else {
                            toast.success("Class killed")
                        }
                    } catch (e) {
                        console.error(`VerifyingUser: [${e}]`)
                        toast.error(`VerifyingUser: [${e}]`)
                    }
                }}>
                    Kill Class
                </DropdownMenuItem>
                <DropdownMenuItem onClick={()=> router.push('/logout')}>Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    </div>
}