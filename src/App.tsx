import React, { useState, useEffect } from 'react';
import { LoadScript } from '@react-google-maps/api';
import LoginScreen from './components/screens/LoginScreen';
import RegisterScreen from './components/screens/RegisterScreen';
import MainScreen from './components/screens/MainScreen';
import EventsScreen from './components/screens/EventsScreen';
import FriendsScreen from './components/screens/FriendsScreen';
import AccountScreen from './components/screens/AccountScreen';
import { INITIAL_USERS } from './data/users';
import { UserData, Screen } from './types';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebase/config';

const GOOGLE_MAPS_API_KEY = 'AIzaSyA7NQrkdahVTfYgkDMU3xKWHKgz8G6PTJY';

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

  const handleLogin = async (email: string) => {
    // Fetch userId from Firestore based on email
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        const userData = userDoc.data();
        setCurrentUser({ 
          email, 
          userId: userDoc.id,
          name: userData.name,
          surname: userData.surname
        });
        setScreen('main');
      } else {
        alert('User not found in database');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      alert('Failed to login. Please try again.');
    }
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
    <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
      <div>
        {screen === 'login' && (
          <LoginScreen 
            users={users} 
            onLogin={handleLogin} 
            onNavigateToRegister={() => setScreen('register')} 
          />
        )}

        {screen === 'register' && (
          <RegisterScreen 
            users={users}
            onRegister={handleRegister}
            onNavigateToLogin={() => setScreen('login')}
          />
        )}
        
        {screen === 'main' && currentUser && currentUser.userId && (
          <MainScreen
            userEmail={currentUser.email}
            userLocation={userLocation}
            onNavigate={setScreen}
            currentScreen={screen}
            userId={currentUser.userId}
            userName={currentUser.name}
          />
        )}
        
        {screen === 'events' && currentUser && currentUser.userId && (
          <EventsScreen
            onNavigate={setScreen}
            currentScreen={screen}
            userId={currentUser.userId}
            userEmail={currentUser.email}
          />
        )}
        
        {screen === 'friends' && currentUser && currentUser.userId && (
          <FriendsScreen
            onNavigate={setScreen}
            currentScreen={screen}
            currentUserId={currentUser.userId}
            currentUserEmail={currentUser.email}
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
    </LoadScript>
  );
};

export default App;