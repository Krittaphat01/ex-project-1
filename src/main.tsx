import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { ChakraProvider } from '@chakra-ui/react';
import UserContextProvider from './Context/UserContext.tsx';
import { BrowserRouter } from 'react-router-dom';
import './main.css';
ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <ChakraProvider>
      <UserContextProvider>
        <App
          reload={function (): void {
            throw new Error('Function not implemented.');
          }}
        />
      </UserContextProvider>
    </ChakraProvider>
  </BrowserRouter>,
);
