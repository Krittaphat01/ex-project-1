/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Center, Image, VStack, useMediaQuery } from '@chakra-ui/react';

import Footer from './Footer';
import './style.css';
import Sidebar from './Sidebar';

interface Props {
  userDetail: any;
  children: React.ReactNode;
}

const MainLayout: React.FC<Props> = ({ children, userDetail }) => {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');

  return (
    <Box>
      {userDetail ? (
        <Box>
          {isLargeScreen && (
            <Box display="flex">
              <Box as="aside" color="white" className="sidebar">
                <Sidebar />
              </Box>

              <Box flex="1" minHeight="100vh" overflowY="auto">
                {children}
              </Box>
            </Box>
          )}
          {isSmallScreen && (
            <Box>
              {children}
              <Footer />
            </Box>
          )}
        </Box>
      ) : (
        <VStack
          align={'center'}
          justifyContent={'center'}
          minH={'100vh'}
          bg={'#fc0a16'}
        >
          <VStack spacing="2rem" flexDirection="column">
            <Image w="8rem" h="8rem" src="/img/logoLucasWhite.png" />
            <Box>
              <div className="loader">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            </Box>
            <Center mt="4rem" className="loader"></Center>
          </VStack>
        </VStack>
      )}
    </Box>
  );
};

export default MainLayout;
