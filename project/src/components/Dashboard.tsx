import { useAuth } from '../hooks/useAuth';
import { Users, Shield, UserCheck, Activity } from 'lucide-react';

export function Dashboard() {
  const { user } = useAuth();

  const stats = [
    {
      label: 'Your Role',
      value: user?.role === 'admin' ? 'Administrator' : 'User',
      icon: Shield,
      color: 'bg-emerald-500',
    },
    {
      label: 'Account Status',
      value: 'Active',
      icon: UserCheck,
      color: 'bg-blue-500',
    },
    {
      label: 'Email Verified',
      value: 'Yes',
      icon: Activity,
      color: 'bg-orange-500',
    },
  ];

  if (user?.role === 'admin') {
    stats.push({
      label: 'Admin Access',
      value: 'Full',
      icon: Users,
      color: 'bg-purple-500',
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.first_name || user?.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer">
            <h3 className="font-medium text-gray-900">Update Profile</h3>
            <p className="text-sm text-gray-500 mt-1">Change your personal information</p>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer">
            <h3 className="font-medium text-gray-900">Security Settings</h3>
            <p className="text-sm text-gray-500 mt-1">Manage your password and security</p>
          </div>
          {user?.role === 'admin' && (
            <>
              <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer">
                <h3 className="font-medium text-gray-900">User Management</h3>
                <p className="text-sm text-gray-500 mt-1">View and manage all users</p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer">
                <h3 className="font-medium text-gray-900">System Logs</h3>
                <p className="text-sm text-gray-500 mt-1">View system activity logs</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
