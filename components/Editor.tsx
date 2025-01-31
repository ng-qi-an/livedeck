import { Sandpack, SandpackCodeEditor, SandpackConsole, SandpackLayout, SandpackPreview, SandpackProvider, SandpackProviderProps, SandpackStack, useActiveCode, useSandpack } from "@codesandbox/sandpack-react";
import { useEffect } from "react";
//@ts-ignore
import { SandpackFileExplorer } from 'sandpack-file-explorer';
import FileExplorer from "./editorUI/FileExplorer";

type EditorProps = {
  onFilesChange?: any,
}

export default function Editor(props:SandpackProviderProps & EditorProps){  
  return (
    <SandpackProvider
      {...props}
      
    >
      <SandpackLayout className="bg-transparent">
        <FileExplorer/>
        <SandpackFileExplorer />
        <CodeChangeReporter onFilesChange={props.onFilesChange} />
        <SandpackCodeEditor style={{height: '85vh'}} className="h-full" closableTabs showTabs />
        <SandpackStack style={{height: '85vh'}}>
          <SandpackPreview style={{height: '65vh'}} showNavigator showOpenInCodeSandbox={false} />
          <SandpackConsole style={{height: '20vh'}}/>
        </SandpackStack>
      </SandpackLayout>
    </SandpackProvider>
  )  
}

function CodeChangeReporter({onFilesChange}:{onFilesChange: any}){
  const { sandpack } = useSandpack()
  const { files } = sandpack;
  useEffect(()=>{
    onFilesChange(files)
  }, [files])
  return <></>
}