import { Box, Flex, Text } from '@chakra-ui/react';
import { BiHomeAlt } from 'react-icons/bi';
import { useLocation, useNavigate } from 'react-router-dom';
import { BsFillGridFill } from "react-icons/bs";
import { FiPieChart } from 'react-icons/fi';
import { MdOutlineWatchLater } from 'react-icons/md';
import { AiOutlineFileAdd } from 'react-icons/ai';

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <Box
      zIndex={1}
      h="4rem"
      bg="white"
      color="gray.600"
      position="fixed"
      w="100%"
      bottom="0"
      boxShadow="rgba(60, 64, 67, 0.3) 0px 1px 2px 0px, rgba(60, 64, 67, 0.15) 0px 2px 6px 2px"
    >
      <Flex justify="space-around" mt="1rem">
        <Box
          w={'20%'}
          fontSize="1.8rem"
          display="flex"
          alignItems="center"
          flexDirection="column"
          cursor="pointer"
          color={location.pathname === '/newsmessage' ? 'red' : '#6B6B6B'}
          onClick={() => navigate('/newsmessage')}
        >
          <BiHomeAlt />
          <Text fontSize="0.8rem">หน้าหลัก</Text>
        </Box>
        <Box
          w={'20%'}
          fontSize="1.8rem"
          cursor="pointer"
          display="flex"
          alignItems="center"
          flexDirection="column"
          color={location.pathname === '/dashboard' ? 'red' : '#6B6B6B'}
          onClick={() => navigate('/dashboard')}
        >
          <FiPieChart />
          <Text fontSize="0.8rem">สถิติการลา</Text>
        </Box>
        <Box
          w={'20%'}
          fontSize="1.8rem"
          display="flex"
          alignItems="center"
          flexDirection="column"
          cursor="pointer"
          color={location.pathname === '/timeclock' ? 'red' : '#6B6B6B'}
          onClick={() => navigate('/timeclock')}
        >
          <MdOutlineWatchLater fontSize={'1.8rem'} />
          <Text fontSize="0.8rem">บันทึกเวลา</Text>
        </Box>
        <Box
          w={'20%'}
          fontSize="1.8rem"
          cursor="pointer"
          display="flex"
          alignItems="center"
          flexDirection="column"
          color={location.pathname === '/formLeave' ? 'red' : '#6B6B6B'}
          onClick={() => navigate('/formLeave')}
        >
          <AiOutlineFileAdd />
          <Text fontSize="0.8rem">การลา</Text>
        </Box>
        <Box
          w={'20%'}
          fontSize="1.8rem"
          cursor="pointer"
          display="flex"
          alignItems="center"
          flexDirection="column"
          color={location.pathname === '/profile' ? 'red' : '#6B6B6B'}
          onClick={() => navigate('/profile')}
        >
          <BsFillGridFill />
          <Text fontSize="0.8rem">อื่นๆ</Text>
        </Box>
      </Flex>
    </Box>
  );
};

export default Footer;
