/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Card,
  CardBody,
  Flex,
  Grid,
  Heading,
  Image,
  Text,
  useMediaQuery,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../Config/config-db';
import moment from 'moment';
import 'moment/locale/th'; // Ensure Thai locale is loaded
import MenuNotify from '../../Layout/MenuNotify';
import { getAuth } from 'firebase/auth'; // Import firebase auth
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';

const NewsMessage = () => {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const [isLoading, setIsLoading] = useState(false);
  const [filterNews, setFilterNews] = useState<any[]>([]);
  const navigate = useNavigate();

  const getNewsData = (_uid: string) => {
    setIsLoading(true);

    const newsCol = collection(db, 'NewsMessage');
    const q = query(newsCol, orderBy('create', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newsData = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      }));
      setFilterNews(newsData);
      setIsLoading(false);
    });

    return unsubscribe; // สำหรับหยุดการฟังข้อมูลเมื่อคอมโพเนนต์ถูกถอดออก
  };

  useEffect(() => {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    let unsubscribe: () => void;

    if (currentUser) {
      unsubscribe = getNewsData(currentUser.uid);
    } else {
      console.log('User not logged in');
    }

    return () => {
      if (unsubscribe) unsubscribe(); // หยุดฟังข้อมูลเมื่อคอมโพเนนต์ unmount
    };
  }, []);

  const handleNews = (id: string) => {
    navigate(`/newsmessage/${id}`);
  };

  return (
    <Box>
      {isSmallScreen && (
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          top="0"
          color="white"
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
              ข่าวสารประชาสัมพันธ์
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
          position="relative" // Add relative position to the heading
        >
          {/* Centered Box for Text */}
          <Box flex="1" display="flex" justifyContent="center">
            <Flex
              justify="center"
              cursor="pointer"
              onClick={() => navigate('/newsmessage')}
            >
              <Text>ข่าวสารประชาสัมพันธ์</Text>
            </Flex>
          </Box>

          {/* Right-aligned MenuNotify */}
          <Box right="1rem" className="notifications">
            <MenuNotify />
          </Box>
        </Heading>
      )}
      <Box
        display="flex"
        justifyContent="center"
        px="0.25rem"
        borderRadius="8px"
        bg={'#ffffff'}
        m="2rem 0 5rem 0"
        w={'100%'}
      >
        <Grid
          templateColumns={[
            'repeat(1,1fr)',
            'repeat(1,1fr)',
            'repeat(2,1fr)',
            'repeat(3,1fr)',
            'repeat(3,1fr)',
            'repeat(3,1fr)',
          ]}
          gap={1}
          w={'85%'}
        >
          {filterNews.map((n, index) => (
            <Card
              h="22rem"
              key={index}
              cursor="pointer"
              onClick={() => handleNews(n.id as string)}
              bg={'#fff'}
              borderRadius="20px"
              justifyItems={'center'}
              alignItems={'center'}
              boxShadow="0px 12px 20px rgba(0, 0, 0, 0.15), 0px -8px 12px rgba(0, 0, 0, 0.05)"
            >
              <Box
                h="12.5rem"
                w={'85%'}
                display="flex"
                justifyContent="center"
                alignItems="end"
                bg={'#e0e0e0'}
                borderRadius="20px"
                mt={'7%'}
              >
                <Box>
                  <Image
                    w={'100%'}
                    h="11.5rem"
                    src={n?.refImg}
                    objectFit="contain"
                    key={index}
                  />
                </Box>
              </Box>
              <CardBody p="1rem">
                <Box mt="1rem">
                  <Text
                    fontSize={['16px', '16px', '16px', '16px', '16px', '18px']}
                    fontWeight="bold"
                    color={'#484848'}
                  >
                    {n.section} (
                    {n.createdAt
                      ? moment(n.createdAt.toDate()).format('MMMM YYYY')
                      : '-'}
                    )
                  </Text>
                </Box>
                <Box>
                  <Text color="#A3AED0" fontSize={'14px'}>
                    {n.title}
                  </Text>
                </Box>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default NewsMessage;
