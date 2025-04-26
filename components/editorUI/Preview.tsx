"use client";

import { SandpackPreview } from "@codesandbox/sandpack-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Icon from "../ui/Icon";
import { Tooltip, TooltipProvider } from "../ui/tooltip";
import { TooltipContent, TooltipTrigger } from "@radix-ui/react-tooltip";

export default function Preview(){
    const [showLargePreview, setShowLargePreview] = useState(false)
    const [reload, setReload] = useState(false)
    return <TooltipProvider>
        <AnimatePresence>
            {showLargePreview &&
                <motion.div key={'previewBackdrop'} initial={{background: 'rgba(0, 0, 0, 0)'}} animate={{background: 'rgba(0, 0, 0, 0.5)'}} exit={{background: "rgba(0, 0, 0, 0)"}} className={`fixed top-0 left-0 w-screen h-screen flex items-center z-[50] justify-center`} onClick={()=> {
                    setShowLargePreview(false)
                }} >
                    <motion.div layoutId={"editorPreview"} key={'editorPreview'} className="flex flex-col rounded-md bg-popover w-screen h-screen" onClick={(e)=>{
                        e.stopPropagation()
                    }}>
                        <div className="h-full w-full">
                            <SandpackPreview style={{height: '100%', width: '100%'}} showNavigator showOpenInCodeSandbox={false} actionsChildren={
                                <>
                                    <button onClick={() => setShowLargePreview(false)} className="rounded-full border h-[40px] w-[40px] mr-2 mb-2 hover:scale-90 transition-all active:scale-75 bg-white dark:bg-popover">
                                        <Icon icon="collapse_content" className="text-xl"/>
                                    </button>
                                </>
                                } 
                            />
                        </div>
                    </motion.div>
                </motion.div>
            }
                {!showLargePreview && !reload && <motion.div className="w-full h-full" layoutId="editorPreview">
                    <SandpackPreview style={{height: '100%', width: '100%'}} showNavigator showOpenInCodeSandbox={false} actionsChildren={
                        <>
                            <button onClick={() => {
                                setReload(true)
                                setInterval(()=>{
                                    setReload(false)
                                })
                            }} className="rounded-full border h-[30px] w-[30px] hover:scale-110 transition-all active:scale-90 bg-white dark:bg-popover">
                                <Icon icon="refresh" className="text-xs"/>
                            </button>
                            <button onClick={() => setShowLargePreview(true)} className="rounded-full border h-[30px] w-[30px] mr-2 hover:scale-110 transition-all active:scale-90 bg-white dark:bg-popover">
                                <Icon icon="open_in_full" className="text-xs"/>
                            </button>
                            
                        </>
                    } />
                </motion.div>}
            
        </AnimatePresence>
    </TooltipProvider>
}