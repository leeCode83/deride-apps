"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useDriver } from "@/hooks/useDriver";
import { RideStatus, Ride } from "@/lib/contracts";
import { formatUnits, parseUnits } from "viem";
import { Loader2 } from "lucide-react";

export default function DriverDashboard() {
    const {
        availableRides,
        registerDriver,
        acceptRide,
        startRide,
        completeRide,
        cancelRide,
        getRide,
        isWritePending,
        isConfirming,
        refetchAvailableRides,
        getOngoingRides
    } = useDriver();



    const [selectedRideId, setSelectedRideId] = useState<bigint | null>(null);
    const [rideDetails, setRideDetails] = useState<Ride | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    // Ongoing Rides State
    const [ongoingRides, setOngoingRides] = useState<Ride[]>([]);

    useEffect(() => {
        const fetchOngoing = async () => {
            const rides = await getOngoingRides();
            // Assuming rides are of type Ride[], may need casting if type mismatch issues arise like with availableRides
            setOngoingRides(rides as unknown as Ride[]);
        };
        fetchOngoing();
        // Set up an interval to refresh valid for demo purposes
        const interval = setInterval(fetchOngoing, 10000);
        return () => clearInterval(interval);
    }, [getOngoingRides]);

    // Registration State
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [regName, setRegName] = useState("");
    const [regPlate, setRegPlate] = useState("");
    const [regVehicle, setRegVehicle] = useState("");
    const [regRate, setRegRate] = useState("");

    const handleRegister = () => {
        if (!regName || !regPlate || !regVehicle || !regRate) return;
        const rateInWei = parseUnits(regRate, 6);
        registerDriver(regName, regPlate, regVehicle, rateInWei);
        setIsRegisterOpen(false);
    };

    const openRideDetails = async (rideId: bigint) => {
        setSelectedRideId(rideId);
        setIsDetailsOpen(true);
        setIsLoadingDetails(true);
        try {
            const details = await getRide(rideId);
            // Ensure details is treated as Ride type (casting if necessary locally or implicit)
            setRideDetails(details as unknown as Ride);
        } catch (error) {
            console.error("Failed to fetch details", error);
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const handleAction = async (action: () => void) => {
        await action();
        setIsDetailsOpen(false);
        // Optionally refetch available rides after action
        setTimeout(() => refetchAvailableRides(), 5000);
    };

    const getStatusBadge = (status: number) => {
        switch (status) {
            case RideStatus.Requested: return <Badge variant="secondary">Requested</Badge>;
            case RideStatus.Accepted: return <Badge className="bg-blue-500">Accepted</Badge>;
            case RideStatus.Funded: return <Badge className="bg-green-500">Funded</Badge>;
            case RideStatus.Started: return <Badge className="bg-purple-500">In Progress</Badge>;
            case RideStatus.CompletedByDriver: return <Badge className="bg-orange-500">Completed</Badge>;
            case RideStatus.Finalized: return <Badge className="bg-gray-500">Finalized</Badge>;
            case RideStatus.Cancelled: return <Badge variant="destructive">Cancelled</Badge>;
            default: return <Badge variant="outline">Unknown</Badge>;
        }
    };

    const formatCurrency = (val: bigint) => {
        return formatUnits(val, 6) + " USDC"; // Assuming USDC has 6 decimals
    };

    return (
        <div className="container mx-auto py-10 px-4 space-y-10">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Driver Dashboard</h1>
                    <p className="text-neutral-500">Manage your orders and earnings.</p>
                </div>
                <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
                    <DialogTrigger asChild>
                        <Button>Register as Driver</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Driver Registration</DialogTitle>
                            <DialogDescription>
                                Fill in your details to start accepting rides.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="name" className="text-right">Name</Label>
                                <input
                                    id="name"
                                    className="col-span-3 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                    value={regName}
                                    onChange={(e) => setRegName(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="plate" className="text-right">Plate Number</Label>
                                <input
                                    id="plate"
                                    className="col-span-3 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                    value={regPlate}
                                    onChange={(e) => setRegPlate(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="vehicle" className="text-right">Vehicle Type</Label>
                                <input
                                    id="vehicle"
                                    className="col-span-3 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                    placeholder="e.g. Sedan, SUV"
                                    value={regVehicle}
                                    onChange={(e) => setRegVehicle(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="rate" className="text-right">Rate / Km (USDC)</Label>
                                <input
                                    id="rate"
                                    type="number"
                                    className="col-span-3 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                    placeholder="e.g. 1.5"
                                    value={regRate}
                                    onChange={(e) => setRegRate(e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleRegister} disabled={isWritePending || isConfirming}>
                                {isWritePending || isConfirming ? <Loader2 className="animate-spin" /> : "Register"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Tabs defaultValue="available" className="w-full">
                <TabsList className="mb-4">
                    <TabsTrigger value="available">Available Orders</TabsTrigger>
                    <TabsTrigger value="ongoing">Ongoing / History</TabsTrigger>
                </TabsList>

                <TabsContent value="available">
                    <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
                        {availableRides && availableRides.length > 0 ? (
                            (availableRides as unknown as Ride[]).map((ride: Ride) => (
                                <Card key={ride.rideId.toString()} className="dark:bg-black dark:border-neutral-800">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Order #{ride.rideId.toString()}</CardTitle>
                                        {getStatusBadge(Number(ride.status))}
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{formatCurrency(ride.fare)}</div>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                                            {ride.distance.toString()} km
                                        </p>
                                        <div className="mt-6 space-y-4 text-sm">
                                            <div className="flex flex-col">
                                                <span className="text-neutral-500 text-xs">Pickup</span>
                                                <span className="font-medium truncate">{ride.pickupLocation}</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-neutral-500 text-xs">Destination</span>
                                                <span className="font-medium truncate">{ride.destination}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <CardFooter>
                                        <Button className="w-full" onClick={() => openRideDetails(ride.rideId)}>
                                            View Details
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))
                        ) : (
                            <div className="col-span-full text-center text-neutral-500 py-10">
                                No available rides found.
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="ongoing">
                    <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
                        {ongoingRides.length > 0 ? (
                            ongoingRides.map((ride: Ride) => (
                                <Card key={ride.rideId.toString()} className="dark:bg-black dark:border-neutral-800">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Order #{ride.rideId.toString()}</CardTitle>
                                        {getStatusBadge(Number(ride.status))}
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{formatCurrency(ride.fare)}</div>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                                            {ride.distance.toString()} km
                                        </p>
                                        <div className="mt-6 space-y-4 text-sm">
                                            <div className="flex flex-col">
                                                <span className="text-neutral-500 text-xs">Pickup</span>
                                                <span className="font-medium truncate">{ride.pickupLocation}</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-neutral-500 text-xs">Destination</span>
                                                <span className="font-medium truncate">{ride.destination}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <CardFooter>
                                        <Button className="w-full" onClick={() => openRideDetails(ride.rideId)}>
                                            View Details
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))
                        ) : (
                            <div className="col-span-full text-center text-neutral-500 py-10">
                                No ongoing rides found.
                            </div>
                        )}
                    </div>
                </TabsContent>
            </Tabs>

            {/* Ride Details Dialog */}
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Ride Details #{selectedRideId?.toString()}</DialogTitle>
                        <DialogDescription>Manage the ride status.</DialogDescription>
                    </DialogHeader>

                    {isLoadingDetails ? (
                        <div className="flex justify-center py-8"><Loader2 className="animate-spin h-8 w-8" /></div>
                    ) : rideDetails ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <span className="text-neutral-500">Status:</span>
                                <span>{getStatusBadge(Number(rideDetails.status))}</span>

                                <span className="text-neutral-500">Fare:</span>
                                <span className="font-mono">{formatCurrency(rideDetails.fare)}</span>

                                <span className="text-neutral-500">Distance:</span>
                                <span>{rideDetails.distance.toString()} km</span>

                                <span className="text-neutral-500">Pickup:</span>
                                <span>{rideDetails.pickupLocation}</span>

                                <span className="text-neutral-500">Destination:</span>
                                <span>{rideDetails.destination}</span>

                                <span className="text-neutral-500">Notes:</span>
                                <span>{rideDetails.notes || "-"}</span>
                            </div>

                            <div className="flex flex-col gap-2 mt-4">
                                {Number(rideDetails.status) === RideStatus.Requested && (
                                    <Button onClick={() => handleAction(() => acceptRide(rideDetails.rideId))}>Accept Ride</Button>
                                )}
                                {/* Usually need Funded status before starting, but allows start if accepted for now based on strict interpretation or logic */}
                                {(Number(rideDetails.status) === RideStatus.Accepted || Number(rideDetails.status) === RideStatus.Funded) && (
                                    <Button onClick={() => handleAction(() => startRide(rideDetails.rideId))} className="bg-purple-600 hover:bg-purple-700">Start Ride</Button>
                                )}
                                {Number(rideDetails.status) === RideStatus.Started && (
                                    <Button onClick={() => handleAction(() => completeRide(rideDetails.rideId))} className="bg-green-600 hover:bg-green-700">Complete Ride</Button>
                                )}

                                <Button variant="outline" onClick={() => handleAction(() => cancelRide(rideDetails.rideId))} className="text-red-500 border-red-200 hover:bg-red-50">Cancel Ride</Button>
                            </div>
                        </div>
                    ) : (
                        <div>Failed to load details or none selected.</div>
                    )}
                </DialogContent>
            </Dialog>
        </div >
    );
}
