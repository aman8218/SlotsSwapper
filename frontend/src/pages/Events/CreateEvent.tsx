import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Layout } from '@/components/layout';
import { Button, Input, Card } from '@/components/common';
import { useEvents } from '@/hooks';
import { useToastContext } from '@/providers/ToastProvider';
import { createEventSchema } from '@/utils/validators';
import { CreateEventData } from '@/types/event.types';
import { ROUTES } from '@/utils/constants';
import { ArrowLeft, Calendar } from 'lucide-react';

export const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();
  const { createEvent } = useEvents();
  const { success, error: showError } = useToastContext();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateEventData>({
    resolver: zodResolver(createEventSchema),
  });

  const onSubmit = async (data: CreateEventData) => {
    try {
      await createEvent(data);
      success('Event created successfully!');
      navigate(ROUTES.MY_EVENTS);
    } catch (err: any) {
      showError(err.message);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6 px-4 sm:px-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(ROUTES.MY_EVENTS)}
          className="gap-2"
        >
          <ArrowLeft size={20} />
          Back to Events
        </Button>

        <Card>
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Event</h1>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              {...register('title')}
              label="Event Title"
              placeholder="e.g., Team Meeting, Focus Time"
              error={errors.title?.message}
              fullWidth
              required
            />

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Description (Optional)
              </label>
              <textarea
                {...register('description')}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                placeholder="Add details about your event..."
                rows={4}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Mobile-friendly datetime inputs */}
            <div className="grid grid-cols-1 gap-5">
              {/* Start Time */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Start Time <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    {...register('startTime')}
                    type="datetime-local"
                    className="w-full px-3.5 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent
                    text-base sm:text-sm
                    [&::-webkit-calendar-picker-indicator]:cursor-pointer
                    [&::-webkit-calendar-picker-indicator]:opacity-100
                    [&::-webkit-calendar-picker-indicator]:absolute
                    [&::-webkit-calendar-picker-indicator]:right-2
                    [&::-webkit-calendar-picker-indicator]:w-6
                    [&::-webkit-calendar-picker-indicator]:h-6
                    [&::-webkit-calendar-picker-indicator]:hover:bg-gray-100
                    [&::-webkit-calendar-picker-indicator]:rounded"
                  />
                  <Calendar 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none sm:hidden " 
                    size={20}
                  />
                </div>
                {errors.startTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                )}
              </div>

              {/* End Time */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  End Time <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    {...register('endTime')}
                    type="datetime-local"
                    className="w-full px-3.5 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent
                    text-base sm:text-sm
                    [&::-webkit-calendar-picker-indicator]:cursor-pointer
                    [&::-webkit-calendar-picker-indicator]:opacity-100
                    [&::-webkit-calendar-picker-indicator]:absolute
                    [&::-webkit-calendar-picker-indicator]:right-2
                    [&::-webkit-calendar-picker-indicator]:w-6
                    [&::-webkit-calendar-picker-indicator]:h-6
                    [&::-webkit-calendar-picker-indicator]:hover:bg-gray-100
                    [&::-webkit-calendar-picker-indicator]:rounded"
                  />
                  <Calendar 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none sm:hidden" 
                    size={20}
                  />
                </div>
                {errors.endTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate(ROUTES.MY_EVENTS)}
                className="w-full sm:flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                className="w-full sm:flex-1"
              >
                Create Event
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </Layout>
  );
};