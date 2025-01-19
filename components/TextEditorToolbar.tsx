import { useCurrentEditor } from "@tiptap/react";
import { Button } from "./ui/button";
import Icon from "./ui/Icon";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function EditorToolbar(){
    const {editor} = useCurrentEditor()
    if (!editor) return null

    const selectableButtons = [
        {
            name: "italics",
            icon: "format_italic",
            selected: editor.isActive('italic'),
            onClick: ()=> editor.chain().focus().toggleItalic().run()
        },
        {
            name: "bold",
            icon: "format_bold",
            selected: editor.isActive('bold'),
            onClick: ()=> editor.chain().focus().toggleBold().run()
        },
        {
            name: "underline",
            icon: "format_underlined",
            selected: editor.isActive('underline'),
            onClick: ()=> editor.chain().focus().toggleUnderline().run()
        },
        {
            name: "strikethrough",
            icon: "format_strikethrough",
            selected: editor.isActive('strike'),
            onClick: ()=> editor.chain().focus().toggleStrike().run()
        }
    ]

    return <div className="w-full flex items-center pt-0 px-1 pb-1 gap-1 mb-2 border-b border-neutral-200">
        <Select value={editor.isActive("heading", {level: 1}) ? "header1" : editor.isActive("heading", {level: 2}) ? "header2" : editor.isActive("heading", {level: 3}) ? "header3" : editor.isActive("heading", {level: 4}) ? "header4" : "normal"} onValueChange={(value)=> {
            if (value.startsWith("header")){
                console.log(Number(value.replace("header", "")))
                //@ts-ignore
                editor.chain().focus().toggleHeading({level: Number(value.replace("header", ""))}).run()
            } else {
                    editor.chain().focus().setParagraph().run()
            }
            }}>
            <SelectTrigger  className="w-[120px] border-none hover:bg-neutral-100 h-[35px]">
                <SelectValue placeholder="Typography" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="header1">Header 1</SelectItem>
                <SelectItem value="header2">Header 2</SelectItem>
                <SelectItem value="header3">Header 3</SelectItem>
                <SelectItem value="header4">Header 4</SelectItem>
            </SelectContent>
        </Select>
        <div className="h-[25px] w-[1px] bg-neutral-200"/>
        {selectableButtons.map((button, index)=> {
            return <Button key={index} size={'icon'} onClick={button.onClick} variant={button.selected ? "default" : "ghost"} className="h-[35px] w-[35px]">
                <Icon icon={button.icon} className="text-base"/>
            </Button>
        })}
    </div>
}