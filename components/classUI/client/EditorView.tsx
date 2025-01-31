import Editor from "@/components/Editor";

export default function EditorView(){
    return <div className="h-screen w-screen p-2">
        <Editor className="h-screen" onFilesChange={(e:any)=>{
            console.log(e)
        }}/>
    </div>
}