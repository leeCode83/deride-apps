"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt, usePublicClient, useAccount } from "wagmi";
import { toast } from "sonner";
import { RIDE_SHARING_CONTRACT_ABI, RIDE_SHARING_CONTRACT_ADDRESS, USDC_CONTRACT_ADDRESS, USDC_ABI, Ride } from "@/lib/contracts";
import { useEffect, useRef, useCallback } from "react";

export function useUser() {
    const { address } = useAccount();
    const publicClient = usePublicClient();
    const { writeContract, data: hash, error: writeError, isPending: isWritePending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess: isConfirmed, error: confirmError } = useWaitForTransactionReceipt({
        hash,
    });

    const toastId = useRef<string | number | null>(null);

    useEffect(() => {
        if (isConfirming) {
            toast.loading("Processing transaction...", { id: toastId.current || undefined });
        }
        if (isConfirmed) {
            toast.success("Transaction successful!", { id: toastId.current || undefined });
            toastId.current = null;
            }
        if (confirmError || writeError) {
            toast.error(`Transaction failed: ${(confirmError || writeError)?.message}`, { id: toastId.current || undefined });
            toastId.current = null;
        }
    }, [isConfirming, isConfirmed, confirmError, writeError]);

    // 1. Request Ride
    const requestRide = useCallback((pickupLocation: string, destination: string, distance: bigint, notes: string) => {
        try {
            toastId.current = toast.loading("Requesting ride...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "requestRide",
                args: [pickupLocation, destination, distance, notes],
            });
        } catch (error: any) {
            toast.error(`Request failed: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 2. See Detail Ride (Imperative)
    const getRide = useCallback(async (rideId: bigint) => {
        try {
            if (!publicClient) throw new Error("Public client not available");
            const data = await publicClient.readContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "getRide",
                args: [rideId],
            });
            return data;
        } catch (error: any) {
            // Read errors usually don't need a persistent loading toast flow, just simple error
            toast.error(`Failed to fetch ride details: ${error.message}`);
            return null;
        }
    }, [publicClient]);

    // Approve USDC (Helper for funding)
    const approveUSDC = useCallback((amount: bigint) => {
        try {
            toastId.current = toast.loading("Approving USDC...");
            writeContract({
                address: USDC_CONTRACT_ADDRESS,
                abi: USDC_ABI,
                functionName: "approve",
                args: [RIDE_SHARING_CONTRACT_ADDRESS, amount],
            });
        } catch (error: any) {
            toast.error(`Approval failed: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 3. Fund Ride
    const fundRide = useCallback((rideId: bigint) => {
        try {
            toastId.current = toast.loading("Funding ride...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "fundRide",
                args: [rideId],
            });
        } catch (error: any) {
            toast.error(`Funding failed: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 4. Confirm Completion
    const confirmArrival = useCallback((rideId: bigint) => {
        try {
            toastId.current = toast.loading("Confirming arrival...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "confirmArrival",
                args: [rideId],
            });
        } catch (error: any) {
            toast.error(`Confirmation failed: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 5. Cancel Ride (Rider can cancel if status is Requested)
    const cancelRide = useCallback((rideId: bigint) => {
        try {
            toastId.current = toast.loading("Cancelling ride...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "cancelRide",
                args: [rideId],
            });
        } catch (error: any) {
            toast.error(`Cancellation failed: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 5. Get Driver Count
    const { data: driverCount } = useReadContract({
        address: RIDE_SHARING_CONTRACT_ADDRESS,
        abi: RIDE_SHARING_CONTRACT_ABI,
        functionName: "getDriverCount",
    });

    // 6. Get USDC Balance
    const { data: usdcBalance } = useReadContract({
        address: USDC_CONTRACT_ADDRESS,
        abi: USDC_ABI,
        functionName: "balanceOf",
        args: address ? [address] : undefined,
        query: {
            enabled: !!address,
        }
    });

    // 7. Get Rider Rides
    const getRiderRides = useCallback(async () => {
        if (!publicClient || !address) return [];

        try {
            const ridesData = await publicClient.readContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "getRiderRides",
                account: address, // Important: context for msg.sender
            });

            // Cast to Ride[]
            const rides = ridesData as Ride[];
            return rides;
        } catch (error) {
            console.error("Error fetching rider rides:", error);
            // Optional: toast error or just logging
            return [];
        }
    }, [publicClient, address]);

    return {
        // Actions
        requestRide,
        fundRide,
        approveUSDC,
        confirmArrival,
        cancelRide, // Export cancelRide
        getRide,
        getRiderRides, // Exporting new function

        // Data
        driverCount,
        usdcBalance,

        // Status
        isWritePending,
        isConfirming,
        isConfirmed,
        hash,
        error: writeError || confirmError,
    };
}
