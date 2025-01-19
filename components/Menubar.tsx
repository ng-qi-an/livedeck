'use client';

import { Input } from "@/components/ui/input";
import { usePathname, useRouter } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"

export default function Menubar({title}:{title: string}){
    const router = useRouter()

    return <div className="flex items-center w-full px-7 py-4 justify-center relative">
        <p className="text-xl font-semibold absolute left-7">{title}</p>
        <Input className=" h-[45px] placeholder:text-black/40 px-5 max-w-sm w-full" placeholder="Search for Lessons"/>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className="w-10 h-10 rounded-full absolute right-7 cursor-pointer">
                    <img src="profile.png" className="h-full w-full"/>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10}>
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={()=> router.push('/logout')}>Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    </div>
}