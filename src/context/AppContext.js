// @shared context/AppContext.js — Simplified version
import React, { createContext, useContext, useReducer } from 'react';

const initialState = {
  user:       null,
  isLoggedIn: false,
  isLoading:  false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload, isLoggedIn: true, isLoading: false };
    case 'LOGOUT':
      return { ...state, user: null, isLoggedIn: false, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // We are using SQLite for everything, so we don't need auth listeners for now.
  // This can be expanded if needed later.

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

export const loginAction  = (user) => ({ type: 'LOGIN',  payload: user });
export const logoutAction = ()     => ({ type: 'LOGOUT' });
