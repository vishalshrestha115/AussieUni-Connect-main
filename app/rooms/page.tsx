"use client"

import { useCallback, useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { MapPin, DollarSign, Calendar, Home, Share2, Plus } from "lucide-react"
import { getRooms } from "@/lib/api"
import { formatCurrency, formatDate } from "@/lib/format"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { Room } from "@/types"
import { JobSkeleton as RoomSkeleton } from "@/components/skeletons"

export default function RoomsPage() {
  const { toast } = useToast()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)

  const fetchRooms = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getRooms()
      setRooms(data)
    } catch (err) {
      toast({ title: "Error", description: "Failed to load rooms", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchRooms()
  }, [fetchRooms])

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Available Rooms</h1>
          <Button asChild>
            <Link href="/rooms/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Room
            </Link>
          </Button>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <RoomSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && rooms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <Card key={room.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <CardTitle className="text-lg">{room.type}</CardTitle>
                        <Badge variant={room.type === "Room" ? "secondary" : "default"}>
                          {room.type}
                        </Badge>
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-1" />
                        {room.city}
                        {room.suburb && `, ${room.suburb}`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {formatCurrency(room.rentWeekly)}
                      </div>
                      <div className="text-sm text-muted-foreground">per week</div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {room.photos?.length! > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {room.photos!.slice(0, 2).map((photo, index) => (
                        <img
                          key={index}
                          src={photo || "/placeholder.svg"}
                          alt={`Room photo ${index + 1}`}
                          className="rounded-lg h-24 w-full object-cover"
                        />
                      ))}
                    </div>
                  )}

                  <p className="text-muted-foreground line-clamp-2">{room.description}</p>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {room.bond && (
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                        Bond: {formatCurrency(room.bond)}
                      </div>
                    )}
                    {room.moveInDate && (
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                        Available: {formatDate(room.moveInDate)}
                      </div>
                    )}
                    <div className="flex items-center">
                      <Home className="h-4 w-4 mr-1 text-muted-foreground" />
                      {room.furnished ? "Furnished" : "Unfurnished"}
                    </div>
                    {room.minStayWeeks && (
                      <div className="text-muted-foreground">Min stay: {room.minStayWeeks} weeks</div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex gap-2">
                      <Button size="sm">Contact</Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/rooms/${room.id}`}>View Details</Link>
                      </Button>

                      {/* Share Menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-muted-foreground">
                            <Share2 className="h-4 w-4 mr-1" />
                            Share
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {/* Facebook */}
                          <DropdownMenuItem
                            onClick={async () => {
                              const url = `${window.location.origin}/rooms/${room.id}`
                              const details = `Check out this room in ${room.city}${room.suburb ? ", " + room.suburb : ""
                                } for $${room.rentWeekly}/week.\n${url}`
                              try {
                                await navigator.clipboard.writeText(details)
                                toast({
                                  title: "Copied!",
                                  description: "Room details copied. Paste in Facebook post.",
                                })
                              } catch {
                                toast({
                                  title: "Copy failed",
                                  description: "Could not copy room details.",
                                  variant: "destructive",
                                })
                              }
                              window.open(
                                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
                                "_blank"
                              )
                            }}
                          >
                            Facebook
                          </DropdownMenuItem>

                          {/* Instagram */}
                          <DropdownMenuItem
                            onClick={async () => {
                              const url = `${window.location.origin}/rooms/${room.id}`
                              const details = `Check out this room in ${room.city}${room.suburb ? ", " + room.suburb : ""
                                } for $${room.rentWeekly}/week.\n${url}`
                              try {
                                await navigator.clipboard.writeText(details)
                                toast({
                                  title: "Copied!",
                                  description: "Room details copied. Paste in Instagram story or bio.",
                                })
                              } catch {
                                toast({
                                  title: "Copy failed",
                                  description: "Could not copy room details.",
                                  variant: "destructive",
                                })
                              }
                            }}
                          >
                            Instagram
                          </DropdownMenuItem>

                          {/* LinkedIn */}
                          <DropdownMenuItem
                            onClick={async () => {
                              const url = `${window.location.origin}/rooms/${room.id}`
                              const details = `Check out this room in ${room.city}${room.suburb ? ", " + room.suburb : ""
                                } for $${room.rentWeekly}/week.\n${url}`
                              try {
                                await navigator.clipboard.writeText(details)
                                toast({
                                  title: "Copied!",
                                  description: "Room details copied. Paste in LinkedIn post.",
                                })
                              } catch {
                                toast({
                                  title: "Copy failed",
                                  description: "Could not copy room details.",
                                  variant: "destructive",
                                })
                              }
                              window.open(
                                `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
                                "_blank"
                              )
                            }}
                          >
                            LinkedIn
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && rooms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No rooms found. Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}
