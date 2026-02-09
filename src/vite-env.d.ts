/* eslint-disable @typescript-eslint/no-explicit-any */
/// <reference types="vite/client" />

export {
    ImportMeta
};
interface ImportMetaEnv {
  readonly VITE_APP_MODE: string
  readonly VITE_APP_API_HOST: string
  readonly VITE_APP_WEB_PREFIX: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}