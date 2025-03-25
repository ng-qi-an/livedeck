import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import Spinner from "../ui/spinner"
  
export default function Disconnected(props:{isOpen: boolean, setIsOpen:Function}){
    return <Dialog open={props.isOpen}>
        {/*@ts-ignore*/}
        <DialogContent disableclosebutton={true} className="flex flex-col items-center">
            <img src="/moon.png" className="w-full"/>
            <DialogHeader className="flex flex-col items-center">
                <DialogTitle>Reconnecting, DO NOT LEAVE!</DialogTitle>
                <DialogDescription className="text-center">
                    Your connection to the server has been disrupted. Please do not leave the page while we attempt to reconnect you.
                </DialogDescription>
            </DialogHeader>
            <Spinner className="text-2xl"/>
        </DialogContent>
    </Dialog>
}