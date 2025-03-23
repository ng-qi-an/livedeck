'use client'
import { Button } from "@/components/ui/button"
import { useEffect } from "react"

 // Error boundaries must be Client Components
 
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
    useEffect(()=>{
        console.error(error)
    }, [])
  return (
    // global-error must include html and body tags
    <html>
      <body className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-3xl font-bold">Something went wrong!</h2>
        <p className="text-zinc-500 text-lg">An error occured somewhere in the page</p>
        <div className="flex items-center max-w-[500px] mt-3 gap-2">
            <Button onClick={() => reset()} variant={"outline"} className="w-full">Try again</Button>
            <Button onClick={() => window.location.reload()} variant={"ghost"} className="w-full">Refresh</Button>
        </div>
      </body>
    </html>
  )
}