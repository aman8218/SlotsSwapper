// components/EventCard.tsx
import React from 'react';
import { Event, EventStatus } from '@/types/event.types';
import { Card, Button } from '@/components/common';
import { Trash2, Clock } from 'lucide-react';
import { formatDateTimeRange } from '@/utils/dateHelpers';
import { EVENT_STATUS_LABELS } from '@/utils/constants';

export interface EventCardProps {
  event: Event;
  onStatusChange: (eventId: string, status: EventStatus) => void;
  onDelete: (eventId: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onStatusChange, onDelete }) => {
  const getStatusBadge = (status: EventStatus) => {
    const badges = {
      [EventStatus.BUSY]: 'bg-gray-100 text-gray-700',
      [EventStatus.SWAPPABLE]: 'bg-green-100 text-green-700',
      [EventStatus.SWAP_PENDING]: 'bg-yellow-100 text-yellow-700',
    };
    return badges[status];
  };

  const canChangeStatus = event.status !== EventStatus.SWAP_PENDING;

  return (
    <Card className="flex flex-col h-full">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">{event.title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(event.status)}`}>
          {EVENT_STATUS_LABELS[event.status]}
        </span>
      </div>

      {event.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{event.description}</p>
      )}

      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <Clock size={16} />
        <span>{formatDateTimeRange(event.startTime, event.endTime)}</span>
      </div>

      <div className="mt-auto space-y-2">
        {canChangeStatus && (
          <select
            value={event.status}
            onChange={(e) => onStatusChange(event._id, e.target.value as EventStatus)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
          >
            <option value={EventStatus.BUSY}>Keep Busy</option>
            <option value={EventStatus.SWAPPABLE}>Make Swappable</option>
          </select>
        )}

        {canChangeStatus && (
          <Button
            variant="danger"
            size="sm"
            fullWidth
            onClick={() => onDelete(event._id)}
          >
            <Trash2 size={16} />
            Delete
          </Button>
        )}

        {!canChangeStatus && (
          <p className="text-xs text-gray-500 text-center py-2">
            Cannot modify event with pending swap
          </p>
        )}
      </div>
    </Card>
  );
};
