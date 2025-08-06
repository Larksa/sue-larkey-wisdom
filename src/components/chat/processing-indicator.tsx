'use client';

interface ProcessingIndicatorProps {
  status: string;
  activeAgents: string[];
}

const agentDescriptions: Record<string, string> = {
  'sensory-processing': 'Analyzing sensory needs',
  'behavior-analysis': 'Understanding behavior patterns',
  'communication-strategy': 'Developing communication approaches',
  'executive-function': 'Planning organization strategies',
  'anxiety-management': 'Identifying calming techniques',
  'iep-planning': 'Preparing educational plans',
};

export function ProcessingIndicator({ status, activeAgents }: ProcessingIndicatorProps) {
  return (
    <div className="absolute bottom-20 left-4 right-4 bg-white border border-purple-200 rounded-lg p-4 shadow-lg">
      <div className="flex items-center space-x-3">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" />
          <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">{status}</p>
          {activeAgents.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-1">Active Experts:</p>
              <div className="flex flex-wrap gap-1">
                {activeAgents.map((agent) => (
                  <span
                    key={agent}
                    className="inline-block px-2 py-0.5 text-xs bg-purple-50 text-purple-700 rounded-full"
                    title={agentDescriptions[agent] || agent}
                  >
                    {agent.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-3 text-xs text-gray-500">
        Drawing from 30+ years of autism expertise...
      </div>
    </div>
  );
}