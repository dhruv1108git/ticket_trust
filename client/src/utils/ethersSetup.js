import { ethers } from "ethers";

const ethersSetup = () =>
  new Promise(async (resolve, reject) => {
    if (window.ethereum) {
      try {
        // Request account access
        await window.ethereum.request({ method: "eth_requestAccounts" });
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const network = await provider.getNetwork();
        const accounts = await provider.listAccounts(); // or simply [signer.address] if only one is needed initially
        const address = signer.address;

        // Listen for network changes
        window.ethereum.on('chainChanged', (_chainId) => window.location.reload());

        // Listen for account changes
        window.ethereum.on('accountsChanged', (accounts) => {
          if (accounts.length === 0) {
            // MetaMask is locked or the user has no accounts connected
            console.error("Please connect to MetaMask.");
            // Optionally reject or handle this state appropriately
          } else {
            // Reload or update context if account changes
            window.location.reload(); // Simple way to handle account change
          }
        });

        resolve({ provider, signer, network, accounts, address });
      } catch (error) {
        console.error("Error setting up Ethers:", error);
        reject(error);
      }
    } else {
      console.log(
        "No Ethereum provider found. Install MetaMask or use a dApp browser."
      );
      reject(
        new Error(
          "No Ethereum provider found. Install MetaMask or use a dApp browser."
        )
      );
    }
  });

export default ethersSetup; 