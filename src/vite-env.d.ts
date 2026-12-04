/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_ADSENSE_CLIENT?: string;
  readonly VITE_AD_SLOT_HOME?: string;
  readonly VITE_AD_SLOT_CATEGORY?: string;
  readonly VITE_AD_SLOT_GAME?: string;
  readonly VITE_AD_SLOT_CONTENT?: string;
  readonly VITE_AD_PLACEHOLDERS?: string;
  readonly VITE_GA_ID?: string;
  readonly VITE_GTM_ID?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
