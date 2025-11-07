import React, { useEffect, useState } from 'react';
import { Layout } from '@/components/layout';
import { Card, Button, Loading, Modal } from '@/components/common';
import { useSwaps, useEvents } from '@/hooks';
import { useToastContext } from '@/providers/ToastProvider';
import { Event } from '@/types/event.types'; // FIX: Use Event, not MarketplaceSlot
import { Store, ArrowRightLeft, Clock, AlertCircle } from 'lucide-react';
import { formatDateTimeRange } from '@/utils/dateHelpers';

export const MarketplacePage: React.FC = () => {
  const { marketplaceSlots, isLoading, fetchMarketplace, createSwapRequest } = useSwaps();
  const { swappableEvents, fetchSwappableEvents } = useEvents();
  const { success, error: showError } = useToastContext();
  
  const [selectedSlot, setSelectedSlot] = useState<Event | null>(null); // FIX: Use Event type
  const [mySelectedSlot, setMySelectedSlot] = useState<string>('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    console.log('🔍 Marketplace - Fetching data...');
    fetchMarketplace();
    fetchSwappableEvents();
  }, []);

  // FIX: Add debug logs
  useEffect(() => {
    console.log('📊 Marketplace Slots:', marketplaceSlots);
    console.log('📊 Swappable Events:', swappableEvents);
    console.log('📊 Is Loading:', isLoading);
  }, [marketplaceSlots, swappableEvents, isLoading]);

  const handleRequestSwap = async () => {
    if (!selectedSlot || !mySelectedSlot) return;

    try {
      await createSwapRequest({
        mySlotId: mySelectedSlot,
        theirSlotId: selectedSlot._id,
        message,
      });
      success('Swap request sent!');
      setSelectedSlot(null);
      setMySelectedSlot('');
      setMessage('');
      fetchMarketplace();
    } catch (err: any) {
      showError(err.message);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <Loading fullScreen text="Loading marketplace..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Marketplace</h1>
          <p className="mt-1 text-gray-600">
            Browse available time slots from other users
          </p>
        </div>

        {/* Debug Info - Remove this after fixing */}
        <Card className="bg-blue-50 border-blue-200">
          <p className="text-sm">
            <strong>Debug:</strong> Found {marketplaceSlots.length} marketplace slots, 
            {swappableEvents.length} swappable events
          </p>
        </Card>

        {/* Alert if no swappable events */}
        {swappableEvents.length === 0 && marketplaceSlots.length > 0 && (
          <Card className="bg-amber-50 border-amber-200">
            <div className="flex gap-3">
              <AlertCircle size={24} className="text-amber-600 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-amber-900 mb-1">
                  No swappable events
                </h3>
                <p className="text-sm text-amber-800">
                  You need at least one swappable event to request swaps.
                  Mark your events as swappable from the My Events page.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Marketplace Grid */}
        {marketplaceSlots.length === 0 ? (
          <Card className="text-center py-12">
            <Store size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No slots available
            </h3>
            <p className="text-gray-600 mb-4">
              Other users haven't marked any events as swappable yet.
            </p>
            <p className="text-sm text-gray-500">
              You can mark your own events as swappable and they'll appear here for other users.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {marketplaceSlots.map((slot) => (
              <Card key={slot._id} className="flex flex-col h-full" hover>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {slot.title}
                </h3>
                {slot.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {slot.description}
                  </p>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                  <Clock size={16} />
                  <span>{formatDateTimeRange(slot.startTime, slot.endTime)}</span>
                </div>
                <div className="mt-auto">
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => setSelectedSlot(slot)}
                    disabled={swappableEvents.length === 0}
                  >
                    <ArrowRightLeft size={18} />
                    Request Swap
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Swap Request Modal */}
      <Modal
        isOpen={!!selectedSlot}
        onClose={() => {
          setSelectedSlot(null);
          setMySelectedSlot('');
          setMessage('');
        }}
        title="Request Swap"
        size="md"
      >
        {selectedSlot && (
          <div className="space-y-6">
            {/* Their Slot */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                They're offering:
              </h4>
              <Card padding="sm" className="bg-primary-50 border-primary-200">
                <h3 className="font-semibold text-gray-900">{selectedSlot.title}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {formatDateTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                </p>
              </Card>
            </div>

            {/* Your Slot Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select your slot to offer:
              </label>
              <select
                value={mySelectedSlot}
                onChange={(e) => setMySelectedSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Choose a slot...</option>
                {swappableEvents.map((event) => (
                  <option key={event._id} value={event._id}>
                    {event.title} - {formatDateTimeRange(event.startTime, event.endTime)}
                  </option>
                ))}
              </select>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a message to your swap request..."
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedSlot(null);
                  setMySelectedSlot('');
                  setMessage('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleRequestSwap}
                disabled={!mySelectedSlot}
                className="flex-1"
              >
                Send Request
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};