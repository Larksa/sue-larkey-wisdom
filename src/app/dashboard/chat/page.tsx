'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';

export default function ChatPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">AI Chat</h2>
            <p className="mt-1 text-sm text-gray-600">
              Chat with your AI assistant
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600">
              AI chat interface coming soon...
            </p>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}