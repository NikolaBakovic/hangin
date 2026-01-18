import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, User, Trash2, Check, X, Clock } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { Screen } from '../../types';
import { getMyEvents, deleteEvent, respondToEvent, Event } from '../../services/eventsService';

interface EventsScreenProps {
  onNavigate: (screen: Screen) => void;
  currentScreen: Screen;
  userId: string;
  userEmail: string;
}

const EventsScreen: React.FC<EventsScreenProps> = ({ onNavigate, currentScreen, userId, userEmail }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'all'>('pending');

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      setError('');
      try {
        const fetchedEvents = await getMyEvents(userId);
        setEvents(fetchedEvents);
      } catch (err) {
        setError('Neuspešno učitavanje događaja');
        console.error('Error in loadEvents:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadEvents();
  }, [userId, refreshTrigger]);

  const handleDeleteEvent = async (eventId: string, placeName: string) => {
    if (!window.confirm(`Da li ste sigurni da želite da obrišete predlog za ${placeName}?`)) {
      return;
    }

    try {
      const success = await deleteEvent(eventId);
      if (success) {
        setRefreshTrigger(prev => prev + 1);
      } else {
        alert('Neuspešno brisanje događaja');
      }
    } catch (err) {
      console.error('Error deleting event:', err);
      alert('Došlo je do greške prilikom brisanja događaja');
    }
  };

  const handleRespondToEvent = async (eventId: string, response: 'accepted' | 'declined') => {
    try {
      const success = await respondToEvent(eventId, userId, response);
      if (success) {
        setRefreshTrigger(prev => prev + 1);
      } else {
        alert('Neuspešan odgovor na poziv');
      }
    } catch (err) {
      console.error('Error responding to event:', err);
      alert('Došlo je do greške prilikom slanja odgovora');
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMins < 1) return 'Upravo sada';
    if (diffInMins < 60) return `Pre ${diffInMins} min`;
    if (diffInHours < 24) return `Pre ${diffInHours} h`;
    if (diffInDays < 7) return `Pre ${diffInDays} d`;
    
    return date.toLocaleDateString('sr-RS');
  };

  const getTypeEmoji = (type: string) => {
    switch (type) {
      case 'restaurant': return '🍽️';
      case 'cafe': return '☕';
      case 'bar': return '🍺';
      default: return '📍';
    }
  };

  const getUserResponse = (event: Event) => {
    if (!event.responses) return null;
    return event.responses[userId];
  };

  const getResponseStats = (event: Event) => {
    if (!event.responses) return { accepted: 0, declined: 0, pending: 0 };
    
    const responses = Object.values(event.responses);
    return {
      accepted: responses.filter(r => r === 'accepted').length,
      declined: responses.filter(r => r === 'declined').length,
      pending: responses.filter(r => r === 'pending').length
    };
  };

  const filteredEvents = events.filter(event => {
    const userResponse = getUserResponse(event);
    
    if (activeTab === 'pending') {
      return userResponse === 'pending' || !userResponse;
    } else if (activeTab === 'accepted') {
      return userResponse === 'accepted';
    }
    return true;
  });

  const pendingCount = events.filter(e => {
    const response = getUserResponse(e);
    return response === 'pending' || !response;
  }).length;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-center mb-2 text-primary font-blue-winter">Hangin'</h1>
          <p className="text-sm text-gray-600">{userEmail}</p>
        </div>
      </div>

      {/* Tabs / Kartice */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex-1 py-3 px-4 text-sm font-medium transition relative ${
                activeTab === 'pending'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <Clock size={16} />
                Na čekanju
                {pendingCount > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('accepted')}
              className={`flex-1 py-3 px-4 text-sm font-medium transition ${
                activeTab === 'accepted'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <Check size={16} />
                Prihvaćeno
              </span>
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-3 px-4 text-sm font-medium transition ${
                activeTab === 'all'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <Calendar size={16} />
                Sve
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {loading ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="text-gray-600">Učitavanje događaja...</div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="text-red-600">{error}</div>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <Calendar className="mx-auto text-gray-400 mb-4" size={64} />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              {activeTab === 'pending' ? 'Nema poziva na čekanju' : 
               activeTab === 'accepted' ? 'Nema prihvaćenih događaja' : 'Još uvek nema događaja'}
            </h2>
            <p className="text-gray-600 mb-6">
              {activeTab === 'all' 
                ? 'Predložite mesta sa početnog ekrana kako biste kreirali događaje sa prijateljima!'
                : 'Proverite ostale kartice ili istražite nova mesta!'}
            </p>
            {activeTab === 'all' && (
              <button 
                onClick={() => onNavigate('main')}
                className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
              >
                Istraži mesta
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event) => {
              const userResponse = getUserResponse(event);
              const stats = getResponseStats(event);
              const isCreator = event.creatorId === userId;
              const isPending = !userResponse || userResponse === 'pending';

              return (
                <div
                  key={event.id}
                  className={`bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition ${
                    userResponse === 'accepted' ? 'border-l-4 border-green-500' :
                    userResponse === 'declined' ? 'border-l-4 border-red-500' : ''
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{getTypeEmoji(event.placeType)}</div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">{event.placeName}</h3>
                        <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                          <MapPin size={14} />
                          {event.placeAddress}
                        </p>
                        <span className="inline-block mt-2 px-3 py-1 bg-primary-100 text-primary text-xs rounded-full capitalize">
                          {event.placeType === 'restaurant' ? 'Restoran' : 
                           event.placeType === 'cafe' ? 'Kafić' : 
                           event.placeType === 'bar' ? 'Bar' : event.placeType}
                        </span>
                      </div>
                    </div>
                    {isCreator && (
                      <button
                        onClick={() => handleDeleteEvent(event.id, event.placeName)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Obriši događaj"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>

                  {/* Dugmići za odgovor (ako korisnik nije kreator) */}
                  {!isCreator && isPending && (
                    <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-medium text-blue-900 mb-3">
                        {event.creatorName} vas poziva na druženje!
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleRespondToEvent(event.id, 'accepted')}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                        >
                          <Check size={18} />
                          Prihvati
                        </button>
                        <button
                          onClick={() => handleRespondToEvent(event.id, 'declined')}
                          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700 transition flex items-center justify-center gap-2"
                        >
                          <X size={18} />
                          Odbij
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Status odgovora */}
                  {!isCreator && !isPending && (
                    <div className={`mb-4 p-3 rounded-lg ${
                      userResponse === 'accepted' 
                        ? 'bg-green-50 border border-green-200' 
                        : 'bg-red-50 border border-red-200'
                    }`}>
                      <p className={`text-sm font-medium flex items-center gap-2 ${
                        userResponse === 'accepted' ? 'text-green-900' : 'text-red-900'
                      }`}>
                        {userResponse === 'accepted' ? (
                          <>
                            <Check size={16} />
                            Prihvatili ste poziv
                          </>
                        ) : (
                          <>
                            <X size={16} />
                            Odbili ste poziv
                          </>
                        )}
                      </p>
                    </div>
                  )}

                  {/* Statistika odgovora */}
                  <div className="mb-4 flex gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Check size={16} className="text-green-600" />
                      <span className="text-gray-700">
                        <span className="font-semibold text-green-600">{stats.accepted}</span> prihvatilo
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-orange-600" />
                      <span className="text-gray-700">
                        <span className="font-semibold text-orange-600">{stats.pending}</span> čeka
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <X size={16} className="text-red-600" />
                      <span className="text-gray-700">
                        <span className="font-semibold text-red-600">{stats.declined}</span> odbilo
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <User size={16} />
                        <span>
                          {isCreator ? (
                            <span className="font-medium text-primary">Vi ste predložili</span>
                          ) : (
                            <span>
                              Predložio <span className="font-medium">{event.creatorName}</span>
                            </span>
                          )}
                        </span>
                      </div>
                      <span className="text-gray-500 text-xs">
                        {formatDate(event.createdAt)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      window.open(
                        `https://www.google.com/maps/search/?api=1&query=${event.placeLat},${event.placeLng}`,
                        '_blank'
                      );
                    }}
                    className="mt-4 w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-primary-dark transition flex items-center justify-center gap-2"
                  >
                    <MapPin size={18} />
                    Vidi na Google Maps
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav currentScreen={currentScreen} onNavigate={onNavigate} />
    </div>
  );
};

export default EventsScreen;