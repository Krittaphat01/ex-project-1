import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import React from 'react';
import MenuNotify from '../../Layout/MenuNotify';
import { useNavigate } from 'react-router-dom';

const HeaderCheckInOut: React.FC = () => {
  const isSmallScreen = window.innerWidth < 768;
  const isLargeScreen = window.innerWidth >= 768;
  const navigate = useNavigate();
  return (
    <>
      {isSmallScreen && (
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          top="0"
          w="100%"
          h="6rem"
          border={'1px solid #E6F5FF'}
        >
          <Box flex="1" />
          <Box textAlign="center">
            <Text
              fontSize={['20px', '22px', '28px', '28px', '28px', '28px']}
              color={'#484848'}
              fontWeight={'bold'}
            >
              บันทึกเวลาทำงาน
            </Text>
          </Box>
          <Box
            flex="1"
            display="flex"
            justifyContent="flex-end"
            mt={-2}
            mr={3}
            className="notifications"
          >
            <MenuNotify />
          </Box>
        </Box>
      )}
      {isLargeScreen && (
        <Heading
          p="1rem"
          w="100%"
          h="6rem"
          bg="#1A1D1F"
          color="#fff"
          fontFamily={'inherit'}
          fontSize={{ base: '20px', md: '26px', lg: '32px' }}
          display="flex"
          alignItems="center"
          position="relative"
        >
          <Box flex="1" display="flex" justifyContent="center">
            <Flex
              justify="center"
              cursor="pointer"
              onClick={() => navigate('/newsmessage')}
            >
              <Text> บันทึกเวลาการทำงาน</Text>
            </Flex>
          </Box>
        </Heading>
      )}
    </>
  );
};

export default HeaderCheckInOut;
