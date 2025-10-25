declare module 'adm-zip' {
  import { Buffer } from 'buffer'

  interface IZipEntry {
    entryName: string
    name: string
    comment?: string
    getData(): Buffer
    getDataAsync(cb: (err: Error | null, data?: Buffer) => void): void
    getDataCompressed(): Buffer
    header: any
    headerOffset: number
    attr?: number
  }

  class AdmZip {
    constructor(input?: string | Buffer)
    addLocalFolder(localPath: string, zipPath?: string, filter?: (fileName: string) => boolean): void
    addLocalFile(localPath: string, zipPath?: string): void
    addFile(entryName: string, content: Buffer | string, comment?: string, attr?: number): void
    getEntries(): IZipEntry[]
    getEntry(entryName: string): IZipEntry | null
    readAsText(entry: IZipEntry | string, encoding?: string): string
    extractEntryTo(entry: IZipEntry | string, targetPath: string, maintainEntryPath?: boolean, overwrite?: boolean): boolean
    extractAllTo(targetPath: string, overwrite?: boolean): void
    getEntryName(index: number): string
    writeZip(targetFileName?: string, callback?: (err: Error | null) => void): void
    toBuffer(): Buffer
    updateFile(entryName: string, content: Buffer | string): void
    addZip(zip: AdmZip): void
    addLocalFolderAsync(localPath: string, callback: (err?: Error) => void): void
  }

  export = AdmZip
}

