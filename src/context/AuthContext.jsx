import React, {
  createContext,
  useState,
  useContext,
  useEffect
} from 'react';

// Create the context
const AuthContext = createContext(null);

/* =========================================
   HELPER: DECODE JWT
========================================= */

function parseJwt(token) {
  if (!token) {
    return null;
  }

  try {
    const base64Url = token.split('.')[1];

    if (!base64Url) {
      return null;
    }

    const base64 = base64Url
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => {
          return (
            '%' +
            ('00' + c.charCodeAt(0).toString(16))
              .slice(-2)
          );
        })
        .join('')
    );

    return JSON.parse(jsonPayload);

  } catch (e) {
    console.error(
      'Failed to parse JWT:',
      e
    );

    return null;
  }
}

/* =========================================
   AUTH PROVIDER
========================================= */

export const AuthProvider = ({ children }) => {

  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  );

  const [user, setUser] = useState(null);

  /* =========================================
     TOKEN CHANGE
  ========================================= */

  useEffect(() => {

    if (token) {

      // Save token
      localStorage.setItem(
        'token',
        token
      );

      // Decode token
      const userData = parseJwt(token);

      setUser(userData);

    } else {

      // Remove token on logout
      localStorage.removeItem(
        'token'
      );

      setUser(null);
    }

  }, [token]);

  /* =========================================
     LOGIN
  ========================================= */

  const login = (newToken) => {

    if (!newToken) {
      console.error(
        'Login failed: token is missing'
      );

      return;
    }

    setToken(newToken);
  };

  /* =========================================
     LOGOUT
  ========================================= */

  const logout = () => {

    setToken(null);
    setUser(null);

  };

  /* =========================================
     CONTEXT
  ========================================= */

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* =========================================
   CUSTOM HOOK
========================================= */

export const useAuth = () => {

  return useContext(
    AuthContext
  );

};