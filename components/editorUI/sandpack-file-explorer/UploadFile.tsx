import {
  useSandpack,
  FileIcon,
  DirectoryIconOpen,
} from '@codesandbox/sandpack-react';
import React from 'react';
import { useSandpackFiles } from './SandpackFilesProvider';
import Icon from '@/components/ui/Icon';
import imageCompression from 'browser-image-compression';

export const UploadFile = (props:{readOnly: boolean}) => {
  const { sandpack } = useSandpack();
  const { addFile, setFiles } = useSandpackFiles();
  const acceptedFileTypes = "image/png,image/svg+xml,image/jpeg,text/*"
  return (
    <span
      style={{
        cursor: props.readOnly ? 'default' : 'pointer',
      }}
      onClick={() => {
        if (props.readOnly){
          return
        }
        document.getElementById('editorImageInput')!.click();
      }}
    >
      <form id="editorImageForm" encType="multipart/form-data" onSubmit={async(e)=>{
        e.preventDefault()
      }}>
        <input id="editorImageInput" type="file" name='file' accept={acceptedFileTypes} className='hidden' onChange={async(e)=>{
          if (props.readOnly){
            return
          }
          var accepted = acceptedFileTypes.split(',')
          accepted = accepted.map((type)=> type.replace('/*', ""))
          const activeSpace = sandpack.activeFile
          .split('/')
          .slice(0, -1)
          .join('/');
          //@ts-ignore
          const inputFiles = [...e.target.files]
          if (!inputFiles){
              return;
          }
          if (inputFiles.length != 1){
              return;
          }
          const fr = new FileReader();
          if (!accepted.find((type)=> inputFiles[0].type.startsWith(type))){
            console.log("not accepted", inputFiles[0].type, accepted)
            return
          }
          if (inputFiles[0].type.startsWith('image')) {
            // const options = {
            //   maxSizeMB: 0.25,
            //   maxWidthOrHeight: 1920,
            //   useWebWorker: true,
            // }
            // try {
            //   const compressedFile = await imageCompression(e.target.files[0], options);
            //   console.log('compressedFile instanceof Blob', compressedFile instanceof Blob); // true
            //   console.log(`compressedFile size ${compressedFile.size / 1024 / 1024} MB`); // smaller than maxSizeMB
            //   fr.readAsArrayBuffer(compressedFile);
            // } catch (error) {
            //   console.log(error);
            // }
            // fr.onload = async() => {
            //     console.log(fr.result)
            //     if (fr.result && e.target.files) {
            //       const value = new Uint8Array(fr.result as ArrayBuffer)
            //       await addFile({[`${activeSpace}/${e.target.files[0].name}`]: ".imageUpload" })
            //       setFiles({
            //           ...sandpack.files,
            //           [`${activeSpace}/${e.target.files[0].name}`]: {
            //               code: value,
            //               image: true,
            //               imageType: e.target.files[0].type
            //           }
            //       })
            //     }
            // }
            // fr.onerror = (err) => {
            //     console.error(err)
            // }
                
            const formdata = new FormData(document.getElementById("editorImageForm") as HTMLFormElement);
            (document.getElementById("editorImageInput") as HTMLInputElement)!.value = "";
            const r = await fetch(`${process.env.NEXT_PUBLIC_API}/images/upload`, {headers: {Authorization: `Bearer ${localStorage.getItem('token')}`}, method: 'POST', body: formdata})
            const data = await r.json()
            if (data.status == 'OK'){
              Object.keys(data.data).map(async(filename:string)=>{
                await addFile({[`${activeSpace}/${filename}`]: ".imageUpload" })
                setFiles({
                    ...sandpack.files,
                    [`${activeSpace}/${filename}`]: {
                        code: ".imagePlaceholder",
                        imageID: data.data[filename],
                        image: true,
                        //@ts-ignore
                        imageType: inputFiles.find((x:File)=> x.name).type
                    }
                })
              })
            }
            console.log("Upload results: ", data)
          } else if (inputFiles[0].type.startsWith('text')){
            fr.onload = async() => {
              console.log(fr.result)
              if (fr.result && inputFiles) {
                await addFile({[`${activeSpace}/${inputFiles[0].name}`]: fr.result as string })
              }
            }
            fr.onerror = (err) => {
                console.error(err)
            }
            fr.readAsText(inputFiles[0]);
          }
        }}></input>
      </form>
      <Icon icon={'file_upload'} className={`text-base mx-0.5 ${props.readOnly ? 'opacity-30' : 'opacity-60'} ml-1`} />
    </span>
  );
};
