# Deride - Decentralized Ride Sharing

Deride is a decentralized ride-sharing application built on the Ethereum blockchain (Sepolia Testnet). It mimics the core functionality of traditional ride-sharing apps (like Uber or Gojek) but operates using smart contracts for trustless transactions and USDC for payments.

## 🌟 Key Features

### For Riders
-   **Request a Ride**: Submit a ride request with pickup, destination, and distance.
-   **Auto-Calculated Fare**: Fares are automatically calculated based on distance.
-   **Unified Payment**: Seamlessly approve and fund rides in a single click using USDC.
-   **Ride History**: View all your requested rides and their real-time status.
-   **Secure**: Funds are held in escrow by the smart contract until the ride is completed.

### For Drivers
-   **Driver Dashboard**: A dedicated dashboard for drivers to manage their work.
-   **Register**: Drivers can register their vehicle and set their rates (handled by contract).
-   **Accept Rides**: Browse available ride requests and accept them instantly.
-   **Manage Trip**: Start and complete trips on-chain.
-   **Earn USDC**: Receive payments directly to your wallet upon ride completion.

## 🛠️ Technology Stack

-   **Frontend**: [Next.js](https://nextjs.org) (App Router), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com), [Shadcn UI](https://ui.shadcn.com)
-   **Blockchain Interaction**: [Wagmi](https://wagmi.sh), [Viem](https://viem.sh), [RainbowKit](https://www.rainbowkit.com)
-   **Smart Contract**: Solidity (Deployed on Sepolia)
-   **Notifications**: [Sonner](https://sonner.emilkowal.ski)

## 🚀 Getting Started

1.  **Clone the repository**
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment**:
    Create a `.env.local` file with your RPC URL and Project ID (for WalletConnect):
    ```bash
    NEXT_PUBLIC_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your-api-key
    NEXT_PUBLIC_PROJECT_ID=your-project-id
    ```
4.  **Run the development server**:
    ```bash
    npm run dev
    ```
5.  **Open the App**:
    Visit [http://localhost:3000](http://localhost:3000).

## 📄 Smart Contracts

-   **RideSharing Contract**: `0xEd0a2962cd83e4A2448927CEB8B75C060b9fF762` (Sepolia)
-   **USDC (Mock)**: `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238` (Sepolia)
