/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Spring Boot API, e.g. https://api.example.com. No trailing slash. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
