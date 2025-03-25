'use client';

import { DashboardContext } from "@/components/providers";
import Icon from "@/components/ui/Icon";
import { usePathname, useRouter } from "next/navigation";
import path from "path";
import { useEffect, useState } from "react";
import { toast } from "sonner";
  
export default function MainLayout({children}:{children: any}){
    const pathname = usePathname()
    const [loaded, setLoaded] = useState(false)
    const [user, setUser] = useState<any>({})
    const links = [
        {
            name: "Home",
            icon: "home",
            href: "/main"
        },
        {
            name: "Classes",
            icon: "school",
            href: "/main/classes"
        },
        {
            name: "Users",
            icon: "group",
            href: "/main/users"
        },
    ]
    const router = useRouter()
    useEffect(()=>{
        (async()=>{
            try {
                const r = await fetch(`${process.env.NEXT_PUBLIC_API}/verify`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                const data = await r.json()
                if (data.status != 'OK'){
                    localStorage.removeItem("token")
                    router.replace('/auth')
                } else {
                    if (data.data.rank < 2){
                        router.replace('/join')
                    } else {
                        setUser(data.data)
                        setLoaded(true)
                    }
                }
            } catch (e) {
                console.error(`VerifyingUser: [${e}]`)
                toast.error(`VerifyingUser: [${e}]`)
            }
        })();
    }, [])
    return loaded && 
    <DashboardContext.Provider value={{user}}>
        <div className="w-full h-screen flex bg-[#E7F3F3]">
            {links.find((x)=> x.href == pathname) && 
                <div className="h-full min-w-[250px] flex flex-col items-center">
                    <p className="text-3xl font-bold my-14"><span className="text-primary">Live</span>deck</p>
                    {links.map((link)=>{
                        return <div key={link.href} className="cursor-pointer flex items-center w-full h-max pl-4 mb-4" onClick={()=> router.push(link.href)}>
                            <div className={`w-10 h-10 ${link.href == pathname ? "bg-primary" : "bg-black/5"} rounded-md flex items-center justify-center transition-all`}>
                                <Icon icon={link.icon} filled className={`transition-all ${link.href == pathname ? "text-primary-foreground" : "text-foreground"}`}/>
                            </div>
                            <p className="ml-3 font-medium">{link.name}</p>
                            <div className="flex-1"/>
                            <div className={`h-[90%] bg-primary w-2 rounded-l-2xl transition-all ${link.href == pathname ? "translate-x-0" : "translate-x-2" }`}/>
                        </div>
                    })}
                </div>
            }
        <div className={`w-full overflow-auto h-full ${links.find((x)=> x.href == pathname) && "rounded-l-2xl"} bg-white z-10 flex flex-col items-center`}>
                {children}
            </div>
        </div>
    </DashboardContext.Provider>
}