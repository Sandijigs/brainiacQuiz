import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react';
import { ethers } from 'ethers';

// WalletConnect Project ID
const projectId = '6b87a3c69cbd8b52055d7aef763148d6';

// Celo network configurations
const celoAlfajores = {
  chainId: 44787,
  name: 'Celo Alfajores Testnet',
  currency: 'CELO',
  explorerUrl: 'https://alfajores.celoscan.io',
  rpcUrl: 'https://alfajores-forno.celo-testnet.org',
};

const celoSepolia = {
  chainId: 44787, // Same as Alfajores for now
  name: 'Celo Sepolia Testnet',
  currency: 'CELO',
  explorerUrl: 'https://sepolia.celoscan.io',
  rpcUrl: 'https://forno.celo-sepolia.celo-testnet.org',
};

const celoMainnet = {
  chainId: 42220,
  name: 'Celo Mainnet',
  currency: 'CELO',
  explorerUrl: 'https://celoscan.io',
  rpcUrl: 'https://forno.celo.org',
};

// Metadata for your app
const metadata = {
  name: 'MiniQuiz',
  description: 'Web3 Quiz Game - Learn, Earn, Repeat!',
  url: window.location.origin,
  icons: [`${window.location.origin}/logo.svg`],
};

// Create modal config
const ethersConfig = defaultConfig({
  metadata,
  enableEIP6963: true, // Enable EIP-6963 support
  enableInjected: true, // Enable injected wallets
  enableCoinbase: true, // Enable Coinbase Wallet
  rpcUrl: celoAlfajores.rpcUrl,
  defaultChainId: celoAlfajores.chainId,
});

// Initialize Web3Modal
export const web3Modal = createWeb3Modal({
  ethersConfig,
  chains: [celoAlfajores, celoSepolia, celoMainnet],
  projectId,
  enableAnalytics: true,
  themeMode: 'light',
  themeVariables: {
    '--w3m-accent': '#22c55e',
    '--w3m-border-radius-master': '8px',
  },
});

/**
 * Check if WalletConnect is available
 */
export function isWalletConnectAvailable(): boolean {
  return !!projectId;
}

/**
 * Open WalletConnect modal
 */
export async function openWalletConnectModal() {
  if (!web3Modal) {
    throw new Error('WalletConnect not initialized');
  }

  await web3Modal.open();
}

/**
 * Close WalletConnect modal
 */
export function closeWalletConnectModal() {
  if (web3Modal) {
    web3Modal.close();
  }
}

/**
 * Get WalletConnect provider
 */
export async function getWalletConnectProvider(): Promise<ethers.BrowserProvider | null> {
  try {
    const walletProvider = web3Modal.getWalletProvider();
    if (!walletProvider) return null;

    return new ethers.BrowserProvider(walletProvider);
  } catch (error) {
    console.error('Error getting WalletConnect provider:', error);
    return null;
  }
}

/**
 * Subscribe to WalletConnect events
 */
export function subscribeToWalletConnectEvents(
  onConnect: (address: string) => void,
  onDisconnect: () => void,
  onChainChanged: (chainId: number) => void
) {
  if (!web3Modal) return;

  // Subscribe to connection events
  const unsubscribe = web3Modal.subscribeEvents((event) => {
    console.log('WalletConnect event:', event);

    if (event.data.event === 'CONNECT') {
      // Handle connection
      getWalletConnectProvider().then(async (provider) => {
        if (provider) {
          const signer = await provider.getSigner();
          const address = await signer.getAddress();
          onConnect(address);
        }
      });
    } else if (event.data.event === 'DISCONNECT') {
      // Handle disconnection
      onDisconnect();
    } else if (event.data.event === 'CHAIN_CHANGED') {
      // Handle chain change
      const chainId = event.data.chainId;
      if (chainId) {
        onChainChanged(chainId);
      }
    }
  });

  return unsubscribe;
}

/**
 * Get current WalletConnect state
 */
export function getWalletConnectState() {
  if (!web3Modal) return null;
  return web3Modal.getState();
}

/**
 * Switch to Celo network
 */
export async function switchToCeloNetwork(chainId: number = 44787) {
  const provider = await getWalletConnectProvider();
  if (!provider) {
    throw new Error('No WalletConnect provider available');
  }

  try {
    await provider.send('wallet_switchEthereumChain', [
      { chainId: `0x${chainId.toString(16)}` },
    ]);
  } catch (error: any) {
    // Chain not added, try to add it
    if (error.code === 4902) {
      const networkConfig = chainId === 42220 ? celoMainnet : celoAlfajores;

      await provider.send('wallet_addEthereumChain', [
        {
          chainId: `0x${chainId.toString(16)}`,
          chainName: networkConfig.name,
          nativeCurrency: {
            name: networkConfig.currency,
            symbol: networkConfig.currency,
            decimals: 18,
          },
          rpcUrls: [networkConfig.rpcUrl],
          blockExplorerUrls: [networkConfig.explorerUrl],
        },
      ]);
    } else {
      throw error;
    }
  }
}
