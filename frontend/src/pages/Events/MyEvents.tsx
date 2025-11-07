// pages/MyEventsPage.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout';
import { Button, Card, Loading } from '@/components/common';
import { useEvents } from '@/hooks';
import { useToastContext } from '@/providers/ToastProvider';
import { Event, EventStatus } from '@/types/event.types';
import { Plus, Calendar, Trash2, Clock } from 'lucide-react';
import { formatDateTime, formatDateTimeRange } from '@/utils/dateHelpers';
import { EVENT_STATUS_LABELS, ROUTES } from '@/utils/constants';
import { EventCard } from '@/components/common/Card'; // Ensure this is imported

export const MyEventsPage: React.FC = () => {
  const navigate = useNavigate();
  const { events, isLoading, fetchEvents, updateEventStatus, deleteEvent } = useEvents();
  const { success, error: showError } = useToastContext();
  const [filter, setFilter] = React.useState<'all' | EventStatus>('all');

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = filter === 'all' ? events : events.filter((e) => e.status === filter);

  const handleStatusChange = async (eventId: string, newStatus: EventStatus) => {
    try {
      await updateEventStatus(eventId, newStatus);
      success(`Event status updated to ${EVENT_STATUS_LABELS[newStatus]}`);
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      await deleteEvent(eventId);
      success('Event deleted successfully');
    } catch (err: any) {
      showError(err.message);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <Loading fullScreen text="Loading events..." />
      </Layout>
    );
  }

  const statusCounts = {
    all: events.length,
    [EventStatus.BUSY]: events.filter((e) => e.status === EventStatus.BUSY).length,
    [EventStatus.SWAPPABLE]: events.filter((e) => e.status === EventStatus.SWAPPABLE).length,
    [EventStatus.SWAP_PENDING]: events.filter((e) => e.status === EventStatus.SWAP_PENDING).length,
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
            <p className="mt-1 text-gray-600">Manage your calendar and availability</p>
          </div>
          <Button variant="primary" onClick={() => navigate(ROUTES.CREATE_EVENT)}>
            <Plus size={20} />
            Create Event
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            All ({statusCounts.all})
          </button>
          <button
            onClick={() => setFilter(EventStatus.BUSY)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === EventStatus.BUSY
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Busy ({statusCounts[EventStatus.BUSY]})
          </button>
          <button
            onClick={() => setFilter(EventStatus.SWAPPABLE)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === EventStatus.SWAPPABLE
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Swappable ({statusCounts[EventStatus.SWAPPABLE]})
          </button>
          <button
            onClick={() => setFilter(EventStatus.SWAP_PENDING)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === EventStatus.SWAP_PENDING
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Pending ({statusCounts[EventStatus.SWAP_PENDING]})
          </button>
        </div>

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <Card className="text-center py-12">
            <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-600 mb-6">Create your first event to get started</p>
            <Button variant="primary" onClick={() => navigate(ROUTES.CREATE_EVENT)}>
              Create Event
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
