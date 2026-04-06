import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase/admin';
import { getEventsByOrganizer } from '@/data/events';
import { EventCard } from '@/components/EventCard';

export default async function MyEventsPage() {
 
  const cookieStore = await cookies();
  const token = cookieStore.get('firebase-auth-token')?.value;

  if (!token) {
    redirect('/login?callbackUrl=/my-events');
  }

  let user;
  try {
    user = await adminAuth.verifyIdToken(token);
  } catch (error) {
    redirect('/login');
  }

  const myEvents = await getEventsByOrganizer(user.uid);

  return (
    <div className="container mx-auto py-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mis Eventos</h1>
          <p className="text-muted-foreground">Administra los eventos que has organizado.</p>
        </div>
        <Button asChild>
          <Link href="/events/create">Crear Nuevo Evento</Link>
        </Button>
      </header>

      {myEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <p className="text-lg font-medium">Aún no has creado eventos.</p>
          <Button asChild variant="link">
            <Link href="/events/create">Organizar ahora</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myEvents.map((event) => (
            <EventCard 
              key={event.id} 
              event={event} 
              currentUserId={user.uid} 
            />
          ))}
        </div>
      )}
    </div>
  );
}