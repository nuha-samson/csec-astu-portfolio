import type { Content, Message } from '../../../shared/types/content';

export type Version = { version: number; at: string };
/** Where the server keeps things. There is one version for files on this computer and one for Google Sheets. */
export interface Store {
  published(): Promise<Content | null>;
  draft(): Promise<Content | null>;
  saveDraft(c: Content): Promise<void>;
  /** Returns plain-language warnings about any copy that could not be updated. */
  publish(c: Content): Promise<string[]>;
  history(): Promise<Version[]>;
  version(v: number): Promise<Content | null>;
  messages(): Promise<Message[]>;
  addMessage(m: Message): Promise<void>;
  setMessage(id: string, state: Message['state']): Promise<void>;
  savePhoto(name: string, jpg: Buffer): Promise<void>;
  photo(name: string): Promise<Buffer | null>;
}
export const KEEP = 10;
