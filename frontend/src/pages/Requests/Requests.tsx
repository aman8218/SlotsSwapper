import React, { useEffect, useState } from 'react';
import { Layout } from '@/components/layout';
import { Card, Button, Loading } from '@/components/common';
import { useSwaps, useEvents } from '@/hooks';
import { useToastContext } from '@/providers/ToastProvider';
import { SwapRequest } from '@/types/swap.types';
import { Check, X, Inbox, Clock, ArrowRightLeft } from 'lucide-react';
import { formatDateTimeRange } from '@/utils/dateHelpers';

export const RequestsPage: React.FC = () => {
  const { 
    incomingRequests, 
    outgoingRequests, 
    isLoading,
    fetchIncomingRequests,
    fetchOutgoingRequests,
    respondToSwap,
    cancelSwapRequest,
  } = useSwaps();
  const { fetchEvents } = useEvents();
  const { success, error: showError } = useToastContext();
  
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');

  useEffect(() => {
    fetchIncomingRequests();
    fetchOutgoingRequests();
  }, []);

  const handleRespond = async (requestId: string, accept: boolean) => {
    try {
      await respondToSwap(requestId, accept);
      success(accept ? 'Swap accepted! 🎉' : 'Swap rejected');
      fetchIncomingRequests();
      fetchEvents(); // Refresh events after swap
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleCancel = async (requestId: string) => {
    if (!window.confirm('Cancel this swap request?')) return;
    
    try {
      await cancelSwapRequest(requestId);
      success('Request cancelled');
      fetchOutgoingRequests();
    } catch (err: any) {
      showError(err.message);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <Loading fullScreen text="Loading requests..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Swap Requests</h1>
          <p className="mt-1 text-gray-600">
            Manage incoming and outgoing swap requests
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`px-4 py-3 font-medium transition-colors relative ${
              activeTab === 'incoming'
                ? 'text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Incoming ({incomingRequests.length})
            {activeTab === 'incoming' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={`px-4 py-3 font-medium transition-colors relative ${
              activeTab === 'outgoing'
                ? 'text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Outgoing ({outgoingRequests.length})
            {activeTab === 'outgoing' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
            )}
          </button>
        </div>

        {/* Content */}
        {activeTab === 'incoming' ? (
          <IncomingRequests
            requests={incomingRequests}
            onRespond={handleRespond}
          />
        ) : (
          <OutgoingRequests
            requests={outgoingRequests}
            onCancel={handleCancel}
          />
        )}
      </div>
    </Layout>
  );
};

// Incoming Requests Component
const IncomingRequests: React.FC<{
  requests: SwapRequest[];
  onRespond: (id: string, accept: boolean) => void;
}> = ({ requests, onRespond }) => {
  if (requests.length === 0) {
    return (
      <Card className="text-center py-12">
        <Inbox size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No incoming requests
        </h3>
        <p className="text-gray-600">
          You'll see swap requests from other users here
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <Card key={request._id}>
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Swap Request
                </h3>
                {request.message && (
                  <p className="text-sm text-gray-600 mt-1 italic">
                    "{request.message}"
                  </p>
                )}
              </div>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                Pending
              </span>
            </div>

            {/* Slots Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Your Slot */}
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="text-xs font-medium text-red-900 mb-2">
                  You give:
                </h4>
                {request.targetSlot && (
                  <>
                    <p className="font-semibold text-gray-900 mb-1">
                      {request.targetSlot.title}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock size={14} />
                      <span>
                        {formatDateTimeRange(
                          request.targetSlot.startTime,
                          request.targetSlot.endTime
                        )}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Arrow */}
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <ArrowRightLeft size={24} className="text-primary-600" />
                </div>
              </div>

              {/* Their Slot */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="text-xs font-medium text-green-900 mb-2">
                  You get:
                </h4>
                {request.requesterSlot && (
                  <>
                    <p className="font-semibold text-gray-900 mb-1">
                      {request.requesterSlot.title}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock size={14} />
                      <span>
                        {formatDateTimeRange(
                          request.requesterSlot.startTime,
                          request.requesterSlot.endTime
                        )}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                onClick={() => onRespond(request._id, false)}
                className="flex-1"
              >
                <X size={18} />
                Reject
              </Button>
              <Button
                variant="primary"
                onClick={() => onRespond(request._id, true)}
                className="flex-1"
              >
                <Check size={18} />
                Accept
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

// Outgoing Requests Component
const OutgoingRequests: React.FC<{
  requests: SwapRequest[];
  onCancel: (id: string) => void;
}> = ({ requests, onCancel }) => {
  if (requests.length === 0) {
    return (
      <Card className="text-center py-12">
        <Inbox size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No outgoing requests
        </h3>
        <p className="text-gray-600">
          Requests you send will appear here
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <Card key={request._id}>
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Pending Request
                </h3>
                {request.message && (
                  <p className="text-sm text-gray-600 mt-1 italic">
                    Your message: "{request.message}"
                  </p>
                )}
              </div>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                Waiting for response
              </span>
            </div>

            {/* Slots Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Your Slot */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-xs font-medium text-blue-900 mb-2">
                  You offered:
                </h4>
                {request.requesterSlot && (
                  <>
                    <p className="font-semibold text-gray-900 mb-1">
                      {request.requesterSlot.title}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock size={14} />
                      <span>
                        {formatDateTimeRange(
                          request.requesterSlot.startTime,
                          request.requesterSlot.endTime
                        )}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Arrow */}
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <ArrowRightLeft size={24} className="text-primary-600" />
                </div>
              </div>

              {/* Their Slot */}
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <h4 className="text-xs font-medium text-purple-900 mb-2">
                  For:
                </h4>
                {request.targetSlot && (
                  <>
                    <p className="font-semibold text-gray-900 mb-1">
                      {request.targetSlot.title}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock size={14} />
                      <span>
                        {formatDateTimeRange(
                          request.targetSlot.startTime,
                          request.targetSlot.endTime
                        )}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2">
              <Button
                variant="ghost"
                onClick={() => onCancel(request._id)}
              >
                Cancel Request
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};