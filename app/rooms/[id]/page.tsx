import { notFound } from 'next/navigation'
import { ProtectedRoute } from '@/components/protected-route'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, DollarSign, Calendar, Home, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { getRooms } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'

interface RoomPageProps { params: { id: string } }

export default async function RoomDetailPage({ params }: RoomPageProps) {
  // For now reuse getRooms and find (could add getRoom later via Supabase)
  const rooms = await getRooms()
  const room = rooms.find(r => r.id === params.id)
  if (!room) return notFound()
  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/rooms"><ArrowLeft className="h-4 w-4 mr-2" />Back</Link>
          </Button>
          <h1 className="text-2xl font-bold">Accommodation Details</h1>
        </div>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-xl flex items-center gap-2">
                  {room.type}
                  <Badge variant={room.type === 'Room' ? 'secondary' : 'default'}>{room.type}</Badge>
                </CardTitle>
                <div className="flex items-center text-muted-foreground text-sm">
                  <MapPin className="h-4 w-4 mr-1" />{room.city}{room.suburb && `, ${room.suburb}`}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">{formatCurrency(room.rentWeekly)}</div>
                <div className="text-sm text-muted-foreground">per week</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {room.photos && room.photos.length > 0 && (
              <div className="grid gap-3 md:grid-cols-3">
                {room.photos.map((p, i) => (
                  <img key={i} src={p} alt={`Photo ${i+1}`} className="rounded-lg w-full h-40 object-cover" />
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              {room.bond && <div className="flex items-center"><DollarSign className="h-4 w-4 mr-1" /> Bond: {formatCurrency(room.bond)}</div>}
              {room.moveInDate && <div className="flex items-center"><Calendar className="h-4 w-4 mr-1" /> Available: {formatDate(room.moveInDate)}</div>}
              <div className="flex items-center"><Home className="h-4 w-4 mr-1" /> {room.furnished ? 'Furnished' : 'Unfurnished'}</div>
              {room.minStayWeeks && <div>Minimum stay: {room.minStayWeeks} weeks</div>}
            </div>
            <div>
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line">{room.description}</p>
            </div>
            {room.contact && (
              <div>
                <h2 className="font-semibold mb-2">Contact</h2>
                <p className="text-sm break-all">{room.contact}</p>
              </div>
            )}
            <div className="flex gap-3">
              {room.contact && <Button asChild><a href={room.contact.startsWith('http') ? room.contact : `mailto:${room.contact}`}>Contact</a></Button>}
              <Button variant="outline" asChild><Link href={`/rooms?highlight=${room.id}`}>Save</Link></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}