import type { StorageClient } from "./storage-api.mjs";

export function localPathFor(root: string, bucket: string, file: string): string;
export function backupStorage(client: StorageClient, folder: string, log?: (message: string) => void): Promise<{ files: number; totalBytes: number }>;
