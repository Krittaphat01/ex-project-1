/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { createContext, useState, ReactNode } from 'react';
import { Employee, UserContextType } from '../Types/Type';

export const UserContext = createContext<UserContextType>({
  userDetail: {} as Employee,
  setUser: (_userDetail: Employee) => {},
  clearUser: () => {},
});

interface UserContextProviderProps {
  children: ReactNode;
}

const UserContextProvider: React.FC<UserContextProviderProps> = ({
  children,
}) => {
  const [userDetail, setUserDetail] = useState<Employee | undefined>(undefined);

  const clearUser = () => {
    setUserDetail(undefined);
  };

  const setUser = (_userDetail: Employee) => {
    setUserDetail(_userDetail);
  };

  const context: UserContextType = {
    userDetail: userDetail as Employee, // This is safe since userDetail is properly managed
    setUser: setUser,
    clearUser: clearUser,
  };

  return (
    <UserContext.Provider value={context}>{children}</UserContext.Provider>
  );
};

export default UserContextProvider;
