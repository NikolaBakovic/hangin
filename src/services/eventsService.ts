// src/services/eventsService.ts

export interface Event {
  id: string;
  placeName: string;
  placeAddress: string;
  placeType: string;
  placeLat: number;
  placeLng: number;
  creatorId: string;
  creatorName: string;
  sharedWith: string[];
  createdAt: Date;
  responses?: {
    [userId: string]: 'pending' | 'accepted' | 'declined';
  };
}

const STORAGE_PREFIX = 'hangin_event_';

export const createEvent = async (
  place: any, // Place object from Google Maps or BELGRADE_PLACES
  creatorId: string,
  userName: string,
  friendIds: string[]
): Promise<string | null> => {
  try {
    console.log('createEvent called with:', { place, creatorId, userName, friendIds });

    const eventId = `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Extract place information - works with both Google Maps API and local Place objects
    const placeName = place.name || 'Unknown Place';
    const placeAddress = place.address || place.vicinity || place.formatted_address || 'Unknown Address';
    const placeType = place.type || (place.types?.[0]) || 'place';
    const placeLat = place.lat || (place.geometry?.location?.lat && place.geometry.location.lat()) || 0;
    const placeLng = place.lng || (place.geometry?.location?.lng && place.geometry.location.lng()) || 0;
    
    console.log('Extracted place info:', { placeName, placeAddress, placeType, placeLat, placeLng });
    
    // All users who should see this event (creator + friends)
    const sharedWith = [creatorId, ...friendIds];
    
    // Initialize responses - creator automatically accepts, others are pending
    const responses: { [userId: string]: 'pending' | 'accepted' | 'declined' } = {
      [creatorId]: 'accepted'
    };
    
    friendIds.forEach(friendId => {
      responses[friendId] = 'pending';
    });
    
    const event: Event = {
      id: eventId,
      placeName,
      placeAddress,
      placeType,
      placeLat,
      placeLng,
      creatorId,
      creatorName: userName,
      sharedWith,
      createdAt: new Date(),
      responses
    };

    console.log('Event object created:', event);

    // Save to localStorage
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${eventId}`, JSON.stringify(event));
      console.log('Event saved to localStorage successfully');
      return eventId;
    } catch (storageError) {
      console.error('Error saving to localStorage:', storageError);
      return null;
    }
  } catch (error) {
    console.error('Error creating event:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return null;
  }
};

export const getMyEvents = async (userId: string): Promise<Event[]> => {
  try {
    console.log('getMyEvents called for userId:', userId);
    const events: Event[] = [];

    // Get all keys from localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        try {
          const value = localStorage.getItem(key);
          if (value) {
            const event = JSON.parse(value);
            event.createdAt = new Date(event.createdAt);
            
            // Include event if user is creator or shared with
            if (event.creatorId === userId || event.sharedWith.includes(userId)) {
              events.push(event);
            }
          }
        } catch (err) {
          console.error(`Error parsing event ${key}:`, err);
        }
      }
    }

    // Sort by creation date, newest first
    events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    console.log('Found events:', events);
    return events;
  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
};

export const deleteEvent = async (eventId: string): Promise<boolean> => {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${eventId}`);
    console.log('Event deleted:', eventId);
    return true;
  } catch (error) {
    console.error('Error deleting event:', error);
    return false;
  }
};

export const respondToEvent = async (
  eventId: string,
  userId: string,
  response: 'accepted' | 'declined'
): Promise<boolean> => {
  try {
    // Get the current event
    const value = localStorage.getItem(`${STORAGE_PREFIX}${eventId}`);
    
    if (!value) {
      console.error('Event not found');
      return false;
    }

    const event: Event = JSON.parse(value);
    event.createdAt = new Date(event.createdAt);

    // Initialize responses if they don't exist
    if (!event.responses) {
      event.responses = {};
    }

    // Update the user's response
    event.responses[userId] = response;

    // Save the updated event
    localStorage.setItem(`${STORAGE_PREFIX}${eventId}`, JSON.stringify(event));
    
    console.log('Response updated:', { eventId, userId, response });
    return true;
  } catch (error) {
    console.error('Error responding to event:', error);
    return false;
  }
};