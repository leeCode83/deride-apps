"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useUser } from "@/hooks/useUser";
import { Ride, RideStatus } from "@/lib/contracts";
import { formatUnits, parseUnits } from "viem";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function Home() {
  const {
    requestRide,
    isWritePending,
    getRiderRides,
    cancelRide,
    fundRide,
    approveUSDC,
    confirmArrival,
    getRide
  } = useUser();

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [distance, setDistance] = useState("");
  const [notes, setNotes] = useState("");

  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [isLoadingRides, setIsLoadingRides] = useState(true);

  // Details State
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Fetch rider rides
  const fetchRides = async () => {
    const rides = await getRiderRides();
    setMyRides(rides || []);
    setIsLoadingRides(false);
  };

  useEffect(() => {
    fetchRides();
    const interval = setInterval(fetchRides, 5000); // Polling every 5s
    return () => clearInterval(interval);
  }, [getRiderRides]);


  const handleRequestRide = async () => {
    if (!pickup || !destination || !distance) return;
    try {
      await requestRide(pickup, destination, BigInt(distance), notes);
      setPickup("");
      setDestination("");
      setDistance("");
      setNotes("");
      setIsRequestOpen(false);
    } catch (e) {
      console.error("Request failed", e);
    }
  };

  const openRideDetails = async (ride: Ride) => {
    // Optimistically set selected ride from list
    setSelectedRide(ride);
    setIsDetailsOpen(true);

    // Optionally fetch fresh details if needed, but list might be enough.
    // If we want fresh data specifically:
    setIsLoadingDetails(true);
    try {
      const freshData = await getRide(ride.rideId);
      if (freshData) setSelectedRide(freshData as unknown as Ride);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleAction = async (action: () => void) => {
    await action();
    setIsDetailsOpen(false);
    setTimeout(fetchRides, 5000);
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
    return formatUnits(val, 6) + " USDC";
  };

  return (
    <div className="container mx-auto py-10 px-4 space-y-8">

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Rides</h1>
          <p className="text-neutral-500">View your ride history and status.</p>
        </div>

        <Dialog open={isRequestOpen} onOpenChange={setIsRequestOpen}>
          <DialogTrigger asChild>
            <Button>Request a Ride</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request a Ride</DialogTitle>
              <DialogDescription>Enter your trip details to find a driver.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="pickup">Pickup Location</Label>
                <input
                  id="pickup"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
                  placeholder="e.g. Central Station"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <input
                  id="destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
                  placeholder="e.g. City Mall"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="distance">Est. Distance (km)</Label>
                <input
                  id="distance"
                  type="number"
                  min="0"
                  onKeyDown={(e) => {
                    if (e.key === "-" || e.key === "e") e.preventDefault();
                  }}
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
                  placeholder="5"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="flex min-h-[80px] w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
                  placeholder="Additional instructions..."
                />
              </div>
              <Button className="w-full" onClick={handleRequestRide} disabled={isWritePending}>
                {isWritePending ? <Loader2 className="animate-spin" /> : "Request Ride"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoadingRides ? (
          <div className="col-span-full py-20 flex justify-center text-neutral-500">
            <Loader2 className="animate-spin h-8 w-8" />
          </div>
        ) : myRides.length > 0 ? (
          myRides.map((ride) => (
            <Card key={ride.rideId.toString()} className="dark:bg-black dark:border-neutral-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Order #{ride.rideId.toString()}</CardTitle>
                {getStatusBadge(Number(ride.status))}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(ride.fare)}</div>
                <p className="text-xs text-neutral-500 mt-1">{ride.distance.toString()} km</p>

                <div className="mt-4 space-y-2 text-sm">
                  <div>
                    <span className="text-neutral-500 text-xs block">Pickup</span>
                    <span className="font-medium">{ride.pickupLocation}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-xs block">Destination</span>
                    <span className="font-medium">{ride.destination}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant="outline" onClick={() => openRideDetails(ride)}>
                  View Details
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-neutral-500">
            You haven't requested any rides yet.
          </div>
        )}
      </div>

      {/* Ride Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ride Details #{selectedRide?.rideId.toString()}</DialogTitle>
            <DialogDescription>Manage your ride status and payments.</DialogDescription>
          </DialogHeader>

          {selectedRide && (
            <div className="space-y-4 py-4">
              {isLoadingDetails && <div className="text-center text-xs text-neutral-500">Updating details...</div>}

              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-neutral-500">Status:</span>
                <span>{getStatusBadge(Number(selectedRide.status))}</span>

                <span className="text-neutral-500">Fare:</span>
                <span className="font-mono">{formatCurrency(selectedRide.fare)}</span>

                <span className="text-neutral-500">Driver:</span>
                <span className="truncate">{selectedRide.driver === "0x0000000000000000000000000000000000000000" ? "Pending..." :
                  selectedRide.driver.slice(0, 6) + "..." + selectedRide.driver.slice(-4)}
                </span>

                <div className="col-span-2 border-t pt-2 mt-2">
                  <span className="text-neutral-500 block mb-1">Pickup</span>
                  <div>{selectedRide.pickupLocation}</div>
                </div>
                <div className="col-span-2">
                  <span className="text-neutral-500 block mb-1">Destination</span>
                  <div>{selectedRide.destination}</div>
                </div>
                <div className="col-span-2">
                  <span className="text-neutral-500 block mb-1">Notes</span>
                  <div>{selectedRide.notes || "-"}</div>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-4 pt-4 border-t">
                {/* Actions based on Status */}

                {Number(selectedRide.status) === RideStatus.Requested && (
                  <Button
                    variant="destructive"
                    onClick={() => handleAction(() => cancelRide(selectedRide.rideId))}
                  >
                    Cancel Request
                  </Button>
                )}

                {Number(selectedRide.status) === RideStatus.Accepted && (
                  <div className="flex flex-col gap-2">
                    <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                      Driver accepted! Please approve USDC then fund the ride.
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1" variant="secondary" onClick={() => handleAction(() => approveUSDC(selectedRide.fare))}>
                        1. Approve USDC
                      </Button>
                      <Button className="flex-1" onClick={() => handleAction(() => fundRide(selectedRide.rideId))}>
                        2. Fund Ride
                      </Button>
                    </div>
                  </div>
                )}

                {Number(selectedRide.status) === RideStatus.Funded && (
                  <div className="text-sm text-center text-neutral-500 bg-neutral-100 p-2 rounded">
                    Ride funded. Waiting for driver to start.
                  </div>
                )}

                {Number(selectedRide.status) === RideStatus.Started && (
                  <div className="text-sm text-center text-blue-600 bg-blue-50 p-2 rounded">
                    Ride in progress. Have a safe trip!
                  </div>
                )}

                {Number(selectedRide.status) === RideStatus.CompletedByDriver && (
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleAction(() => confirmArrival(selectedRide.rideId))}
                  >
                    Confirm Arrival & Release Funds
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>


    </div>
  );
}
