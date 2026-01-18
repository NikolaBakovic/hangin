import React from 'react';
import { Users } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { Screen } from '../../types';

interface FriendsScreenProps {
  onNavigate: (screen: Screen) => void;
  currentScreen: Screen;
}

const FriendsScreen: React.FC<FriendsScreenProps> = ({ onNavigate, currentScreen }) => {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-purple-600">Friends</h1>
        </div>
      </div>
      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <Users className="mx-auto text-gray-400 mb-4" size={64} />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No Friends Yet</h2>
          <p className="text-gray-600 mb-6">Start adding friends to hang out together!</p>
          <button className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition">
            Add Friends
          </button>
        </div>
      </div>
      <BottomNav currentScreen={currentScreen} onNavigate={onNavigate} />
    </div>
  );
};

export default FriendsScreen;