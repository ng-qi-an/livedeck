import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function stripImages(files: any){
    const newFiles = {...files}
    for (const file in newFiles){
        if (newFiles[file].image){
            newFiles[file].code = ".imagePlaceholder"
        }
    }
    return newFiles
}