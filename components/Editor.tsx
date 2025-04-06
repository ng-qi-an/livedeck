import { SandpackConsole, SandpackLayout, SandpackPreview, SandpackProvider, SandpackProviderProps, SandpackStack, useActiveCode, useSandpack } from "@codesandbox/sandpack-react";
import { useEffect } from "react";
//@ts-ignore
import { SandpackFileExplorer } from "./editorUI/sandpack-file-explorer";
import FileTabs from "./editorUI/FileTabs";
import SandpackEditor from "./editorUI/SandpackEditor";
import SubmitBox from "./editorUI/SubmitBox";
import { presets } from "@/lib/presets";
import Preview from "./editorUI/Preview";

type EditorProps = {
  onFilesChange?: any,
  instructionsEditable?: boolean,
  readOnly?: boolean,
  showSubmit?: boolean,
  onSubmit?: (files:any) => void,
  onUnsubmit?: ()=> void,
  setFiles: (files: any) => void,
  darkMode?: boolean,
  disconnected?: boolean,
}

export default function Editor(props:SandpackProviderProps & EditorProps){ 
  useEffect(()=>{
    if(props.files){
      Object.keys(props.files).map(async(file:any)=>{
        //@ts-ignore
        const content = props.files![file].code
        //@ts-ignore
        if (props.files![file].image == true && content === ".imagePlaceholder"){
            //@ts-ignore
            const r = await fetch(`${process.env.NEXT_PUBLIC_API}/images/${props.files![file].imageID}`, {headers: {Authorization: `Bearer ${localStorage.getItem('token')}`}, method: 'GET'})
            const buffer = await r.arrayBuffer();
            const bytes = new Uint8Array(buffer);
            console.log("Image bytes", bytes)
            //@ts-ignore
            props.setFiles({...props.files, [file]: {...props.files![file], code: bytes}})
        }
      })
    }
  }, [props.files]) 
  return <>
    
    <SandpackProvider
      {...props}
      theme={props.darkMode ? 'dark' : 'light'}
      options={{
        experimental_enableServiceWorker: true,
        ...props.options
      }}
      style={{background: 'transparent', height: '100%'}}
      
    >
      <SandpackLayout className={`bg-transparent ${props.darkMode && 'dark'}`} style={{background: 'transparent', gap: 0, border: 'none', height: '100%'}}>
        <SandpackFileExplorer readOnly={props.readOnly!} setFiles={props.setFiles} />
        <CodeChangeReporter onFilesChange={props.onFilesChange} />
        <SandpackStack style={{height: '100%', background: 'transparent'}} className="border border-0">
          <div className="flex flex-col rounded-md overflow-hidden h-full border">
            <FileTabs/>
            <SandpackEditor readOnly={props.readOnly} instructionsEditable={props.instructionsEditable}/>
          </div>
        </SandpackStack>
        <div className="flex flex-col min-w-[30%] max-w-[30%]">
          <SandpackStack style={{height: '100%', background: 'transparent'}} className="ml-2 border-0">
            <div className="flex flex-col rounded-md overflow-hidden h-full border">
              <Preview />
              <SandpackConsole style={{maxHeight: '200px'}} className="border-t" />
            </div>
          </SandpackStack>
          {props.showSubmit && <SubmitBox readOnly={props.readOnly!} disconnected={props.disconnected} onSubmit={props.onSubmit!} onUnsubmit={props.onUnsubmit!}/>}
        </div>
      </SandpackLayout>
    </SandpackProvider>
  </>
}

function CodeChangeReporter({onFilesChange}:{onFilesChange: any}){
  const { sandpack } = useSandpack()
  const { files } = sandpack;
  useEffect(()=>{
    const copyFiles = {...files}
    try {
      JSON.parse(copyFiles['/package.json'].code)
    } catch (e) {
      console.log("Invalid package.json, repairing!")
      copyFiles['/package.json'].code = presets['static']['files']['/package.json'].code
    }
    onFilesChange(copyFiles)
  }, [files])
  return <></>
}