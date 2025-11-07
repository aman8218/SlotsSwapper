import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common';
import { ROUTES } from '@/utils/constants';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-primary-600 mb-4">404</h1>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to={ROUTES.DASHBOARD}>
          <Button variant="primary">
            <Home size={20} />
            Go to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};