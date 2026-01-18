import React from 'react';
import { LogOut } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { UserData, Screen } from '../../types';

interface AccountScreenProps {
  currentUser: UserData;
  onLogout: () => void;
  onNavigate: (screen: Screen) => void;
  currentScreen: Screen;
}

const AccountScreen: React.FC<AccountScreenProps> = ({
  currentUser,
  onLogout,
  onNavigate,
  currentScreen,
}) => {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-center mb-2 text-primary font-blue-winter">
            Hangin'
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center mb-6">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {currentUser.email.charAt(0).toUpperCase()}
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {currentUser.name && currentUser.surname
                  ? `${currentUser.name} ${currentUser.surname}`
                  : 'Korisnik'}
              </h2>
              <p className="text-gray-600">{currentUser.email}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-t pt-4">
              <h3 className="font-semibold text-gray-700 mb-2">
                Informacije o nalogu
              </h3>
              <p className="text-sm text-gray-600">
                Email: {currentUser.email}
              </p>
              {currentUser.name && (
                <p className="text-sm text-gray-600">
                  Ime i prezime: {currentUser.name} {currentUser.surname}
                </p>
              )}
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition"
            >
              <LogOut size={20} />
              Odjava
            </button>
          </div>
        </div>
      </div>

      <BottomNav currentScreen={currentScreen} onNavigate={onNavigate} />
    </div>
  );
};

export default AccountScreen;
