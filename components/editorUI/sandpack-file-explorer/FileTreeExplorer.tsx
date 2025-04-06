import {
  useSandpack,
  CloseIcon,
} from '@codesandbox/sandpack-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  Tree,
  getBackendOptions,
  MultiBackend,
  DropOptions,
  NodeModel,
} from '@minoru/react-dnd-treeview';
import { DndProvider } from 'react-dnd';
import { SingleInputForm } from './SingleInputForm';
import { CreateNewNode } from './CreateNewNode';
import { useSandpackFiles } from './SandpackFilesProvider';
import { buildPath, getEntryFile } from './utils';
import React from 'react';
import { Item } from './types';
import Icon from '@/components/ui/Icon';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { UploadFile } from './UploadFile';
import { DownloadProject } from './DownloadProject';

export const FileTreeExplorer = () => {
  const {
    treeData,
    addFile,
    deleteFile,
    onFileMoved,
    setTreeData,
    openDirs,
    setOpenDirs,
    readOnly,
  } = useSandpackFiles();
  const { sandpack } = useSandpack();

  const immoveablePaths = ['/package.json'];
  const handleDrop = async (
    newTreeData: NodeModel<{
      path: string;
    }>[],
    node: DropOptions<{ path: string }>
  ) => {
    const entryFile = getEntryFile(sandpack.files);

    const path = `/${buildPath(
      {
        parent: node.dropTargetId as string,
        text: (node?.dragSource?.text || node.dragSourceId) as string,
      },
      newTreeData as Item[]
    )}`;

    if (sandpack.files[path]) {
    }
    if (
      [...immoveablePaths, entryFile].includes(
        node?.dragSource?.data?.path || ''
      ) ||
      node.dragSource?.parent === node.dropTargetId ||
      sandpack.files[path]
    ) {
      return;
    }

    await onFileMoved({ newTree: newTreeData as Item[], node });
    // const prev = mergeHierarchicalArray(sandpack.files, treeData);
    // const neww = mergeHierarchicalArray(sandpack.files, newTreeData);

    // const deleteFilePromises = getRemovedKeys(prev, neww).map((key) =>
    //   sandpack.deleteFile(key)
    // );
    // await Promise.all(deleteFilePromises);

    // addFile(neww);
    setTreeData(newTreeData);
  };

  const entryFile = getEntryFile(sandpack.files);

  return (
    <>
      <DndProvider backend={MultiBackend} options={getBackendOptions()}>
        <div
          className='rounded-md border rounded-md border p-2 px-1.5 bg-white dark:bg-popover mr-2 min-w-[200px] max-w-[200px]'
          
          style={{
            minHeight: '100%',
            maxHeight: '100%',
            height: `var(--sp-layout-height)`,
            overflowY: 'auto',
            overflowX: 'auto',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: '40px',
            }}
          >
            <span className='text-lg font-medium px-3'>Files</span>
            <div style={{ display: 'flex' }}>
              <UploadFile readOnly={readOnly}/>
              <DownloadProject/>
              <CreateNewNode readOnly={readOnly} />
              <CreateNewNode dir={true} readOnly={readOnly} />
            </div>
          </div>
          <Tree<{ path: string }>
            tree={treeData.filter(({ text }) => Boolean(text))}
            rootId={'/'}
            onDrop={handleDrop}
            rootProps={{
              style: { listStyle: 'none', padding: '', height: '100%' },
            }}
            classes={{ root: 'test' }}
            enableAnimateExpand={true}
            insertDroppableFirst={true}
            sort={true}
            initialOpen={openDirs}
            // onChangeOpen={(e) => setOpenDirs(e as string[])}
            // initialOpen={openDirs} //treeData.map(({ id }) => id)}
            render={(node, { depth, isOpen }) =>
              !node.text ? (
                <></>
              ) : (
                <div
                  key={node.id}
                  onClick={() =>
                    (node.text && !node.text.includes('addFile') && !node.text.includes('addDir')) && (node.droppable ? (
                      isOpen? 
                        setOpenDirs((prev) =>
                          prev.filter((id) => id !== node.id)
                        )
                      :
                        setOpenDirs((prev) => [
                          ...prev,
                          node.id as string,
                        ])
                      )
                    : sandpack.openFile(node?.data?.path as string))
                  }
                  className={`flex items-center px-3 py-2 ${node?.data?.path === sandpack.activeFile ? "bg-[#E7F3F3] dark:bg-background" : "hover:bg-secondary"} ${(node.text.includes('addFile') || node.text.includes("addDir") || isOpen) && 'bg-secondary'} rounded-md cursor-pointer`}
                  style={{
                    marginLeft: depth * 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    maxWidth: '300px',
                    overflow: 'hidden',
                  }}
                >
                  {node.text.includes('addFile') ||
                  node.text.includes('addDir') ? (
                    <SingleInputForm
                      files={sandpack.files}
                      onBlur={() => deleteFile(`${node?.data?.path}`)}
                      isDirectory={node.text.includes('addDir')}
                      currentPath={node?.data?.path
                        .split('/')
                        .slice(0, -1)
                        .join('/')}
                      onSubmit={async (fileName) => {
                        const newPath = node?.data?.path
                          .split('/')
                          .slice(0, -1)
                          .join('/');

                        const path = `${newPath}/${fileName}`;
                        await addFile({
                          [path]: {
                            code: node.text.includes('addDir')
                              ? '.emptyDir'
                              : `// ${fileName}`,
                            hidden: node.text.includes('addDir'),
                          },
                        });
                      }}
                    />
                  ) : null}
                  {node.text &&
                  !node.text.includes('addFile') &&
                  !node.text.includes('addDir') ? (
                    <>
                      {node.droppable ? (
                        <span
                          style={{
                            display: 'flex',
                            cursor: 'pointer',
                            alignItems: 'center'
                          }}
                        >
                          <Icon icon={isOpen ? 'folder_open' : "folder"} filled={!isOpen} className='text-sm mr-1' />
                          <span
                            style={{
                              textOverflow: 'ellipsis',
                              maxWidth: '200px',
                              overflow: 'hidden',
                              display: 'flex',
                              height: 'max-content',
                              fontSize: '13.5px'
                            }}
                            className='font-medium'
                            
                          >
                            {node.text}
                          </span>
                        </span>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          <span
                            style={{
                              minWidth: '16px',
                              minHeight: '16px',
                            }}
                          >
                            <Icon icon={node?.data?.path == '/Instructions' ? 'sort' : 'draft'} className='text-sm mr-1' />
                          </span>
                          <span
                            style={{
                              textOverflow: 'ellipsis',
                              maxWidth: '200px',
                              overflow: 'hidden',
                              display: 'flex',
                              height: 'max-content',
                              fontSize: '13.5px'
                            }}
                            className='font-medium'
                            
                          >
                            {node.text}
                          </span>
                        </span>
                      )}
                      {![entryFile, '/package.json', '/Instructions'].includes(
                        node?.data?.path ?? ''
                      ) ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger className='p-0' asChild disabled={readOnly}><button onClick={(e)=> e.stopPropagation()} className='h-max w-max'><Icon icon='more_horiz' className={`text-sm ${readOnly && 'opacity-30'}`}/></button></DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem className='text-[13px] cursor-pointer gap-1.5' disabled><Icon icon='edit' className='text-base'/>Rename</DropdownMenuItem>
                            <DropdownMenuItem className='text-[13px] cursor-pointer text-destructive hover:text-destructive gap-1.5' onClick={async () => {
                              await deleteFile(
                                `${node?.data?.path as string}${
                                  node.droppable ? '/' : ''
                                }`
                              );
                            }}><Icon icon='delete' className='text-base'/> Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      
                      ) : (
                          <Tooltip>
                            <TooltipTrigger className='cursor-default'>
                              <Icon icon={node?.data?.path === entryFile ? 'star' : node?.data?.path == '/package.json' ? 'package_2' : ""} className='text-sm opacity-50 text-black dark:text-white' filled/>
                            </TooltipTrigger>
                            <TooltipContent side='bottom'>
                              <p>{node?.data?.path === entryFile ? 'Entry file' : node?.data?.path == '/package.json' && "Package File"}</p>
                            </TooltipContent>
                          </Tooltip>

                        )
                      }
                    </>
                  ) : null}
                </div>
              )
            }
          />
        </div>
      </DndProvider>
    </>
  );
};
