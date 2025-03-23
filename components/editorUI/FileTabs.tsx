import { useSandpack } from "@codesandbox/sandpack-react"
import Icon from "../ui/Icon"
import { ScrollArea, ScrollBar } from "../ui/scroll-area"

export default function FileTabs(){
    const { sandpack } = useSandpack()
    
    return <ScrollArea className="h-[37px] w-full">
        <div className="flex flex-row h-[35px] dark:bg-popover bg-white border-b">
            {sandpack.visibleFiles.map((file, index)=> {
                return <div key={index} className={`h-full cursor-pointer flex items-center pl-2 group ${sandpack.visibleFiles.length <= 1 ? "pr-3" : 'pr-1.5'} border-t border-r border-r-border ${sandpack.activeFile == file ? "border-primary" : "border-transparent"}`} onClick={()=> sandpack.setActiveFile(file)}>
                    <Icon icon={file == '/Instructions' ? 'sort' : 'draft'} className={`text-sm mr-1 ${sandpack.activeFile == file ? 'opacity-100' : "opacity-70"}`} />
                    <p className={`text-[13.5px] font-medium ${sandpack.activeFile == file ? 'opacity-100' : "opacity-70"}`}>{file.replace(/^\//, "")}</p>
                    <button onClick={(e)=>{
                        e.stopPropagation()
                        sandpack.setActiveFile(sandpack.visibleFiles[index - 1] || sandpack.visibleFiles[index + 1] || "")
                        sandpack.closeFile(file)
                    }}>
                        <Icon icon="close" className={`text-[13.5px] mt-0.5 ml-1 ${sandpack.activeFile != file ? 'opacity-0 group-hover:opacity-70' : 'opacity-100'} ${sandpack.visibleFiles.length <= 1 ? 'hidden' : 'block' }`}/>
                    </button>
                </div>
            })}
        </div>
        <ScrollBar orientation="horizontal" className="h-[7px]"/>
    </ScrollArea>
}