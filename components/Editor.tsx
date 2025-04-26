import { SandpackConsole, SandpackLayout, SandpackPreview, SandpackProvider, SandpackProviderProps, SandpackStack, useActiveCode, useSandpack, useSandpackConsole } from "@codesandbox/sandpack-react";
import { useEffect } from "react";
import { SandpackFileExplorer } from "./editorUI/sandpack-file-explorer";
import FileTabs from "./editorUI/FileTabs";
import SandpackEditor from "./editorUI/SandpackEditor";
import SubmitBox from "./editorUI/SubmitBox";
import { presets } from "@/lib/presets";
import Preview from "./editorUI/Preview";
// import { Console as FeedConsole, Hook, Unhook } from 'console-feed'
// import { Message } from "console-feed/lib/definitions/Console";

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
        <CodeChangeReporter template={props.template || 'static'} onFilesChange={props.onFilesChange} />
        <SandpackStack style={{height: '100%', background: 'transparent'}} className="border border-0">
          <div className="flex flex-col rounded-md overflow-hidden h-full border">
            <FileTabs/>
            <SandpackEditor readOnly={props.readOnly} instructionsEditable={props.instructionsEditable}/>
          </div>
        </SandpackStack>
        <SandpackStack style={{height: '100%', background: 'transparent', minWidth: '30%', maxWidth: '30%', padding: 0}} className="ml-2 border-0">
          <div className="flex flex-col h-full rounded-md border">
            {props.template != 'vanilla' && <Preview/>}
            <SandpackConsole className={props.template != 'vanilla' ? "border-t" : ""} resetOnPreviewRestart={true} showSyntaxError={true} standalone={true} style={{maxHeight: props.template != "vanilla" ? '200px' : "100%", height: '100%'}} />
            {/* <Console/> */}
          </div>
          {props.showSubmit && <SubmitBox readOnly={props.readOnly!} disconnected={props.disconnected} onSubmit={props.onSubmit!} onUnsubmit={props.onUnsubmit!}/>}
        </SandpackStack>
      </SandpackLayout>
    </SandpackProvider>
  </>
}

// function Console(){
//   const { logs, reset } = useSandpackConsole({resetOnPreviewRestart: true, showSyntaxError: true});
//   useEffect(()=>{
//     console.log(logs)
//   }, [logs])
//   // useEffect(() => {
//   //   const hookedConsole = Hook(
//   //     window.console,
//   //     (log) => setLogs((currLogs) => [...currLogs, log]),
//   //     false
//   //   )
//   //   return () => {
//   //     Unhook(hookedConsole)
//   //   }
//   // }, [])
//   //@ts-ignore
//   return <FeedConsole logs={logs} />
// }

function CodeChangeReporter({onFilesChange, template}:{onFilesChange: any, template: string}){
  const { sandpack } = useSandpack()
  const { files } = sandpack;
  useEffect(()=>{
    const copyFiles = {...files}
    try {
      JSON.parse(copyFiles['/package.json'].code)
    } catch (e) {
      console.log("Invalid package.json, repairing!")
      copyFiles['/package.json'].code = presets[template as keyof typeof presets]['files']['/package.json'].code
    }
    onFilesChange(copyFiles)
  }, [files])
  return <></>
}