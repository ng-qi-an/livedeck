'use client';

import Menubar from "@/components/Menubar";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Icon from "@/components/ui/Icon";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label";
import { makeid } from "@/lib/utils";
  
  
  
export default function Page(){
    const [users, setUsers] = useState<any[]>([])
    const [tempUsers, setTempUsers] = useState<any[]>([])
    const [showCreateUser, setShowCreateUser] = useState(false)
    useEffect(()=>{
        (async()=>{
            try {
                const r = await fetch(`${process.env.NEXT_PUBLIC_API}/users/get`, {headers: {"Authorization": `Bearer ${localStorage.getItem("token")}`}})
                const data = await r.json()
                if (data.status == 'OK'){
                    setUsers(data.data.sort((a:any, b:any) => a.name.localeCompare(b.name)))
                    setTempUsers(data.data.sort((a:any, b:any) => a.name.localeCompare(b.name)))
                } else {
                    console.error(data)
                }
            } catch (e){
                console.error(`GetAllUsers: [${e}]`)
                toast.error(`GetAllUsers: [${e}]`)
            }
        })();
    }, [])
    function UserRow({user, index}:{user:any, index:number}){
        const [editing, setEditing] = useState<string[]>([])
        const [name, setName] = useState(user.name)
        const [email, setEmail] = useState(user.email)
        return <TableRow>
            <TableCell className="font-medium gap-2">
                <div className="flex items-center gap-2">
                    <Avatar className="h-[30px] w-[30px]">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback>{user.name.split(" ").map((x:string, index:number)=> index < 2 && x.charAt(0))}</AvatarFallback>
                    </Avatar>
                    {editing.includes('name') ? 
                        <form onSubmit={(e)=>{
                            e.preventDefault()
                            const copyUsers = [...tempUsers]
                            copyUsers[index].name = name
                            setTempUsers(copyUsers)
                            setEditing((x)=> x.filter((y:string) => y != 'name'))
                        }}>
                            <Input autoFocus onBlur={()=> {setName(user.name); setEditing((x)=> x.filter((y:string) => y != 'name'))}} className="w-[135px] px-2 h-[35px]" value={name} onChange={(e)=> setName(e.target.value)}/>
                        </form>
                    :
                        <p onClick={()=> setEditing((x)=> [...x, "name"])} className="p-2 rounded-md hover:bg-neutral-200 truncate">{user.name}</p>
                    }
                </div>
            </TableCell>
            <TableCell>{editing.includes('email') ? 
                <form onSubmit={(e)=>{
                    e.preventDefault()
                    const copyUsers = [...tempUsers]
                    copyUsers[index].email = email
                    setTempUsers(copyUsers)
                    setEditing((x)=> x.filter((y:string) => y != 'email'))
                }}>
                    <Input autoFocus onBlur={()=> {setEmail(user.email); setEditing((x)=> x.filter((y:string) => y != 'email'))}} className="w-[280px] px-2 h-[35px]" value={email} onChange={(e)=> setEmail(e.target.value)}/>
                </form>
            :
                <p onClick={()=> setEditing((x)=> [...x, "email"])} className="p-2 rounded-md hover:bg-neutral-200 w-full max-w-[300px] truncate ">{user.email}</p>
            }</TableCell>
            <TableCell>{user.id}</TableCell>
            <TableCell>
                <Select onValueChange={(x)=>{
                    const copyUsers = [...tempUsers]
                    copyUsers[index].rank = Number(x)
                    setTempUsers(copyUsers)
                }} value={user.rank.toString()}>
                    <SelectTrigger className="w-[180px] px-2 h-[35px]">
                        <SelectValue placeholder="Rank" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1">User</SelectItem>
                        <SelectItem value="2">Presenter</SelectItem>
                    </SelectContent>
                </Select>
            </TableCell>
            <TableCell className="text-right">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button className="h-[35px] w-[35px]" variant={'outline'}>
                        <Icon icon="more_horiz" className="text-base"/>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onClick={async()=>{
                        try {
                            const r = await fetch(`${process.env.NEXT_PUBLIC_API}/users/delete/${user.id}`, {
                                headers: {"Authorization": `Bearer ${localStorage.getItem('token')}`},
                            })
                            const data = await r.json()
                            if (data.status == "OK"){
                                setTempUsers((x)=> x.filter((y:any)=> y.id != user.id))
                            }
                        } catch (e){
                            console.error(`DeleteUser: [${e}]`)
                            toast.error(`DeleteUser: [${e}]`)
                        }
                    }}>Remove</DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow>
    }
    return <>
        <Menubar title="Users"/>
        <div className="w-full max-w-[1000px] h-full">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[210px] max-w-[210px]">Name</TableHead>
                        <TableHead className="w-[210px] max-w-[210px]">Email</TableHead>                    
                        <TableHead>ID</TableHead>
                        <TableHead>Rank</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tempUsers.map((user:any, index:number)=>{
                        return <UserRow key={user.id} user={user} index={index}/>
                    })}
                </TableBody>
                <TableCaption>{users.length < 1 ? "Loading..." : `Total of ${users.length} users.`}</TableCaption>
            </Table>
            <div className="h-[100px]"/>
            {tempUsers != users && <div className="border bg-background rounded-md fixed bottom-4 w-[1000px] px-4 pr-3 py-2 flex items-center justify-between">
                <p className="font-medium">Save your changes</p>
                <Button onClick={async()=>{
                    try {
                        const r = await fetch(`${process.env.NEXT_PUBLIC_API}/users/updateAll`, {
                            headers: {"Authorization": `Bearer ${localStorage.getItem('token')}`, 'Content-Type':'application/json'},
                            method: "post",
                            body: JSON.stringify({
                                users: tempUsers
                            })
                        })
                        const data = await r.json()
                        if (data.status == "OK"){
                            setUsers(data.data.sort((a:any, b:any) => a.name.localeCompare(b.name)))
                            setTempUsers(data.data.sort((a:any, b:any) => a.name.localeCompare(b.name)))
                        }
                    } catch (e){
                        console.error(`UpdateAllUsers: [${e}]`)
                        toast.error(`UpdateAllUsers: [${e}]`)
                    }
                }}>Save</Button>
            </div>}
        </div>
        <Button className="fixed bottom-6 right-8 rounded-lg text-base px-5 z-20" size={"lg"} onClick={()=> setShowCreateUser(true)}>
            <Icon icon="person_add" thin/>
            Add User
        </Button>
        <Dialog open={showCreateUser} onOpenChange={setShowCreateUser}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create user</DialogTitle>
                </DialogHeader>
                <form className="flex flex-col" onSubmit={async(e)=>{
                    e.preventDefault()
                    //@ts-ignore
                    const formData = new FormData(e.target)
                    try {
                        const r = await fetch(`${process.env.NEXT_PUBLIC_API}/users/create`, {
                            headers: {"Authorization": `Bearer ${localStorage.getItem('token')}`, 'Content-Type':'application/json'},
                            method: "post",
                            body: JSON.stringify({
                                name: formData.get("name"),
                                email: formData.get("email")
                            })
                        })
                        const data = await r.json()
                        if (data.status == "OK"){
                            setShowCreateUser(false)
                            setTempUsers((x)=> [...x, data.data])
                            setTempUsers((x)=> x.sort((a:any, b:any) => a.name.localeCompare(b.name)))
                        }
                    } catch (e){
                        console.error(`CreateUser: [${e}]`)
                        toast.error(`CreateUser: [${e}]`)
                    }
                }}>
                    <Label htmlFor="name" className="mb-2">
                        Name
                    </Label>
                    <Input
                        id="name"
                        name="name"
                        placeholder="John Doe"
                        required
                        className="mb-3"
                    />
                    <Label htmlFor="email" className="mb-2">
                        Email
                    </Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john@doe.com"
                        required
                    />
                    <DialogFooter className="mt-4">
                        <Button type="submit">Add</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

    </>
}