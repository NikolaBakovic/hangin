import React, { useState } from 'react';
import { User } from '../../types';

interface LoginScreenProps {
  users: User[];
  onLogin: (email: string) => void;
  onNavigateToRegister: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ users, onLogin, onNavigateToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); 

  const handleLogin = () => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      onLogin(user.email);
      setError('');
    } else {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <p className="text-center text-black-600 mb-8 font-bold"> Dobrodošli u</p>
        <h1 className="text-6xl font-bold text-center mb-2 text-primary font-blue-winter">Hangin'</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mejl</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lozinka</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            onClick={handleLogin}
            className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary-dark transition font-figtree"
          >
            Uloguj se
          </button>

          <button
            onClick={onNavigateToRegister}
            className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-200 transition font-figtree"
          >
            Registruj Se
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;