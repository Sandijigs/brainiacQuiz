import { create } from 'zustand';
import { ethers } from 'ethers';
import {
  openWalletConnectModal,
  closeWalletConnectModal,
  getWalletConnectProvider,
  subscribeToWalletConnectEvents,
} from '../lib/walletconnect';

interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  balance: string;
  isMiniPay: boolean;
  connectionMethod: 'injected' | 'walletconnect' | null;
  connect: () => Promise<void>;
  connectWithWalletConnect: () => Promise<void>;
  disconnect: () => void;
  checkMiniPay: () => boolean;
  updateBalance: () => Promise<void>;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  address: null,
  isConnected: false,
  isConnecting: false,
  provider: null,
  signer: null,
  balance: '0',
  isMiniPay: false,
  connectionMethod: null,

  checkMiniPay: () => {
    // Check if running in MiniPay environment
    const userAgent = navigator.userAgent.toLowerCase();
    const isMiniPay =
      userAgent.includes('minipay') ||
      userAgent.includes('opera mini') ||
      (window as any).ethereum?.isMiniPay === true;

    set({ isMiniPay });
    return isMiniPay;
  },

  connect: async () => {
    try {
      set({ isConnecting: true });

      // Check if MiniPay or MetaMask is available
      if (typeof window.ethereum === 'undefined') {
        throw new Error('No wallet detected. Please install MiniPay or MetaMask.');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // Check network
      const network = await provider.getNetwork();
      const expectedChainId = import.meta.env.VITE_CHAIN_ID || '44787';

      if (network.chainId.toString() !== expectedChainId) {
        // Try to switch network
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${parseInt(expectedChainId).toString(16)}` }],
          });
        } catch (switchError: any) {
          // Network not added, try to add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: `0x${parseInt(expectedChainId).toString(16)}`,
                  chainName: import.meta.env.VITE_NETWORK_NAME || 'Celo Alfajores',
                  nativeCurrency: {
                    name: 'CELO',
                    symbol: 'CELO',
                    decimals: 18,
                  },
                  rpcUrls: [
                    import.meta.env.VITE_RPC_URL || 'https://alfajores-forno.celo-testnet.org',
                  ],
                  blockExplorerUrls: ['https://alfajores.celoscan.io'],
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }

      // Get balance
      const balance = await provider.getBalance(address);
      const balanceInEther = ethers.formatEther(balance);

      const isMiniPay = get().checkMiniPay();

      set({
        address,
        isConnected: true,
        provider,
        signer,
        balance: balanceInEther,
        isMiniPay,
        isConnecting: false,
        connectionMethod: 'injected',
      });

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          get().disconnect();
        } else {
          get().connect();
        }
      });

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    } catch (error: any) {
      console.error('Wallet connection error:', error);
      set({ isConnecting: false });
      throw error;
    }
  },

  connectWithWalletConnect: async () => {
    try {
      set({ isConnecting: true });

      // Open WalletConnect modal
      await openWalletConnectModal();

      // Get provider from WalletConnect
      const provider = await getWalletConnectProvider();

      if (!provider) {
        throw new Error('Failed to get WalletConnect provider');
      }

      // Get signer and address
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // Get balance
      const balance = await provider.getBalance(address);
      const balanceInEther = ethers.formatEther(balance);

      set({
        address,
        isConnected: true,
        provider,
        signer,
        balance: balanceInEther,
        isMiniPay: false,
        isConnecting: false,
        connectionMethod: 'walletconnect',
      });

      // Subscribe to WalletConnect events
      subscribeToWalletConnectEvents(
        (newAddress) => {
          // Handle address change
          if (newAddress !== get().address) {
            get().connectWithWalletConnect();
          }
        },
        () => {
          // Handle disconnect
          get().disconnect();
        },
        () => {
          // Handle chain change
          window.location.reload();
        }
      );
    } catch (error: any) {
      console.error('WalletConnect connection error:', error);
      set({ isConnecting: false });
      closeWalletConnectModal();
      throw error;
    }
  },

  disconnect: () => {
    const { connectionMethod } = get();

    if (connectionMethod === 'walletconnect') {
      closeWalletConnectModal();
    }

    set({
      address: null,
      isConnected: false,
      provider: null,
      signer: null,
      balance: '0',
      connectionMethod: null,
    });
  },

  updateBalance: async () => {
    const { provider, address } = get();
    if (!provider || !address) return;

    try {
      const balance = await provider.getBalance(address);
      const balanceInEther = ethers.formatEther(balance);
      set({ balance: balanceInEther });
    } catch (error) {
      console.error('Error updating balance:', error);
    }
  },
}));

// Auto-connect on page load if already connected
if (typeof window !== 'undefined') {
  // Check for injected wallet
  if (window.ethereum) {
    window.ethereum
      .request({ method: 'eth_accounts' })
      .then((accounts: string[]) => {
        if (accounts.length > 0) {
          useWalletStore.getState().connect();
        }
      })
      .catch((error: any) => {
        console.error('Auto-connect error:', error);
      });
  }

  // Check for WalletConnect session
  const wcProvider = getWalletConnectProvider();
  if (wcProvider) {
    wcProvider.then((provider) => {
      if (provider) {
        useWalletStore.getState().connectWithWalletConnect();
      }
    });
  }
}
