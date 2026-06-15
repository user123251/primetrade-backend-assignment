import { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { UsersList } from './components/UsersList';
import { Profile } from './components/Profile';
import { TasksList } from './components/TasksList';
import { Loader2 } from 'lucide-react';

type AuthState = 'login' | 'register';
type Tab = 'dashboard' | 'users' | 'profile' | 'tasks';

function AuthScreen() {
  const [authState, setAuthState] = useState<AuthState>('login');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.596-3.752z" />
            </svg>
          </div>
          <span className="font-bold text-2xl text-gray-900">AuthApp</span>
        </div>
        <p className="text-gray-500">Secure authentication with role-based access</p>
      </div>

      {authState === 'login' ? (
        <div className="w-full">
          <LoginForm />
          <p className="text-center text-gray-500 text-sm mt-6">
            Don't have an account?{' '}
            <button
              onClick={() => setAuthState('register')}
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Create one
            </button>
          </p>
        </div>
      ) : (
        <RegisterForm onSwitchToLogin={() => setAuthState('login')} />
      )}
    </div>
  );
}

function MainApp() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'tasks' && <TasksList />}
        {activeTab === 'users' && user.role === 'admin' && <UsersList />}
        {activeTab === 'profile' && <Profile />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;
