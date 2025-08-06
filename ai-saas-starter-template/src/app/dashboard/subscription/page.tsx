'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getUserSubscription, getPlans, getPlan } from '@/lib/db';
import type { Subscription, Plan } from '@/lib/types';

export default function SubscriptionPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription & { plan: Plan } | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (user) {
        try {
          const [sub, allPlans] = await Promise.all([
            getUserSubscription(user.id),
            getPlans()
          ]);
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
          setPlans(allPlans);
        } catch (error) {
          console.error('Error loading data:', error);
        } finally {
          setLoading(false);
        }
      }
    }
    loadData();
  }, [user]);

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Subscription</h2>
            <p className="mt-1 text-sm text-gray-600">
              Manage your subscription and billing
            </p>
          </div>

          {/* Current plan */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Current Plan</h3>
            {loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : subscription ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-semibold text-gray-900">
                      {subscription.plan.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      ${subscription.plan.price}/month
                    </p>
                  </div>
                  <span className={`px-3 py-1 text-sm rounded-full ${
                    subscription.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {subscription.status}
                  </span>
                </div>
                
                <div className="border-t pt-4">
                  <p className="text-sm text-gray-600">Features included:</p>
                  <ul className="mt-2 space-y-1">
                    <li className="text-sm text-gray-700">
                      • {subscription.plan.limits.chatMessages === -1 ? 'Unlimited' : subscription.plan.limits.chatMessages} chat messages per month
                    </li>
                    <li className="text-sm text-gray-700">
                      • Up to {subscription.plan.limits.users} user{subscription.plan.limits.users > 1 ? 's' : ''}
                    </li>
                    <li className="text-sm text-gray-700">
                      • {subscription.plan.limits.storage} storage
                    </li>
                    {subscription.plan.features.map((feature, index) => (
                      <li key={index} className="text-sm text-gray-700">
                        • {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {subscription.currentPeriodEnd && (
                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600">
                      Next billing date: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-600">No active subscription</p>
            )}
          </div>

          {/* Available plans */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {subscription ? 'Upgrade or Downgrade' : 'Choose a Plan'}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`border rounded-lg p-6 ${
                    subscription?.planId === plan.id 
                      ? 'border-blue-500 ring-2 ring-blue-500' 
                      : 'border-gray-200'
                  }`}
                >
                  <h4 className="text-lg font-semibold text-gray-900">{plan.name}</h4>
                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    ${plan.price}
                    <span className="text-sm font-normal text-gray-600">/month</span>
                  </p>
                  <ul className="mt-4 space-y-2">
                    <li className="text-sm text-gray-700">
                      {plan.limits.chatMessages === -1 ? 'Unlimited' : plan.limits.chatMessages} chat messages
                    </li>
                    <li className="text-sm text-gray-700">
                      Up to {plan.limits.users} user{plan.limits.users > 1 ? 's' : ''}
                    </li>
                    <li className="text-sm text-gray-700">
                      {plan.limits.storage} storage
                    </li>
                    {plan.features.map((feature, index) => (
                      <li key={index} className="text-sm text-gray-700">
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`mt-6 w-full py-2 px-4 rounded-md font-medium ${
                      subscription?.planId === plan.id
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    disabled={subscription?.planId === plan.id}
                  >
                    {subscription?.planId === plan.id ? 'Current Plan' : 'Select Plan'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}