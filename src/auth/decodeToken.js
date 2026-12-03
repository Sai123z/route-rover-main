import { jwtDecode } from 'jwt-decode';

// Create a function to decode the token and return user info.
export const decodeToken = (token) => {
  try {
    if (!token) return null;
    
    // Decode the token using jwt-decode (client-side only)
    const decoded = jwtDecode(token);
    
    // Check if token is expired
    const currentTime = Date.now() / 1000;
    if (decoded.exp < currentTime) {
      console.log('Token expired');
      return null;
    }
    
    return {
      id: decoded.userId,
      email: decoded.email,
      username: decoded.username
    };
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

export default decodeToken;
