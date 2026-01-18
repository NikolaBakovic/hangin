import React, { useState } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { MapPin, Search } from 'lucide-react';
import { Place } from '../../types';
import { BELGRADE_PLACES } from '../../data/places';
import BottomNav from '../shared/BottomNav';
import { Screen } from '../../types';

const GOOGLE_MAPS_API_KEY = 'AIzaSyA7NQrkdahVTfYgkDMU3xKWHKgz8G6PTJY';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

interface MainScreenProps {
  userEmail: string;
  userLocation: { lat: number; lng: number };
  onNavigate: (screen: Screen) => void;
  currentScreen: Screen;
}

const MainScreen: React.FC<MainScreenProps> = ({ userEmail, userLocation, onNavigate, currentScreen }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'restaurant' | 'cafe' | 'bar'>('all');
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const filteredPlaces = BELGRADE_PLACES.filter(place => {
    const matchesSearch = place.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || place.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-purple-600">Hangin</h1>
            <p className="text-sm text-gray-600">{userEmail}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
          <div className="h-96 relative">
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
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
                      url: place.type === 'restaurant' 
                        ? 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
                        : place.type === 'cafe'
                        ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
                        : 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
                    }}
                  />
                ))}
              </GoogleMap>
            </LoadScript>
            
            {selectedPlace && (
              <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-xl p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPlace.name}</h3>
                    <p className="text-sm text-gray-600">{selectedPlace.address}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full capitalize">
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
                placeholder="Search places..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'all' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedType('restaurant')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'restaurant' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                🍽️ Restaurants
              </button>
              <button
                onClick={() => setSelectedType('cafe')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'cafe' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                ☕ Cafes
              </button>
              <button
                onClick={() => setSelectedType('bar')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedType === 'bar' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                🍺 Bars
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredPlaces.map(place => (
              <div 
                key={place.id} 
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                onClick={() => setSelectedPlace(place)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg text-gray-800">{place.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{place.address}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full capitalize">
                      {place.type}
                    </span>
                  </div>
                  <MapPin className="text-purple-600" size={24} />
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