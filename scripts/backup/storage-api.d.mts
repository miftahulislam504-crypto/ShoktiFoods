export interface StorageClient {
  buckets(): Promise<string[]>;
  list(bucket: string): Promise<string[]>;
  download(bucket: string, file: string): Promise<Buffer>;
  upload(bucket: string, file: string, body: Buffer | string, contentType?: string): Promise<void>;
}

export function contentTypeFor(file: string): string;
export function storageClient(options: { url: string; key: string; fetchFn?: typeof fetch }): StorageClient;
