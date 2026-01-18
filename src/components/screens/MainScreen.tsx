import React, { useState } from 'react';
import { GoogleMap, Marker } from '@react-google-maps/api';
import { MapPin, Search, Calendar } from 'lucide-react';
import { Place } from '../../types';
import { BELGRADE_PLACES } from '../../data/places';
import BottomNav from '../shared/BottomNav';
import { Screen } from '../../types';
import { createEvent } from '../../services/eventsService';
import { getUserProfile } from '../../services/friendsService';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

interface MainScreenProps {
  userEmail: string;
  userLocation: { lat: number; lng: number };
  onNavigate: (screen: Screen) => void;
  currentScreen: Screen;
  userId: string;
  userName?: string;
}

const MainScreen: React.FC<MainScreenProps> = ({ userEmail, userLocation, onNavigate, currentScreen, userId, userName }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'restoran' | 'kafe' | 'bar'>('all');
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [suggestingPlace, setSuggestingPlace] = useState(false);

  const filteredPlaces = BELGRADE_PLACES.filter(place => {
    const matchesSearch = place.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || place.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleSuggestPlace = async (place: Place) => {
    setSuggestingPlace(true);
    try {
      console.log('Starting handleSuggestPlace with:', { place, userId, userName });
      
      // Get user's friends list
      const userProfile = await getUserProfile(userId);
      console.log('User profile:', userProfile);
      
      const friendIds = userProfile?.friends || [];
      console.log('Friend IDs:', friendIds);
      
      // Create event shared with all friends
      // Parametri: place, creatorId, userName, friendIds
      const success = await createEvent(
        place,
        userId,  // creatorId
        userName || userEmail.split('@')[0],  // userName
        friendIds  // friendIds array
      );
      
      console.log('createEvent result:', success);
      
      if (success) {
        alert(`Successfully suggested ${place.name}! Your friends can see it in Events.`);
        setSelectedPlace(null);
      } else {
        console.error('createEvent returned null/false');
        alert('Failed to suggest place. Check console for details.');
      }
    } catch (error) {
      console.error('Error suggesting place:', error);
      alert(`An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSuggestingPlace(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
             <h1 className="text-2xl font-bold text-center mb-2 text-primary font-blue-winter">Hangin'</h1>
            <p className="text-sm text-gray-600">{userEmail}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
          <div className="h-96 relative">
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={userLocation}
              zoom={14}
              options={{
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false
              }}
            >
              <Marker
                position={userLocation}
                icon={{
                  url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                }}
              />
              
              {BELGRADE_PLACES.map(place => (
                <Marker
                  key={place.id}
                  position={{ lat: place.lat, lng: place.lng }}
                  onClick={() => setSelectedPlace(place)}
                  icon={{
                    url: place.type === 'restoran' 
                      ? 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
                      : place.type === 'kafe'
                      ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
                      : 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
                  }}
                />
              ))}
            </GoogleMap>
            
            {selectedPlace && (
              <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-xl p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPlace.name}</h3>
                    <p className="text-sm text-gray-600">{selectedPlace.address}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-primary text-primary text-xs rounded-full capitalize">
                      {selectedPlace.type}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedPlace(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                <button
                  onClick={() => handleSuggestPlace(selectedPlace)}
                  disabled={suggestingPlace}
                  className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 transition disabled:bg-gray-400 flex items-center justify-center gap-2"
                >
                  <Calendar size={18} />
                  {suggestingPlace ? 'Suggesting...' : 'Suggest to Friends'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="mb-6">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Pretraga mesta..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedType('restoran')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'restoran' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                🍽️ Restorani
              </button>
              <button
                onClick={() => setSelectedType('kafe')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'kafe' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                ☕ Kafići
              </button>
              <button
                onClick={() => setSelectedType('bar')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'bar' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                🍺 Barovi
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredPlaces.map(place => (
              <div 
                key={place.id} 
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 cursor-pointer" onClick={() => setSelectedPlace(place)}>
                    <h3 className="font-semibold text-lg text-gray-800">{place.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{place.address}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-primary text-white text-xs rounded-full capitalize">
                      {place.type}
                    </span>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => setSelectedPlace(place)}
                      className="text-primary hover:bg-primary p-2 rounded-lg transition"
                      title="View on map"
                    >
                      <MapPin size={24} />
                    </button>
                    <button
                      onClick={() => handleSuggestPlace(place)}
                      disabled={suggestingPlace}
                      className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary transition disabled:bg-gray-400 flex items-center gap-2"
                      title="Suggest to friends"
                    >
                      <Calendar size={18} />
                      Zakaži
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomNav currentScreen={currentScreen} onNavigate={onNavigate} />
    </div>
  );
};

export default MainScreen;