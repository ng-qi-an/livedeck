"use client";

import { useState } from "react";

export default function Page(){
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
            }
        }
        fr.onerror = (err) => {
            console.error(err)
        }
        fr.readAsArrayBuffer(e.target.files[0]);
    }}/>
    </>
}