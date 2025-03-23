'use client';

import Menubar from "@/components/Menubar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Icon from "@/components/ui/Icon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function Page() {
    const router = useRouter()
    const [lessons, setLessons] = useState<any[]>([])

    useEffect(()=>{
        (async()=>{
            try {
                const r = await fetch(`${process.env.NEXT_PUBLIC_API}/lessons/get`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                const data = await r.json()
                if (data.status == 'OK'){
                    setLessons(data.data)
                } else {
                    console.error(data)
                }
            } catch (e){
                console.error(`GetAllLessons: [${e}]`)
                toast.error(`GetAllLessons: [${e}]`)
            }
        })();
    }, [])
    return <>
        <Menubar title="Home"/>
        <div className="flex flex-wrap gap-4 w-full max-w-[1000px] mt-6">
            {lessons.map((lesson)=>{
                return <Card key={lesson.id} className="w-[250px] h-[350px] flex flex-col">
                    <img src="/noactive.png" className="w-full h-[150px] object-cover"/>
                    <CardHeader className="border-t border-neutral-300">
                        <CardTitle className="text-xl">{lesson.name}</CardTitle>
                        <CardDescription className="line-clamp-3">{lesson.description}</CardDescription>
                    </CardHeader>
                    <div className="flex-1"/>
                    <CardContent className="pb-4">
                        <Button className="w-full" variant={"outline"} onClick={()=> router.push(`/main/lessons/${lesson.id}`)}>View</Button>
                    </CardContent>
                </Card>
            })}
        </div>
        <Button className="fixed bottom-6 right-8 rounded-lg text-base px-5 z-20" size={"lg"} onClick={()=> router.push('/main/lessons/create')}>
            <Icon icon="note_stack_add" thin/>
            Add Lesson
        </Button>
    </>;
}