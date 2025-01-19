// src/Tiptap.tsx
import { EditorProvider, FloatingMenu, BubbleMenu } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import Underline from '@tiptap/extension-underline'
import EditorToolbar from './TextEditorToolbar'

// define your extension array
const extensions = [StarterKit, Document, Paragraph, Text, Underline]

const content = '<p>Hello World!</p>'

export function Tiptap({className, content, onChange}:{className?: string, content: string, onChange: any}) {
  return <div className={`pt-1 pb-2 rounded-lg border border-neutral-200 ${className}`}>
    <EditorProvider extensions={extensions} content={content} editorProps={{attributes: {class: "outline-none px-4 prose "}}} onTransaction={onChange} slotBefore={<EditorToolbar />}>
      {/* <FloatingMenu editor={null}>This is the floating menu</FloatingMenu>
      <BubbleMenu editor={null}>This is the bubble menu</BubbleMenu> */}
    </EditorProvider>
  </div>
}

export default Tiptap
