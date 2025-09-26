/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Flex, IconButton, Text, Image, Heading } from '@chakra-ui/react';
import { BiHomeAlt } from 'react-icons/bi';
import { FaRegCalendarCheck,  } from 'react-icons/fa';
import { FaPlus } from 'react-icons/fa6';
import { BsFillGridFill } from "react-icons/bs";
import { VscGraph } from 'react-icons/vsc';
import { useLocation, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box
      zIndex={1}
      h="100%"
      bg="white"
      color="gray.600"
      boxShadow="rgba(60, 64, 67, 0.1) 1px 0px 1px 0px, rgba(60, 64, 67, 0.05) 1px 0px 1px 1px"
      w={70}
      position="relative" // Add this for better positioning
    >
      <Flex direction="column" h="100%">
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          bg="#1A1D1F"
          h="6rem"
        >
          <Heading
            color="#fff"
            fontFamily={'inherit'}
            fontSize={{ base: '20px', md: '26px', lg: '32px' }}
            display="flex"
            alignItems="center"
          >
            <IconButton
              aria-label="Custom Left Chevron"
              bg={'transparent'}
              _hover={{ bg: 'transparent' }}
              onClick={() => navigate('/newsmessage')}
              icon={
                <Image
                  src="/img/logolucasstg.png"
                  alt="Left Chevron"
                  width={50} // Adjust width as needed
                  height={50} // Adjust height as needed
                />
              }
            />
          </Heading>
        </Box>

        <Box
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          mt={14}
          gap={30}
          position="relative"
        >
          <Text
            fontSize="1.8rem"
            cursor="pointer"
            color={location.pathname === '/newsmessage' ? 'red' : '#6B6B6B'}
            onClick={() => navigate('/newsmessage')}
            mb="1.5rem"
            aria-label="News Message"
            position="relative"
            _before={{
              content: `""`,
              position: 'absolute',
              right: -5,
              top: -1,
              bottom: 0,
              width: '3px',
              height: '40px',
              backgroundColor:
                location.pathname === '/newsmessage' ? 'red' : 'transparent',
            }}
          >
            <BiHomeAlt />
          </Text>
          <Text
            className="dashboard"
            fontSize="1.8rem"
            cursor="pointer"
            color={location.pathname === '/dashboard' ? 'red' : '#6B6B6B'}
            onClick={() => navigate('/dashboard')}
            mb="1.5rem"
            aria-label="Home"
            position="relative"
            _before={{
              content: `""`,
              position: 'absolute',
              right: -5,
              top: -1,
              bottom: 0,
              width: '3px',
              height: '40px',
              backgroundColor:
                location.pathname === '/dashboard' ? 'red' : 'transparent',
            }}
          >
            <VscGraph />
          </Text>

          <Text
            className="timeclock"
            fontSize="1.8rem"
            cursor="pointer"
            color={location.pathname === '/timeclock' ? 'red' : '#6B6B6B'}
            onClick={() => navigate('/timeclock')}
            mb="1.5rem"
            aria-label="timeclock"
            position="relative"
            _before={{
              content: `""`,
              position: 'absolute',
              right: -5,
              top: -1,
              bottom: 0,
              width: '3px',
              height: '40px',
              backgroundColor:
                location.pathname === '/timeclock' ? 'red' : 'transparent',
            }}
          >
            <FaRegCalendarCheck />
          </Text>
          <Text
            className="profile"
            fontSize="1.8rem"
            cursor="pointer"
            color={location.pathname === '/profile' ? 'red' : '#6B6B6B'}
            onClick={() => navigate('/profile')}
            aria-label="Profile"
            position="relative"
            _before={{
              content: `""`,
              position: 'absolute',
              right: -5,
              top: -1,
              bottom: 0,
              width: '3px',
              height: '40px',
              backgroundColor:
                location.pathname === '/profile' ? 'red' : 'transparent',
            }}
          >
            <BsFillGridFill />
          </Text>
          <Box mt={10}>
            <Box>
              <Text
                className="formleave"
                fontSize="2rem"
                cursor="pointer"
                color={location.pathname === '/formLeave' ? 'white' : '#6B6B6B'}
                onClick={() => navigate('/formLeave')}
                mb="1.5rem"
                aria-label="Form Leave"
                position="relative"
                borderRadius="50%"
                bg={
                  location.pathname === '/formLeave'
                    ? 'linear-gradient(180deg, #D90744 34%, #EA3D2C 100%)'
                    : 'transparent'
                }
                _before={{
                  content: `""`,
                  position: 'absolute',
                  right: -5,
                  top: -1,
                  bottom: 0,
                  width: '3px',
                  height: '40px',
                  backgroundColor:
                    location.pathname === '/formLeave' ? 'red' : 'transparent',
                }}
              >
                <FaPlus />
              </Text>
            </Box>
          </Box>
        </Box>
      </Flex>
    </Box>
  );
};

export default Sidebar;
