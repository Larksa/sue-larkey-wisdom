'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getUserSubscription, getPlan } from '@/lib/db';
import type { Subscription, Plan } from '@/lib/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<(Subscription & { plan: Plan }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSubscription() {
      if (user) {
        try {
          const sub = await getUserSubscription(user.id);
          if (sub) {
            const plan = await getPlan(sub.planId);
            if (plan) {
              setSubscription({ ...sub, plan });
            } else {
              setSubscription(null);
            }
          } else {
            setSubscription(null);
          }
        } catch (error) {
          console.error('Error loading subscription:', error);
        } finally {
          setLoading(false);
        }
      }
    }
    loadSubscription();
  }, [user]);

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Welcome section */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.name}!
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Here&apos;s an overview of your account
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Subscription status */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Plan</p>
                  <p className="mt-1 text-xl font-semibold text-gray-900">
                    {loading ? '...' : subscription?.plan.name || 'No plan'}
                  </p>
                </div>
                <span className="text-3xl">💎</span>
              </div>
              {subscription && (
                <p className="mt-2 text-xs text-gray-500">
                  {subscription.status === 'active' ? 'Active' : subscription.status}
                </p>
              )}
            </div>

            {/* Usage stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">AI Chats</p>
                  <p className="mt-1 text-xl font-semibold text-gray-900">0</p>
                </div>
                <span className="text-3xl">💬</span>
              </div>
              <p className="mt-2 text-xs text-gray-500">This month</p>
            </div>

            {/* Credits remaining */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Credits</p>
                  <p className="mt-1 text-xl font-semibold text-gray-900">
                    {loading ? '...' : subscription?.plan.limits.chatMessages === -1 ? '∞' : subscription?.plan.limits.chatMessages || 0}
                  </p>
                </div>
                <span className="text-3xl">🪙</span>
              </div>
              <p className="mt-2 text-xs text-gray-500">Remaining</p>
            </div>

            {/* Next billing */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Next billing</p>
                  <p className="mt-1 text-xl font-semibold text-gray-900">
                    {loading ? '...' : subscription?.currentPeriodEnd 
                      ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
                <span className="text-3xl">📅</span>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                ${subscription?.plan.price || 0}/month
              </p>
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <a
                  href="/dashboard/chat"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-2xl">💬</span>
                  <div>
                    <p className="font-medium text-gray-900">Start AI Chat</p>
                    <p className="text-sm text-gray-600">Chat with AI assistant</p>
                  </div>
                </a>
                <a
                  href="/dashboard/subscription"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-2xl">💳</span>
                  <div>
                    <p className="font-medium text-gray-900">Manage Subscription</p>
                    <p className="text-sm text-gray-600">Update plan or billing</p>
                  </div>
                </a>
                <a
                  href="/dashboard/settings"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-2xl">⚙️</span>
                  <div>
                    <p className="font-medium text-gray-900">Account Settings</p>
                    <p className="text-sm text-gray-600">Update your profile</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}