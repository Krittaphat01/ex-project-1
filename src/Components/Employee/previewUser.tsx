/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Button, Center, HStack, Text, VStack } from '@chakra-ui/react';

function PreviewUser({ dataOne, dataTwo, createUser, isLoading }: any) {
  return (
    <>
      <Center>
        <VStack>
          <Text fontSize={'2xl'} pr={5} textDecoration={'underline'}>
            {dataTwo.account}
          </Text>
        </VStack>
      </Center>
      <VStack
        border={'1px'}
        maxW={'70%'}
        mx={'auto'}
        py={4}
        mt={5}
        borderRadius={'16px'}
      >
        <HStack px={9} my={2} minW={'100%'} mx={'auto'}>
          <Box w={'40%'}>
            <Text>ชื่อ</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.fname}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>นามสกุล</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.lname}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>ชื่อเล่น</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.nickname}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>แผนก</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.department}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>ตำแหน่ง</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.position}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>เลขบัตรประชาชน</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.ssid}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>วันเกิด</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.dob}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>เบอร์โทร</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.phone}</Text>
          </Box>
        </HStack>
        <HStack px={9} my={2} mx={'auto'} minW={'100%'}>
          <Box w={'40%'}>
            <Text>ไลน์</Text>
          </Box>
          <Box w={'fit-content'}>
            <Text> : </Text>
          </Box>
          <Box w={'50%'}>
            <Text>{dataOne.line}</Text>
          </Box>
        </HStack>
      </VStack>
      <Center>
        <Button
          _active={{ opacity: 0.8 }}
          w="70%"
          mt={2}
          borderRadius={'16px'}
          color={'#fff'}
          bg="FF3E17"
          _hover={{ opacity: 0.8 }}
          onClick={() => createUser()}
          isLoading={isLoading}
          border="1px solid white"
          h="3.5rem"
        >
          สร้าง
        </Button>
      </Center>
    </>
  );
}

export default PreviewUser;
