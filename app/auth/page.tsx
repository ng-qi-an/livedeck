'use client';

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Icon from "@/components/ui/Icon";
import { useGoogleLogin } from "@react-oauth/google"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"


export default function Login(){
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    useEffect(()=>{
        if (localStorage.getItem("token")){
            router.replace('/main')
        }
    }, [])

    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setLoading(true)
            const r = await fetch(`${process.env.NEXT_PUBLIC_API}/login?token=${tokenResponse.access_token}`)
            const data = await r.json()
            if (data.status == 'OK'){
                localStorage.setItem("token", data.token)
                router.push('/main')
            } else {
                console.error(data)
            }
            setLoading(false)
        },
        onError: errorResponse => console.log(errorResponse),
    });
    return <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
        <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
            <CardTitle className="text-xl">LiveDeck</CardTitle>
            <CardDescription>
                Login with your google account
            </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
                <Button loading={loading} replaceContent variant="default" className="w-full" onClick={()=> googleLogin()}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path
                        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                        fill="currentColor"
                        />
                    </svg>
                    Login with Google
                </Button>
                {/* <Button variant="outline" className="w-full" onClick={()=> googleLogin()}>
                    {/* <Icon icon="password_2"/> 
                    Access Code
                </Button> */}
            </CardContent>
        </Card>
    </div>
}