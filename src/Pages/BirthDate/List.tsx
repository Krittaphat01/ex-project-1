/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Center,
  Container,
  Flex,
  HStack,
  Heading,
  Image,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useMediaQuery,
} from '@chakra-ui/react';
import { collection, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../../Config/config-db';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

import { IoSendSharp } from 'react-icons/io5';
import 'moment/locale/th'; // Import Thai locale
import { FaGift } from 'react-icons/fa';

function List() {
  const [list, setList] = useState<any[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const navigate = useNavigate();

  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');

  // Functions //
  const getUserDob = () => {
    setIsFetching(true);
    onSnapshot(collection(db, 'Profile'), (res) => {
      const docs = res.docs;
      const allList: any[] = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const fiveDaysLater = new Date(today);
      fiveDaysLater.setDate(today.getDate() + 5);

      docs.forEach((item) => {
        const dob = item.data().dob;
        if (dob) {
          const dobDate = new Date(dob);
          dobDate.setFullYear(today.getFullYear()); // Set the year to the current year
          dobDate.setHours(0, 0, 0, 0);

          // If the birthday has already passed this year, calculate for the next year
          if (dobDate < today) {
            dobDate.setFullYear(today.getFullYear() + 1);
          }

          // Check if the birthday is within the next 5 days
          if (dobDate >= today && dobDate <= fiveDaysLater) {
            allList.push({
              ...item.data(),
              daysUntilBirthday: Math.ceil(
                (dobDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
              ),
            });
          }
        }
      });

   
      allList.sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday);

      setList(allList);
      setIsFetching(false);
    });
  };

 
  useEffect(() => {
    getUserDob();
  }, []);

  moment.locale('th');

  return (
    <Box>
      {isSmallScreen && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          bg="#1A1D1F"
          top="0"
          color="white"
          w="100%"
          h="6rem"
        >
          <Flex justify="center">
            <Text fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}>
              รายการวันเกิด
            </Text>
          </Flex>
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
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
        >
          <HStack
            spacing="0.5rem"
            onClick={() => navigate('/newsmessage')}
            cursor="pointer"
            w="fit-content"
            _hover={{ color: '#ddd' }}
          >
            <Text>รายการวันเกิด</Text>
          </HStack>
        </Heading>
      )}
      <Container pt="2rem" pb="5rem">
        <Box pb="1rem">
          <Center pb="0.5rem">
            <Image
              src="img/hbdlucas.png"
              alt="image"
              w={'auto'}
              h={{ base: '150px', md: '300px' }}
            />
          </Center>
          <Text textAlign="center" fontSize="18px">
            รายชื่อวันเกิดพนักงานที่ใกล้จะถึงนี้
          </Text>
          <Text textAlign="center" fontSize="18px">
            เขียนอวยพรวันเกิดให้พวกเขากัน!
          </Text>
        </Box>
        <Box overflow="auto">
          <Table borderRadius={'10px'}>
            <Thead>
              <Tr>
                <Th
                  borderTopLeftRadius={'10px'}
                  fontFamily={'inherit'}
                  fontSize={'16px'}
                  textAlign={'center'}
                  fontWeight={'normal'}
                  w="6rem"
                >
                  
                </Th>
                <Th
                  fontFamily={'inherit'}
                  fontSize={'16px'}
                  textAlign={'left'}
                  fontWeight={'normal'}
                  w="6rem"
                >
                  {/* Heading for nickname and dob column */}
                </Th>
                <Th
                  borderTopRightRadius={'10px'}
                  fontFamily={'inherit'}
                  fontSize={'16px'}
                  textAlign={'center'}
                  fontWeight={'normal'}
                  w="6rem"
                >
                  {/* Empty heading for icon column */}
                </Th>
              </Tr>
            </Thead>
            <Tbody>
              {isFetching ? (
                <Tr>
                  <Td colSpan={3} textAlign="center">
                    <Spinner />
                  </Td>
                </Tr>
              ) : list.length === 0 ? (
                <Tr>
                  <Td colSpan={3} textAlign="center">
                    ไม่มีรายชื่อคนที่เกิดเร็วๆนี้
                  </Td>
                </Tr>
              ) : (
                list.map((item: any, index: number) => (
                  <Tr
                    key={index}
                    onClick={() => navigate('/dobForm', { state: { item } })}
                    cursor="pointer"
                    boxShadow="0px 4px 4px 0px rgba(0, 0, 0, 0.1)"
                    _hover={{
                      boxShadow: '0px 8px 8px 0px rgba(0, 0, 0, 0.2)',
                    }}
                    borderRadius="md"
                    className="hbdfriend"
                  >
                    <Td textAlign={'center'}>
                      <Image
                        w={'80px'}
                        h={'80px'}
                        borderRadius="md"
                        src={
                          item?.profileImage
                            ? item.profileImage
                            : '/img/user-1.jpg'
                        }
                        fallbackSrc="/img/user-1.jpg"
                        objectFit="cover"
                      />
                    </Td>

                    <Td>
                      {item.nickname}
                      <Text mt={1}>
                        <Flex align="center">
                          {moment(new Date(item.dob))
                            .locale('th')
                            .format('DD / MMMM / YYYY')}
                          <FaGift style={{ marginLeft: '0.5rem' }} />
                        </Flex>
                      </Text>
                    </Td>

                    <Td textAlign={'center'}>
                      <IoSendSharp />
                    </Td>
                  </Tr>
                ))
              )}
            </Tbody>
          </Table>
        </Box>
      </Container>
    </Box>
  );
}

export default List;
