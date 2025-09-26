/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Image,
  Spinner,
  Text,
  useMediaQuery,
  Input,
} from '@chakra-ui/react';
import { deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'; // เพิ่ม updateDoc
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../../Config/config-db';
import { MessageValue } from '../../../Types/Type';
import moment from 'moment';
import 'moment/locale/th'; // Ensure Thai locale is loaded

const DetailEditNews = () => {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const [newsValue, setNewsValue] = useState<MessageValue>();
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [section, setSection] = useState('');
  const { detailnews } = useParams();
  const navigate = useNavigate();

  async function fetchData() {
    setIsLoading(true);
    onSnapshot(doc(db, 'NewsMessage', detailnews as string), (doc) => {
      const data: MessageValue = {
        section: doc.data()?.section,
        title: doc.data()?.title,
        detail: doc.data()?.detail,
        refImg: doc.data()?.refImg,
        create: doc.data()?.create,
        createdAt: doc.data()?.createdAt,
        status: false,
        isRead: doc.data()?.isRead ?? false,
      };
      setNewsValue(data);
      setTitle(data.title || '');
      setDetail(data.detail || '');
      setSection(data.section || '');
      setIsLoading(false);
    });
  }

  const handleEdit = async () => {
    try {
      const newsDocRef = doc(db, 'NewsMessage', detailnews as string);
      await updateDoc(newsDocRef, {
        title: title, // Use the current state value for title
        detail: detail, // Use the current state value for detail
        section: section,
      });
      alert('อัปเดตข่าวสารเรียบร้อยแล้ว!');
    } catch (error) {
      console.error('Error updating news:', error);
    }
  };

  const handleDelete = async () => {
    try {
      const confirmDelete = window.confirm(
        'คุณแน่ใจหรือไม่ว่าต้องการลบข่าวสารนี้?',
      );
      if (confirmDelete) {
        await deleteDoc(doc(db, 'NewsMessage', detailnews as string));
        alert('ลบข่าวสารเรียบร้อยแล้ว!');
        navigate('/newsmessage'); // กลับไปหน้ารายการข่าว
      }
    } catch (error) {
      console.error('Error deleting news:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [detailnews]);

  const handleClose = () => {
    navigate('/editnews');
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
              แก้ไขข่าวสารประชาสัมพันธ์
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
          position="relative"
        >
          <Box flex="1" display="flex" justifyContent="center">
            <Flex
              justify="center"
              cursor="pointer"
              onClick={() => navigate('/newsmessage')}
            >
              <Text>แก้ไขข้อมูลข่าวสารประชาสัมพันธ์</Text>
            </Flex>
          </Box>
        </Heading>
      )}
      <Box
        p="1rem"
        pb={['7rem', '7rem', '7rem', '7rem', '7rem', '7rem']}
        pt={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem']}
        borderRadius="15px"
        border="1px solid #464646"
        mt={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
        my={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
        ml={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
        mr={['1rem', '1rem', '1rem', '1rem', '5rem', '2rem']}
      >
        {isLoading ? (
          <Flex justify="center">
            <Spinner />
          </Flex>
        ) : (
          <Box p="0.5rem">
            <Flex justify="center">
              <Card
                p="0.25rem"
                boxShadow="rgba(0, 0, 0, 0.16) 0px 1px 5px"
                borderRadius="15px"
              >
                <Image
                  w={['100%', '30rem', '30rem', '30rem', '30rem', '30rem']}
                  h="100%"
                  borderRadius="15px"
                  src={newsValue?.refImg}
                />
              </Card>
            </Flex>
            <Box display="flex" justifyContent="center" mt="1rem">
              <Box p="1.5rem" w={['100%', '100%', '90%', '60%', '50%', '40%']}>
                <Text
                  fontSize="18px"
                  fontWeight="bold"
                  whiteSpace="pre-line"
                  mt="1rem"
                >
                  
                  {newsValue?.createdAt
                    ? moment(newsValue.createdAt.toDate()).format(
                        '(  DD MMMM YYYY  )',
                      )
                    : '-'}
                </Text>
                <Text mt={2} fontWeight={'bold'}>หัวข้อประชาสัมพันธ์</Text>
                <Input
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  fontSize="14px"
                  color="gray"
                  placeholder="section"
                  mt="0.5rem"
                />
                <Text mt={2} fontWeight={'bold'}>หัวข้อย่อย</Text>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  fontSize="14px"
                  color="gray"
                  placeholder="หัวข้อใหม่"
                  mt="0.5rem"
                />
                <Text mt={2} fontWeight={'bold'}>รายละเอียดประชาสัมพันธ์</Text>
                <Input
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  fontSize="14px"
                  color="gray"
                  placeholder="รายละเอียดใหม่"
                  mt="0.5rem"
                  as="textarea"
                  rows={10}
                  resize="none"
                  h={'10rem'}
                />
              </Box>
            </Box>

            <Box pt="1rem" mt="1rem">
              <Flex justify="flex-end">
                <Text fontSize="14px" color="gray.400">
                  {newsValue?.createdAt
                    ? moment(newsValue.createdAt.toDate()).format(
                        'DD MMMM YYYY HH:mm ',
                      )
                    : '-'}
                  PM.
                </Text>
              </Flex>
            </Box>
          </Box>
        )}
        <Box display="flex" justifyContent="center" gap={1}>
        <Button
          h="50px"
          w={['80%', '80%', '60%', '50%', '40%', '40%']}
          bg="teal"
          color="white"
          onClick={handleEdit}
          mt={4}
        >
          แก้ไข
        </Button>
        <Button
          h="50px"
          w={['80%', '80%', '60%', '50%', '40%', '40%']}
          bg="red.500"
          color="white"
          onClick={handleDelete}
          mt={4}
        >
          ลบ
        </Button>
        
          <Button
            h="50px"
            w={['80%', '80%', '60%', '50%', '40%', '40%']}
            bg="#1A1D1F"
            color="white"
            className="CloseButton"
            onClick={handleClose}
            mt={4}
          >
            ยกเลิก
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default DetailEditNews;
