import React from 'react';
import { MapPin, Users, Calendar, User } from 'lucide-react';
import { Screen } from '../../types';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-around py-3">
          <button
            onClick={() => onNavigate('main')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg ${
              currentScreen === 'main' ? 'text-purple-600' : 'text-gray-600'
            }`}
          >
            <MapPin size={24} />
            <span className="text-xs font-medium">Places</span>
          </button>
          <button
            onClick={() => onNavigate('events')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg ${
              currentScreen === 'events' ? 'text-purple-600' : 'text-gray-600'
            }`}
          >
            <Calendar size={24} />
            <span className="text-xs font-medium">Events</span>
          </button>
          <button
            onClick={() => onNavigate('friends')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg ${
              currentScreen === 'friends' ? 'text-purple-600' : 'text-gray-600'
            }`}
          >
            <Users size={24} />
            <span className="text-xs font-medium">Friends</span>
          </button>
          <button
            onClick={() => onNavigate('account')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg ${
              currentScreen === 'account' ? 'text-purple-600' : 'text-gray-600'
            }`}
          >
            <User size={24} />
            <span className="text-xs font-medium">Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BottomNav;