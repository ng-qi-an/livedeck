'use client';

import EditorView from "@/components/classUI/client/EditorClient";
import Editor from "@/components/Editor";
import { useState } from "react";

export default function Page(){
    const [files, setFiles] = useState<any>({});
    const [imgSrc, setImgSrc] = useState<string>("");
    return <>
        <img src={imgSrc}/>
        <input id="image" type="file" accept="image/*" onChange={(e)=>{
            if (!e.target.files){
                return;
            }
            const fr = new FileReader();
            fr.onload = () => {
                console.log(fr.result)
                if (fr.result && e.target.files) {
                    setImgSrc(URL.createObjectURL(
                        new Blob([fr.result], { type: e.target.files[0].type } /* (1) */)
                    ));
                    setFiles({
                        ...files,
                        "/public/image.png": {
                            code: new Uint8Array(fr.result as ArrayBuffer)
                        }
                    })
                }
            }
            fr.onerror = (err) => {
                console.error(err)
            }
            fr.readAsArrayBuffer(e.target.files[0]);
        }}/>
        <Editor setFiles={setFiles} className="h-screen" template={"static"} files={files} onFilesChange={(e:any)=>{
            console.log(e)
        }}/>
    </>
}