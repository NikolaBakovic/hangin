import { db } from '../firebase/config';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

export interface UserProfile {
  docId?: string; // Add document ID to the profile
  email: string;
  name: string;
  surname: string;
  friends: string[]; // Array of friend document IDs
}

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        docId: userDoc.id,
        email: data.email,
        name: data.name,
        surname: data.surname,
        friends: data.friends || []
      } as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

export const addFriend = async (currentUserId: string, friendId: string): Promise<boolean> => {
  try {
    // Add friend to current user's friends list
    await updateDoc(doc(db, 'users', currentUserId), {
      friends: arrayUnion(friendId)
    });
    
    // Add current user to friend's friends list (auto-accept)
    await updateDoc(doc(db, 'users', friendId), {
      friends: arrayUnion(currentUserId)
    });
    
    return true;
  } catch (error) {
    console.error('Error adding friend:', error);
    return false;
  }
};

export const removeFriend = async (currentUserId: string, friendId: string): Promise<boolean> => {
  try {
    // Remove friend from current user's friends list
    await updateDoc(doc(db, 'users', currentUserId), {
      friends: arrayRemove(friendId)
    });
    
    // Remove current user from friend's friends list
    await updateDoc(doc(db, 'users', friendId), {
      friends: arrayRemove(currentUserId)
    });
    
    return true;
  } catch (error) {
    console.error('Error removing friend:', error);
    return false;
  }
};

export const getFriendsList = async (friendIds: string[]): Promise<UserProfile[]> => {
  try {
    const friends: UserProfile[] = [];
    
    for (const friendId of friendIds) {
      const friendProfile = await getUserProfile(friendId);
      if (friendProfile) {
        friends.push(friendProfile);
      }
    }
    
    return friends;
  } catch (error) {
    console.error('Error getting friends list:', error);
    return [];
  }
};

export {};