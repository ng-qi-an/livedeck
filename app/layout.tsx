'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { MainContext } from "@/components/providers";
import { useState } from "react";
import { io, Socket } from "socket.io-client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [theme, setTheme] = useState("light");
  // useEffect(()=>{
  //   const fsocket = io("http://localhost:1734")
  //   setSocket(fsocket)
  //   setLoadContent(true)
  //   fsocket.on("connect", ()=>{
  //     if (localStorage.getItem("token")){
  //       fsocket.emit("getUser", {token: localStorage.getItem("token")})
  //     } else {
  //       router.replace('/login')
  //     }
  //     fsocket.emit("getUsers")
  //     console.log('[SOCKET] Connected')
  //   })
  //   fsocket.on("getUser", (data)=>{
  //     if (data.status == 'OK'){
  //       setUser(data.data)
  //       if (window.location.pathname == '/login'){
  //         setLoadContent(false)
  //         window.location.replace('/')
  //       } else {
  //         setLoaded(true)
  //       } 
  //     } else if (data.status == 'INVALID'){
  //       setUser({})
  //       router.replace('/login')
  //       window.localStorage.removeItem("token")
  //     }
  //   })
  //   fsocket.on("syncUsers", (data)=>{
  //       setUsers(data.data)
  //   })
  //   return ()=>{
  //     setSocket(null)
  //   }
  // }, [])
  return (
    <html lang="en" className={theme}>
      <body
        className={`${inter.className} antialiased`}
      >
        <MainContext.Provider value={{theme, setTheme}}>
          <GoogleOAuthProvider clientId="1019975290669-rlf4su0uh521dlgp9fvsqgm01lin5rus.apps.googleusercontent.com">
            <TooltipProvider>
              {children}
            </TooltipProvider>
          </GoogleOAuthProvider>
          <Toaster richColors theme={"light"}/>
        </MainContext.Provider>
      </body>
    </html>
  );
}
