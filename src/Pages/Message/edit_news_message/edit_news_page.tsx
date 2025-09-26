import {
  Box,
  Image,
  Card,
  CardBody,
  Flex,
  Grid,
  Heading,
  Spinner,
  Text,
  useMediaQuery,
} from '@chakra-ui/react';
import { getAuth } from 'firebase/auth';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../../Config/config-db';
import moment from 'moment';

export default function EditNewsPage() {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const [isLoading, setIsLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [filterNews, setFilterNews] = useState<any[]>([]);
  const navigate = useNavigate();

  const getNewsData = async (uid: string) => {
    setIsLoading(true);
  
    try {
      // ดึง role จาก Firestore
      const userDocRef = collection(db, 'Profile');
      const userQuery = query(userDocRef, where('uid', '==', uid));
      const userSnapshot = await getDocs(userQuery);
      const userData = userSnapshot.docs[0]?.data();
      const role = userData?.role;
  
      let newsQuery;
  
      if (role === 'Admin') {
        // Admin เห็นทุกข่าว
        newsQuery = query(collection(db, 'NewsMessage'), orderBy('create', 'desc'));
      } else {
        // ผู้ใช้ทั่วไปเห็นเฉพาะของตัวเอง
        newsQuery = query(
          collection(db, 'NewsMessage'),
          where('uid', '==', uid),
          orderBy('create', 'desc')
        );
      }
  
      const newsData = (await getDocs(newsQuery)).docs.map((i) => ({
        ...i.data(),
        id: i.id,
      }));
  
      setFilterNews(newsData);
    } catch (error) {
      console.error('Error fetching news data:', error);
    }
  
    setIsLoading(false);
  };
  
  useEffect(() => {
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (currentUser) {
      console.log(currentUser.uid);
      getNewsData(currentUser.uid); // Pass current user's uid
    } else {
      console.log('User not logged in');
    }
  }, []);

  const handleNews = (id: string) => {
    navigate(`/editnews/${id}`);
  };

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
          h="5rem"
        >
          <Flex justify="center">
            <Text fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}>
              จัดการข่าวสารประชาสัมพันธ์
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
          display="flex"
          alignItems="center"
          position="relative" // Add relative position to the heading
        >
          <Box flex="1" display="flex" justifyContent="center">
            <Flex
              justify="center"
              cursor="pointer"
              onClick={() => navigate('/newsmessage')}
            >
              <Text>จัดการข้อมูลข่าวสารประชาสัมพันธ์</Text>
            </Flex>
          </Box>
        </Heading>
      )}
      <Box
        display="flex"
        justifyContent="center"
        px="0.25rem"
        p="1rem"
        pb={['7rem', '7rem', '7rem', '7rem', '7rem', '7rem']}
        pt={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem']}
        borderRadius="15px"
        border="1px solid #D9D9D9"
        mt={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
        my={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
        ml={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
        mr={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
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
          gap="5rem"
          w={['80%', '80%', '80%', '80%', '80%', '90%']}
        >
          {isLoading ? (
            <Flex
              justify="center"
              ml={['0rem', '0rem', '21rem', '22rem', '22rem', '22rem']}
            >
              <Spinner />
            </Flex>
          ) : filterNews.length === 0 ? (
            <Flex justify="center" alignItems={'center'}>
              <Text>ยังไม่มีข้อมูลประชาสัมพันธ์</Text>
            </Flex>
          ) : (
            filterNews.map((n, index) => (
              <Card
                h="auto"
                key={index}
                cursor="pointer"
                onClick={() => handleNews(n.id as string)}
                border="none"
                borderRadius="none"
              >
                <Box
                  h="250"
                  w={['100%', '100%', '100%', '100%', '100%', '100%']}
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  bg={'#D9D9D9'}
                  borderRadius="15px"
                >
                  <Box>
                    <Image
                      w={['100%', '100%', '100%', '100%', '100%', '100%']}
                      h="250"
                      src={n?.refImg}
                      objectFit="cover"
                      key={index}
                      borderTopRadius={'10px'}
                    />
                  </Box>
                </Box>{' '}
                <CardBody p="1rem">
                  {' '}
                  <Box mt="1rem">
                    {' '}
                    <Text
                      fontSize={[
                        '14px',
                        '14px',
                        '14px',
                        '16px',
                        '16px',
                        '18px',
                      ]}
                      fontWeight="bold"
                    >
                      {n.section} (
                      {n.createdAt
                        ? moment(n.createdAt.toDate()).format('DD MMMM YYYY')
                        : '-'}
                      )
                    </Text>
                  </Box>
                  <Box>
                    {' '}
                    <Text color="gray">{n.title}</Text>
                  </Box>
                </CardBody>
              </Card>
            ))
          )}
        </Grid>
      </Box>
    </Box>
  );
}
