import { SandpackCodeEditor, useActiveCode, useSandpack } from "@codesandbox/sandpack-react"
import Tiptap from "../Tiptap";

export default function SandpackEditor(props:{instructionsEditable?:boolean, readOnly?:boolean}){
    const { sandpack } = useSandpack()
    const { code, updateCode } = useActiveCode();
    return sandpack.activeFile == '/Instructions' ? 
    <div className="p-2 h-full">
        {props.instructionsEditable ? <Tiptap className="h-full w-full" content={code} onChange={({editor}:{editor:any})=>{
            updateCode(editor.getHTML(), false)
        }}/> : <div dangerouslySetInnerHTML={{__html: code}} className="h-full w-full px-3 prose"/>}
    </div>
    //@ts-ignore
    : sandpack.files[sandpack.activeFile] ? (sandpack.files[sandpack.activeFile]['image'] ? <img src={URL.createObjectURL(new Blob([code], {type: sandpack.files[sandpack.activeFile]['imageType']}))}/> : <SandpackCodeEditor style={{height: '100%'}} className="h-full" showTabs={false} readOnly={props.readOnly} />) : <></>
}