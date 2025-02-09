import {
  useSandpack,
  FileIcon,
  DirectoryIconOpen,
} from '@codesandbox/sandpack-react';
import React from 'react';
import { useSandpackFiles } from './SandpackFilesProvider';
import Icon from '@/components/ui/Icon';

export const CreateNewNode = ({ dir, readOnly }: { dir?: boolean, readOnly: boolean }) => {
  const { sandpack } = useSandpack();
  const { addFile } = useSandpackFiles();

  return (
    <span
      style={{
        cursor: readOnly ? 'default' : 'pointer',
      }}
      onClick={() => {
        if (!readOnly){
          const activeSpace = sandpack.activeFile
            .split('/')
            .slice(0, -1)
            .join('/');
          addFile({
            [`${activeSpace}/${dir ? 'addDir' : 'addFile'}`]: {
              code: '.emptyDir',
              hidden: true,
            },
          });
        }
      }}
    >
      <Icon icon={dir ? 'create_new_folder' : 'note_add'} className={`text-base mx-0.5 ${readOnly ? 'opacity-30' : 'opacity-60'} ${dir && "mr-3"}`} />
    </span>
  );
};
