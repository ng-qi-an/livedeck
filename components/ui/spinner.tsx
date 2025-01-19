import { cn } from "@/lib/utils";
import Icon from "./Icon";

export default function Spinner(props:{className?:string}) {
    return <Icon className={cn("animate-spin text-base", props.className)} icon="progress_activity" />
}