import { User, Subscription, Plan, Chat, Message } from './types';
import usersData from '@/data/users.json';
import subscriptionsData from '@/data/subscriptions.json';
import plansData from '@/data/plans.json';
import chatsData from '@/data/chats.json';

// Simulate async database operations with JSON files
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// User operations
export async function getUser(userId: string): Promise<User | null> {
  try {
    await delay(50); // Simulate network delay
    return (usersData as User[]).find(user => user.id === userId) || null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    await delay(50);
    return (usersData as User[]).find(user => user.email === email) || null;
  } catch (error) {
    console.error('Error fetching user by email:', error);
    return null;
  }
}

export async function createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
  await delay(100);
  const newUser: User = {
    ...userData,
    id: `user_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  // In a real app, we'd persist this to the JSON file
  return newUser;
}

// Subscription operations
export async function getUserSubscription(userId: string): Promise<(Subscription & { plan: Plan }) | null> {
  try {
    await delay(50);
    const subscription = (subscriptionsData as Subscription[]).find(sub => sub.userId === userId && sub.status === 'active');
    if (!subscription) return null;
    
    const plan = await getPlan(subscription.planId);
    if (!plan) return null;
    
    return { ...subscription, plan };
  } catch (error) {
    console.error('Error fetching user subscription:', error);
    return null;
  }
}

export async function createSubscription(subscriptionData: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>): Promise<Subscription> {
  await delay(100);
  const newSubscription: Subscription = {
    ...subscriptionData,
    id: `sub_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return newSubscription;
}

export async function updateSubscription(subscriptionId: string, updates: Partial<Subscription>): Promise<Subscription | null> {
  await delay(100);
  const subscription = (subscriptionsData as Subscription[]).find(sub => sub.id === subscriptionId);
  if (!subscription) return null;
  
  const updated = {
    ...subscription,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return updated;
}

// Plan operations
export async function getPlans(): Promise<Plan[]> {
  try {
    await delay(50);
    return plansData as Plan[];
  } catch (error) {
    console.error('Error fetching plans:', error);
    return [];
  }
}

export async function getPlan(planId: string): Promise<Plan | null> {
  try {
    await delay(50);
    return (plansData as Plan[]).find(plan => plan.id === planId) || null;
  } catch (error) {
    console.error('Error fetching plan:', error);
    return null;
  }
}

// Chat operations
export async function getUserChats(userId: string): Promise<Chat[]> {
  try {
    await delay(50);
    return (chatsData as Chat[]).filter(chat => chat.userId === userId);
  } catch (error) {
    console.error('Error fetching user chats:', error);
    return [];
  }
}

export async function getChat(chatId: string, userId: string): Promise<Chat | null> {
  await delay(50);
  const chat = (chatsData as Chat[]).find(chat => chat.id === chatId && chat.userId === userId);
  return chat || null;
}

export async function createChat(userId: string, title: string): Promise<Chat> {
  await delay(100);
  const newChat: Chat = {
    id: `chat_${Date.now()}`,
    userId,
    title,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
  };
  return newChat;
}

export async function addMessage(chatId: string, message: Omit<Message, 'id' | 'createdAt'>): Promise<Message> {
  await delay(100);
  const newMessage: Message = {
    ...message,
    id: `msg_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  return newMessage;
}

// Utility functions
export async function checkUserAccess(userId: string, feature: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId);
  if (!subscription) return false;
  
  const plan = await getPlan(subscription.planId);
  if (!plan) return false;
  
  // Check feature limits based on plan
  switch (feature) {
    case 'chat':
      return plan.limits.chatMessages === -1 || plan.limits.chatMessages > 0;
    case 'team':
      return plan.limits.users > 1;
    default:
      return false;
  }
}

export async function getRemainingChatMessages(userId: string): Promise<number | null> {
  const subscription = await getUserSubscription(userId);
  if (!subscription) return 0;
  
  const plan = await getPlan(subscription.planId);
  if (!plan) return 0;
  
  if (plan.limits.chatMessages === -1) return null; // Unlimited
  
  // In a real app, we'd count actual usage
  // For now, return the plan limit
  return plan.limits.chatMessages;
}