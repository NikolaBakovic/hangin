import React, { useState, useEffect } from 'react';
import LoginScreen from './components/screens/LoginScreen';
import RegisterScreen from './components/screens/RegisterScreen';
import MainScreen from './components/screens/MainScreen';
import EventsScreen from './components/screens/EventsScreen';
import FriendsScreen from './components/screens/FriendsScreen';
import AccountScreen from './components/screens/AccountScreen';
import { INITIAL_USERS } from './data/users';
import { UserData, Screen } from './types';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('login');
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({ 
    lat: 44.8176, 
    lng: 20.4568 
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          setUserLocation({ lat: 44.8176, lng: 20.4568 });
        }
      );
    }
  }, []);

  const handleLogin = (email: string) => {
    setCurrentUser({ email });
    setScreen('main');
  };

  const handleRegister = (email: string, password: string, name: string, surname: string) => {
    setUsers([...users, { email, password }]);
    setCurrentUser({ email, name, surname });
    setScreen('main');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setScreen('login');
  };

  return (
    
    <div>
      {/* 1. Add the Login Screen logic */}
      {screen === 'login' && (
        <LoginScreen 
          users={users} 
          onLogin={handleLogin} 
          onNavigateToRegister={() => setScreen('register')} 
        />
      )}

      {/* 2. Add the Register Screen logic (if you have the component ready) */}
      {screen === 'register' && (
        <RegisterScreen 
          users={users}
          onRegister={handleRegister}
          onNavigateToLogin={() => setScreen('login')}
        />
      )}
      {screen === 'main' && currentUser && (
        <MainScreen
          userEmail={currentUser.email}
          userLocation={userLocation}
          onNavigate={setScreen}
          currentScreen={screen}
        />
      )}
      {screen === 'events' && (
        <EventsScreen
          onNavigate={setScreen}
          currentScreen={screen}
        />
      )}
      {screen === 'friends' && (
        <FriendsScreen
          onNavigate={setScreen}
          currentScreen={screen}
        />
      )}
      {screen === 'account' && currentUser && (
        <AccountScreen
          currentUser={currentUser}
          onLogout={handleLogout}
          onNavigate={setScreen}
          currentScreen={screen}
        />
      )}
    </div>
  );
};

export default App;