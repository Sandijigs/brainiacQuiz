import { useState } from 'react';
import { Wallet, Loader2, Smartphone } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import toast from 'react-hot-toast';

export default function WalletConnectButton() {
  const { connect, connectWithWalletConnect, isConnecting } = useWalletStore();
  const [error, setError] = useState<string | null>(null);

  const handleConnectInjected = async () => {
    try {
      setError(null);
      await connect();
      toast.success('Wallet connected successfully!');
    } catch (err: any) {
      const message = err.message || 'Failed to connect wallet';
      setError(message);
      toast.error(message);
    }
  };

  const handleConnectWalletConnect = async () => {
    try {
      setError(null);
      await connectWithWalletConnect();
      toast.success('Wallet connected successfully!');
    } catch (err: any) {
      const message = err.message || 'Failed to connect wallet';
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="space-y-4">
      {/* MiniPay / MetaMask / Injected Wallet */}
      <button
        onClick={handleConnectInjected}
        disabled={isConnecting}
        className="btn btn-primary w-full flex items-center justify-center space-x-2"
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <Smartphone className="w-5 h-5" />
            <span>Connect MiniPay / MetaMask</span>
          </>
        )}
      </button>

      {/* WalletConnect */}
      <button
        onClick={handleConnectWalletConnect}
        disabled={isConnecting}
        className="btn btn-outline w-full flex items-center justify-center space-x-2"
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <Wallet className="w-5 h-5" />
            <span>WalletConnect</span>
          </>
        )}
      </button>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="text-center space-y-2">
        <p className="text-sm text-gray-500">
          Connect with MiniPay, MetaMask, or any wallet via WalletConnect
        </p>

        {/* WalletConnect Badge */}
        <div className="flex items-center justify-center space-x-2 pt-2">
          <svg className="w-4 h-4" viewBox="0 0 300 185" fill="none">
            <path d="M61.439 36.256c48.91-47.888 128.212-47.888 177.122 0l5.886 5.764a6.041 6.041 0 0 1 0 8.67l-20.136 19.716a3.179 3.179 0 0 1-4.428 0l-8.101-7.931c-34.122-33.408-89.444-33.408-123.566 0l-8.675 8.494a3.179 3.179 0 0 1-4.428 0L54.978 51.253a6.041 6.041 0 0 1 0-8.67l6.461-6.327ZM280.206 77.03l17.922 17.547a6.041 6.041 0 0 1 0 8.67l-80.811 79.122c-2.446 2.394-6.41 2.394-8.856 0l-57.354-56.155a1.59 1.59 0 0 0-2.214 0l-57.354 56.155c-2.446 2.394-6.41 2.394-8.856 0L1.872 103.247a6.041 6.041 0 0 1 0-8.67l17.922-17.547c2.445-2.394 6.41-2.394 8.856 0l57.354 56.155a1.59 1.59 0 0 0 2.214 0l57.354-56.155c2.446-2.394 6.41-2.394 8.856 0l57.354 56.155a1.59 1.59 0 0 0 2.214 0l57.354-56.155c2.446-2.394 6.41-2.394 8.856 0Z" fill="#3B99FC"/>
          </svg>
          <span className="text-xs text-gray-400">Powered by WalletConnect</span>
        </div>
      </div>
    </div>
  );
}
