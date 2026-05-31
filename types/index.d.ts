declare module 'http' {
  import { Readable } from 'stream';
  export interface IncomingMessage extends Readable {
    url?: string;
    method?: string;
  }
  export interface ServerResponse {
    statusCode: number;
    setHeader(name: string, value: string | number | readonly string[]): void;
    end(data?: any): void;
  }
  export interface Server {
    listen(port: number, callback?: () => void): void;
    close(callback?: () => void): void;
    address(): { port: number };
  }
  export function createServer(requestListener: (req: IncomingMessage, res: ServerResponse) => void): Server;
}

declare module 'url' {
  export function parse(url: string, parseQueryString?: boolean): { pathname?: string; query?: any };
}

declare module 'fs' {
  export function readFileSync(path: string, encoding: string): string;
  export function writeFileSync(path: string, data: string, encoding?: string): void;
  export function mkdirSync(path: string, options?: any): void;
}

declare module 'path' {
  export function join(...parts: string[]): string;
  export function resolve(...parts: string[]): string;
}

declare const process: {
  env: { [key: string]: string | undefined };
};

// Minimal Buffer interface
declare var Buffer: {
  byteLength(input: string, encoding?: string): number;
};

// CommonJS helpers
declare var require: any;
declare var module: any;

// Minimal console
interface Console {
  log(...args: any[]): void;
  error(...args: any[]): void;
  warn(...args: any[]): void;
  info(...args: any[]): void;
}
declare var console: Console;