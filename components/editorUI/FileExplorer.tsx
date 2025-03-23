import { useSandpack, useSandpackNavigation } from "@codesandbox/sandpack-react";
import Icon from "../ui/Icon";
import { Button } from "../ui/button";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider } from "../ui/tooltip";
import { TooltipTrigger } from "@radix-ui/react-tooltip";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
  } from "@/components/ui/accordion"
  
export default function FileExplorer(){
    const {sandpack} = useSandpack()
    const [creating, setCreating] = useState(0) // 0 - None, 1 - File, 2 - Folder
    const [createFileName, setCreateFileName] = useState("")
    const [activeDirectory, setActiveDirectory] = useState(['/'])
    
    function Directory({pathName}:{pathName: string}){
        return <>
            <div onClick={()=> activeDirectory[activeDirectory.length - 1] == pathName ? setActiveDirectory((old)=> old.filter((x)=> x!=pathName)) : setActiveDirectory((old)=> [...old, pathName])} className={`flex items-center px-3 py-2 w-full ${activeDirectory[activeDirectory.length - 1] == pathName ? "bg-[#E7F3F3]" : "hover:bg-secondary"} rounded-md cursor-pointer`}>
                <Icon icon="folder" className="text-[14px] mt-[1px] mr-1"/>
                <p className="text-[14px] font-medium">{pathName.replace(/^\//, "")}</p>
            </div>
            {activeDirectory[activeDirectory.length - 1] == pathName && <div className="ml-3">
                {Object.keys(sandpack.files).map((pathName)=> {
                    if (!pathName.startsWith(activeDirectory.join(""))) return null
                    return pathName.endsWith("/") ? 
                    <Directory key={pathName} pathName={pathName}/>
                    : <FileItem key={pathName} pathName={pathName}/>
                })}
            </div>}
        </>
    }
    function FileItem({pathName}:{pathName: string}){
        return <div onClick={()=> sandpack.setActiveFile(pathName)} className={`flex items-center px-3 py-2 w-full ${sandpack.activeFile == pathName ? "bg-[#E7F3F3] dark:bg-primary" : "hover:bg-secondary"} rounded-md cursor-pointer`}>
            <Icon icon="code" className="text-[14px] mt-[1px] mr-1"/>
            <p className="text-[14px] font-medium">{pathName.replace(/^\//, "")}</p>
        </div>
    }
    return <div className="rounded-md border p-3 px-1.5 bg-white dark:bg-popover mr-2 min-w-[200px] max-w-[200px]">
        <div className="flex items-center">
            <p className="text-lg font-medium px-3">Files</p>
            <div className="flex-1"/>
            <Button onClick={()=> setCreating(1)} variant={'ghost'} className="h-[25px] w-[25px] mr-0.5 p-0">
                <Icon className="text-[17px] opacity-50" icon="note_add"/>
            </Button>
            <Button onClick={()=> setCreating(2)} variant={'ghost'} className="h-[25px] w-[25px] p-0 mr-2">
                <Icon className="text-[17px] opacity-50" icon="create_new_folder"/>
            </Button>
        </div>
        <div className="flex flex-col gap-1 mt-1">
            {Object.keys(sandpack.files).map((pathName)=>{
                return pathName.endsWith("/") ? <Directory key={pathName} pathName={pathName}/>
              : <FileItem key={pathName} pathName={pathName}/>
            })}
            {creating > 0 && 
            <TooltipProvider>
                <Tooltip open={Object.keys(sandpack.files).includes("/"+createFileName)}>
                    <TooltipTrigger asChild>
                        <form onSubmit={()=>{
                            if (!Object.keys(sandpack.files).includes("/"+createFileName)){
                                if (creating == 1){
                                    sandpack.addFile("/"+createFileName, `// ${createFileName}`)
                                    sandpack.setActiveFile("/"+createFileName)
                                } else {
                                    sandpack.addFile("/"+createFileName+"/", "")
                                }
                                setCreating(0)
                                setCreateFileName("")
                            }
                        }} className={`flex items-center px-3 py-2 w-full bg-secondary rounded-md`}>
                            <Icon icon={creating == 1 ? "code" : 'folder'} className="text-[14px] mt-[1px] mr-1"/>
                            
                                        <input type="text" autoFocus onBlur={()=> {setCreating(0); setCreateFileName("")}} className="text-[14px] font-medium w-full bg-transparent outline-none" placeholder={creating == 1 ? "New File" : "New Folder"} value={createFileName} onChange={(e)=>{
                                            setCreateFileName(e.target.value)
                                        }}/>
                        </form>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" sideOffset={0} align="center" className="w-[186px] bg-destructive">
                        <p className="text-white">File name already exists!</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>}
        </div>
    </div>
}