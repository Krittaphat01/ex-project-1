import React, { useEffect } from 'react';
import { useCheckinOut } from '../../hooks/useCheckinOut';
import { Employee } from '../../Types/Type';
import { Box, Text, Image, VStack } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

const CheckInOut: React.FC<{ user: Employee }> = ({ user }) => {
  const {
    clockedIn,
    handleClockOut,
    getClockIn,
    handleClockIn,
    currentDate,
    currentDay,
    currentTime,
    userLocation,
    LOCKED_LOCATION,
  } = useCheckinOut(user);
  const navigate = useNavigate();

  useEffect(() => {
    getClockIn();
  }, [getClockIn]);

  const isInLocation = () => {
    if (userLocation) {
      const distance = Math.sqrt(
        Math.pow(userLocation.latitude - LOCKED_LOCATION.latitude, 2) +
        Math.pow(userLocation.longitude - LOCKED_LOCATION.longitude, 2)
      );
      return distance <= LOCKED_LOCATION.radius;
    }
    return false;
  };

  return (
    <VStack spacing={6} align="center">
      <Text fontWeight="bold" color="black" fontSize={{ base: '18px', md: '25px' }}>
        {currentDay} {currentDate}
      </Text>
      <Text fontWeight="bold" color="black" fontSize={{ base: '16px', md: '25px' }}>
        {currentTime}
      </Text>

      <VStack spacing={4}>
        <Box
          w="20rem"
          h="21rem"
          bg="white"
          display="flex"
          justifyContent="center"
          alignItems="center"
          opacity={clockedIn ? 0.5 : 1}
        >
          <Image
            src="/img/icon/clockIn.png"
            alt="Clock In"
            boxSize="18rem"
            cursor={clockedIn ? 'not-allowed' : 'pointer'}
            onClick={() => {
              if (!clockedIn) {
                if (isInLocation()) {
                  handleClockIn(); 
                } else {
                  navigate('/timeclock/withlocation'); 
                }
              }
            }}
          />
        </Box>
      </VStack>
      <Box
        h="21rem"
        bg="white"
        display="flex"
        justifyContent="center"
        alignItems="center"
        opacity={!clockedIn ? 0.5 : 1}
      >
        <Image
          src="/img/icon/clockOut.png"
          alt="Clock Out"
          boxSize="18rem"
          cursor={!clockedIn ? 'not-allowed' : 'pointer'}
          onClick={clockedIn ? () => {
            if (isInLocation()) {
              handleClockOut(true); 
            } else {
              navigate('/timeclock/withlocationout');
            }
          } : undefined}
        />
      </Box>
    </VStack>
  );
};

export default CheckInOut;
