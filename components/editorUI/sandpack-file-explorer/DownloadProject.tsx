import {
  useSandpack,
} from '@codesandbox/sandpack-react';
import React from 'react';
import Icon from '@/components/ui/Icon';
import JSZip from 'jszip';
import FileSaver from 'file-saver';

export const DownloadProject = () => {
  const { sandpack } = useSandpack();
  const [downloading, setDownloading] = React.useState(false);

  return (
    <span
      style={{
        cursor: downloading ? 'default' : 'pointer',
      }}
      onClick={async() => {
        
        if (!downloading){
          setDownloading(true)
          const zip = new JSZip();
          const files = sandpack.files;
          Object.keys(files).forEach(async(x)=>{
            if (x == "/Instructions"){
              return
            }
            console.log(x, files[x].code || "")
            zip.file(x.replace(/\//g, ""), files[x].code|| "");
          })
          const content = await zip.generateAsync({ type: 'blob'})
          FileSaver.saveAs(content, `Project-${new Date().toLocaleString()}.zip`);
          setDownloading(false)
          // console.log(await content.arrayBuffer())
          // JSZip.loadAsync(content).then(async (zip) => {
          //   console.log("unzipped", zip)
          //   console.log(zip.files)
          //   Object.keys(zip.files).forEach(async(x)=>{
          //     console.log(x, await zip.files[x].async("string"))
          //   })

          // })
          // //await FileSaver.saveAs(content, `Project-${new Date().toLocaleString()}.zip`);
          // const link = document.createElement('a');
          // link.href = URL.createObjectURL(content);
          // link.download = `goodbye.zip`;
          // link.style.display = 'none';

          // // Add the anchor element to the document body
          // document.body.appendChild(link);

          // // Trigger the download
          // link.click();
          // console.log('done')

          // // Remove the anchor element from the document body
          // document.body.removeChild(link);
          // setDownloading(false);
        }
      }}
    >
      <Icon icon={"download"} className={`text-base mx-0.5 ${downloading ? 'opacity-30' : 'opacity-60'}`} />
    </span>
  );
};