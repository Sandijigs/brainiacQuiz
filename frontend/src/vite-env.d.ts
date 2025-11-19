/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_CONTRACT_ADDRESS: string;
  readonly VITE_CUSD_ADDRESS: string;
  readonly VITE_CHAIN_ID: string;
  readonly VITE_NETWORK_NAME: string;
  readonly VITE_RPC_URL: string;
  readonly VITE_WALLETCONNECT_PROJECT_ID?: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_ENTRY_FEE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  ethereum?: any;
}
