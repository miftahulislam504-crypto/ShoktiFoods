import type { StorageClient } from "./storage-api.mjs";

export function listBackupFiles(folder: string): Promise<{ bucket: string; file: string }[]>;
export function restoreStorage(client: StorageClient, folder: string, log?: (message: string) => void): Promise<number>;
