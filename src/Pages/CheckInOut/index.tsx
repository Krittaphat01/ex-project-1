/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Box, Button, } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { Employee } from '../../Types/Type';
import HeaderCheckInOut from './header';
import CheckInOut from './checkInOut';
import { BsClockHistory } from 'react-icons/bs';

const Timeclock: React.FC<{ user: Employee }> = ({ user }) => {
  const navigate = useNavigate();
  return (
    <Box>
      <HeaderCheckInOut />
      <Box
        h={{ base: 'auto', md: '100vh' }}
        minW={{ base: '90%', md: '50%' }}
        justifyContent="center"
        display="flex"
        flexDirection="column"
        alignItems="center"
        mx="1rem"
        mt={{ base: '1rem', md: '2rem', lg: '3rem' }}
        gap={2}
      >
        <CheckInOut user={user} />
      </Box>
      <Box
        justifyContent="center"
        display="flex"
        flexDirection="column"
        alignItems="center"
      >
        <Button
          w={['100%', '95%', '90%', '70%']} 
          h={['3.5rem', '4rem']} 
          bg="white"
          mb={['4rem', '5rem']} 
          color="#333"
          border="1px solid #333"
          borderRadius="36px"
          fontSize={['md', 'lg', 'xl']} 
          fontWeight="bold"
          leftIcon={<BsClockHistory />}
          onClick={() => navigate('/timeclock/history')}
        >
          ดูประวัติบันทึกเข้า - ออกงาน
        </Button>
      </Box>
    </Box>
  );
};

export default Timeclock;
