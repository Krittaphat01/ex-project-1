import { Box, Heading, Text,  } from '@chakra-ui/react';

const EmployeeDetail = () => {
  return (
    <Box>

      <Box bg="pink.500" h="400px" color="white" p={5}>
        <Heading size="lg">Employee Dashboard</Heading>
        <Text mt={2}>Welcome to the employee detail page</Text>
      </Box>
      <Box p={5}>
        <Heading size="lg">ข้อมูลพนักงาน</Heading>
        <Text fontSize="xl" mt={2}>ชื่อ: -</Text>
        <Text fontSize="xl">แผนก: -</Text>
        <Text fontSize="xl">อีเมล: -</Text>
        <Text fontSize="xl">โทรศัพท์: -</Text>
      </Box>
    </Box>
  );
};

export default EmployeeDetail;
