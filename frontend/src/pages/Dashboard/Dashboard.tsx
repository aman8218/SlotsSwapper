import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout';
import { Card, Button, Loading } from '@/components/common';
import { useAuth, useEvents, useSwaps } from '@/hooks';
import { Calendar, ArrowRightLeft, Bell, Plus } from 'lucide-react';
import { ROUTES } from '@/utils/constants';

export const DashboardPage: React.FC = () => {
  // FIX: Destructure correctly from useAuth
  const { user, isLoading: authLoading } = useAuth();
  const { events, fetchEvents, isLoading: eventsLoading } = useEvents();
  const { incomingRequests, fetchIncomingRequests, isLoading: swapsLoading } = useSwaps();

  useEffect(() => {
    // Only fetch if user is loaded
    if (user) {
      fetchEvents();
      fetchIncomingRequests();
    }
  }, [user]);

  // Show loading while auth is being checked
  if (authLoading) {
    return (
      <Layout>
        <Loading fullScreen text="Loading dashboard..." />
      </Layout>
    );
  }

  // Handle case where user might not be loaded yet
  if (!user) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Loading user information...</p>
        </div>
      </Layout>
    );
  }

  const stats = [
    {
      icon: Calendar,
      label: 'My Events',
      value: events.length,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      link: ROUTES.MY_EVENTS,
      action: 'View All',
    },
    {
      icon: ArrowRightLeft,
      label: 'Marketplace',
      value: '—',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      link: ROUTES.MARKETPLACE,
      action: 'Browse Slots',
    },
    {
      icon: Bell,
      label: 'Pending Requests',
      value: incomingRequests.length,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      link: ROUTES.REQUESTS,
      action: 'View Requests',
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.name?.split(' ')[0] || 'User'}! 👋
            </h1>
            <p className="mt-1 text-gray-600">
              Manage your schedule and swap time slots with others
            </p>
          </div>
          <Link to={ROUTES.CREATE_EVENT}>
            <Button variant="primary" className="gap-2">
              <Plus size={20} />
              Create Event
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <Card key={stat.label} className="text-center">
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${stat.bgColor} mb-4`}>
                <stat.icon size={32} className={stat.color} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{stat.label}</h3>
              <p className="text-4xl font-bold text-gray-900 mb-4">{stat.value}</p>
              <Link to={stat.link}>
                <Button variant={stat.label === 'Marketplace' ? 'primary' : 'ghost'} size="sm">
                  {stat.action}
                </Button>
              </Link>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to={ROUTES.CREATE_EVENT}
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <Plus size={20} className="text-primary-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Create New Event</h3>
                <p className="text-sm text-gray-600">Add to your calendar</p>
              </div>
            </Link>

            <Link
              to={ROUTES.MARKETPLACE}
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                <ArrowRightLeft size={20} className="text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Browse Marketplace</h3>
                <p className="text-sm text-gray-600">Find slots to swap</p>
              </div>
            </Link>
          </div>
        </Card>

        {/* Recent Activity */}
        {incomingRequests.length > 0 && (
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Pending Swap Requests ({incomingRequests.length})
              </h2>
              <Link to={ROUTES.REQUESTS}>
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {incomingRequests.slice(0, 3).map((request) => (
                <div
                  key={request._id}
                  className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-200 rounded-full flex items-center justify-center">
                      <Bell size={20} className="text-amber-700" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">New swap request</p>
                      <p className="text-sm text-gray-600">
                        Someone wants to swap with your event
                      </p>
                    </div>
                  </div>
                  <Link to={ROUTES.REQUESTS}>
                    <Button variant="primary" size="sm">Review</Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};
