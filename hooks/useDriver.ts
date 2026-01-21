"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt, usePublicClient, useAccount } from "wagmi";
import { toast } from "sonner";
import { RIDE_SHARING_CONTRACT_ABI, RIDE_SHARING_CONTRACT_ADDRESS, RideStatus, Ride } from "@/lib/contracts";
import { useEffect, useRef, useCallback } from "react";

export function useDriver() {
    const publicClient = usePublicClient();
    const { writeContract, data: hash, error: writeError, isPending: isWritePending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess: isConfirmed, error: confirmError } = useWaitForTransactionReceipt({
        hash,
    });

    const toastId = useRef<string | number | null>(null);

    // Watch for transaction completion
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


    // 1. Register Driver
    const registerDriver = useCallback((name: string, plateNumber: string, vehicleType: string, ratePerKm: bigint) => {
        try {
            toastId.current = toast.loading("Registering driver...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "registerDriver",
                args: [name, plateNumber, vehicleType, ratePerKm],
            });
        } catch (error: any) {
            toast.error(`Registration failed: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 2. Accept Ride
    const acceptRide = useCallback((rideId: bigint) => {
        try {
            toastId.current = toast.loading("Accepting ride...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "acceptRide",
                args: [rideId],
            });
        } catch (error: any) {
            toast.error(`Failed to accept ride: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 3. Start Ride
    const startRide = useCallback((rideId: bigint) => {
        try {
            toastId.current = toast.loading("Starting ride...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "startRide",
                args: [rideId],
            });
        } catch (error: any) {
            toast.error(`Failed to start ride: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 4. Complete Ride
    const completeRide = useCallback((rideId: bigint) => {
        try {
            toastId.current = toast.loading("Completing ride...");
            writeContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "completeRide",
                args: [rideId],
            });
        } catch (error: any) {
            toast.error(`Failed to complete ride: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 5. Cancel Ride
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
            toast.error(`Failed to cancel ride: ${error.message}`, { id: toastId.current || undefined });
        }
    }, [writeContract]);

    // 6. Get Available Rides
    // Note: getAvailableRides returns a tuple array.
    // We can just return the raw data and let the component handle formatting if needed,
    // or we can try to type it with the interface from contracts.ts 
    // (though wagmi returns readonly arrays usually).
    const { data: availableRides, isError: isReadError, isLoading: isReadLoading, refetch: refetchAvailableRides } = useReadContract({
        address: RIDE_SHARING_CONTRACT_ADDRESS,
        abi: RIDE_SHARING_CONTRACT_ABI,
        functionName: "getAvailableRides",
    });

    if (isReadError) {
        // console.error("Error fetching available rides");
        // We might not want to toast on every read error as it could spam, 
        // but maybe once on mount or user action if we were triggering it manually.
    }

    // 7. Get Ride Details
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
            toast.error(`Failed to get ride details: ${error.message}`);
            throw error;
        }
    }, [publicClient]);

    // 8. Get Ongoing Rides
    const { address } = useAccount();

    const getOngoingRides = useCallback(async () => {
        if (!publicClient || !address) return [];

        try {
            // Updated to use the smart contract function directly
            const ridesData = await publicClient.readContract({
                address: RIDE_SHARING_CONTRACT_ADDRESS,
                abi: RIDE_SHARING_CONTRACT_ABI,
                functionName: "getDriverRides",
                args: [address],
            });

            // Wagmi/Viem typically returns the struct as an object matching the shape (or array if tuple)
            // Based on the ABI, it returns a customized tuple array which maps to Ride struct
            const rides = ridesData as Ride[];

            return rides;

        } catch (error) {
            console.error("Error fetching ongoing rides:", error);
            return [];
        }
    }, [publicClient, address]);

    return {
        // Actions
        registerDriver,
        acceptRide,
        startRide,
        completeRide,
        cancelRide,
        getRide,
        getOngoingRides, // Exporting the new function

        // Data
        availableRides,
        refetchAvailableRides,

        // Status
        isWritePending,
        isConfirming,
        isConfirmed,
        hash,
        error: writeError || confirmError,
    };
}
