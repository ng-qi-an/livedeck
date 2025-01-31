export default function NotFound(props:{taskName: string | undefined, stage:null | number}){
    return <div className="h-screen w-screen flex items-center flex-col justify-center">
        <h1 className="text-4xl font-bold">Oops..</h1>
        <p className="mt-2 max-w-[500px] text-center">This task is not found. This is shown when the host has navigated to a segment that doesn't exist.</p>
        <p className="text-sm opacity-50 mt-4">Task: {props.taskName || "undefined"} | Stage: {props.stage?.toString()}</p>
    </div>
}