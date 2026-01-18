import React, { useState, useEffect, useCallback } from 'react';
import { Users, UserPlus, Trash2, Copy, Check } from 'lucide-react';
import BottomNav from '../shared/BottomNav';
import { Screen } from '../../types';
import { getUserProfile, addFriend, removeFriend, getFriendsList, UserProfile } from '../../services/friendsService';

interface FriendsScreenProps {
  onNavigate: (screen: Screen) => void;
  currentScreen: Screen;
  currentUserId: string;
  currentUserEmail: string;
}

const FriendsScreen: React.FC<FriendsScreenProps> = ({ 
  onNavigate, 
  currentScreen,
  currentUserId,
  currentUserEmail
}) => {
  const [friendId, setFriendId] = useState('');
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  // Wrapped in useCallback to satisfy exhaustive-deps rule
  const loadFriends = useCallback(async () => {
    setLoading(true);
    try {
      const userProfile = await getUserProfile(currentUserId);
      if (userProfile && userProfile.friends && userProfile.friends.length > 0) {
        const friendsList = await getFriendsList(userProfile.friends);
        setFriends(friendsList);
      } else {
        setFriends([]);
      }
    } catch (err) {
      setError('Neuspešno učitavanje prijatelja');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  const handleAddFriend = async () => {
    if (!friendId.trim()) {
      setError('Molimo unesite ID prijatelja');
      return;
    }

    if (friendId === currentUserId) {
      setError('Ne možete dodati sebe kao prijatelja');
      return;
    }

    setError('');
    setSuccess('');

    try {
      const friendProfile = await getUserProfile(friendId);
      
      if (!friendProfile) {
        setError('Korisnik sa ovim ID-em nije pronađen');
        return;
      }

      const userProfile = await getUserProfile(currentUserId);
      if (userProfile && userProfile.friends && userProfile.friends.includes(friendId)) {
        setError('Ovaj korisnik je već na vašoj listi prijatelja');
        return;
      }

      const result = await addFriend(currentUserId, friendId);
      
      if (result) {
        setSuccess(`Uspešno ste dodali korisnika ${friendProfile.name} ${friendProfile.surname}!`);
        setFriendId('');
        await loadFriends();
      } else {
        setError('Neuspešno dodavanje prijatelja');
      }
    } catch (err) {
      setError('Došlo je do greške prilikom dodavanja prijatelja');
      console.error(err);
    }
  };

  const handleRemoveFriend = async (friendDocId: string, friendName: string) => {
    if (!window.confirm(`Da li ste sigurni da želite da uklonite korisnika ${friendName} iz prijatelja?`)) {
      return;
    }

    try {
      const result = await removeFriend(currentUserId, friendDocId);
      
      if (result) {
        setSuccess(`Korisnik ${friendName} je uklonjen iz prijatelja`);
        await loadFriends();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Neuspešno uklanjanje prijatelja');
      }
    } catch (err) {
      setError('Došlo je do greške prilikom uklanjanja prijatelja');
      console.error(err);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentUserId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-center mb-2 text-primary font-blue-winter">Hangin'</h1>
          <p className="text-sm text-gray-600">{currentUserEmail}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-4">
        {/* Your ID Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <Users className="mr-2" size={20} />
            Vaš ID prijatelja
          </h2>
          <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
            <code className="flex-1 text-sm font-mono text-gray-700 break-all">
              {currentUserId}
            </code>
            <button
              onClick={copyToClipboard}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
              title="Kopiraj u privremenu memoriju"
            >
              {copied ? (
                <Check className="text-green-600" size={20} />
              ) : (
                <Copy className="text-gray-600" size={20} />
              )}
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Podelite ovaj ID sa prijateljima kako bi mogli da vas dodaju
          </p>
        </div>

        {/* Add Friend Section */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <UserPlus className="mr-2" size={20} />
            Dodaj prijatelja
          </h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
              {success}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={friendId}
              onChange={(e) => setFriendId(e.target.value)}
              placeholder="Unesite ID dokumenta prijatelja"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={handleAddFriend}
              className="bg-primary text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-dark transition"
            >
              Dodaj
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Unesite ID dokumenta vašeg prijatelja da biste mu poslali zahtev za prijateljstvo
          </p>
        </div>

        {/* Friends List */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Moji prijatelji ({friends.length})
          </h2>
          
          {loading ? (
            <div className="text-center py-8 text-gray-600">
              Učitavanje prijatelja...
            </div>
          ) : friends.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto text-gray-400 mb-3" size={48} />
              <p className="text-gray-600">Još uvek nemate prijatelja</p>
              <p className="text-sm text-gray-500 mt-1">
                Dodajte prijatelje koristeći njihov ID iznad
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {friends.map((friend, index) => (
                <div
                  key={friend.docId || index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary font-semibold text-lg">
                        {friend.name.charAt(0)}{friend.surname.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {friend.name} {friend.surname}
                      </h3>
                      <p className="text-sm text-gray-600">{friend.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveFriend(friend.docId || '', `${friend.name} ${friend.surname}`)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Ukloni prijatelja"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav currentScreen={currentScreen} onNavigate={onNavigate} />
    </div>
  );
};

export default FriendsScreen;