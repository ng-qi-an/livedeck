'use client';

import Editor from "@/components/Editor";
import { presets } from "@/lib/presets";
import { useState } from "react";

export default function Page(){
    const [files, setFiles] = useState<any>(presets['static'].files);
    return <>
        <div className="h-screen w-screen bg-muted p-2">
            <Editor setFiles={setFiles} className="h-screen" template={"static"} files={files} onFilesChange={(e:any)=>{
                
            }}/>
        </div>
    </>
}