'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { ChatInterface } from '@/components/chat/chat-interface';

export default function ChatPage() {
  // TODO: Get user type from auth context or user profile
  const [userType] = useState<'teacher' | 'parent' | 'carer' | 'professional'>('teacher');
  
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="h-[calc(100vh-4rem)] flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Sue Larkey AI Assistant</h2>
            <p className="mt-1 text-sm text-gray-600">
              Get expert autism support based on 30+ years of experience
            </p>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <ChatInterface userType={userType} />
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}