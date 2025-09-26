/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Spinner,
  Text,
  useMediaQuery,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
} from '@chakra-ui/react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore'; // เพิ่ม updateDoc
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../../Config/config-db';
import { MessageValue } from '../../../Types/Type';
import moment from 'moment';
import 'moment/locale/th'; // Ensure Thai locale is loaded

const DetailNews = () => {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const [newsValue, setNewsValue] = useState<MessageValue>();
  const [isLoading, setIsLoading] = useState(false);
  const { detailnews } = useParams();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false); // ใช้ state สำหรับเปิด/ปิด Modal

  // ฟังก์ชันสำหรับอัปเดต isRead เป็น true
  const markAsRead = async (docId: string) => {
    try {
      const newsDocRef = doc(db, 'NewsMessage', docId);
      await updateDoc(newsDocRef, { isRead: true }); // อัปเดต isRead เป็น true
    } catch (error) {
      console.error('Error updating isRead status:', error);
    }
  };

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
      setIsLoading(false);

      if (!data.isRead) {
        markAsRead(doc.id);
      }
    });
  }

  useEffect(() => {
    fetchData();
  }, [detailnews]);

  const handleClose = () => {
    navigate('/newsmessage');
  };

  const handleImageClick = () => {
    setIsOpen(true); // เปิด Modal เมื่อคลิกที่รูป
  };

  const handleModalClose = () => {
    setIsOpen(false); // ปิด Modal
  };

  return (
    <Box>
      {isSmallScreen && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          top="0"
          color="white"
          w="100%"
          h="5rem"
          border={'1px solid #E6F5FF'}
        >
          <Flex justify="center">
            <Text fontWeight={'bold'} fontSize={['22px', '22px', '28px', '28px', '28px', '28px']} color={'#484848'}>
              ข่าวสารประชาสัมพันธ์
            </Text>
          </Flex>
        </Box>
      )}
      {isLargeScreen && (
        <Heading
          p="1rem"
          w="100%"
          h="6rem"
          bg="#fff"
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
              <Text>ข้อมูลข่าวสารประชาสัมพันธ์</Text>
            </Flex>
          </Box>
        </Heading>
      )}
      <Box p={['2rem', '2rem', '3rem', '4rem', '5rem', '5rem']}>
        {isLoading ? (
          <Flex justify="center">
            <Spinner />
          </Flex>
        ) : (
          <Box p="0.5rem">
            <Flex justify="center">
              <Box
                w={['100%', '100%', '90%', '60%', '50%', '40%']}
                h="21rem"
                bg={'#fff'}
                justifyItems={'center'}
                alignItems={'center'}
                border={'none'}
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
                  <Image
                    w={['100%', '30rem', '30rem', '30rem', '30rem', '30rem']}
                    h="11.5rem"
                    objectFit="contain"
                    src={newsValue?.refImg}
                    cursor="pointer"
                    onClick={handleImageClick} // เพิ่ม onClick ที่รูป
                  />
                </Box>
                <Modal isOpen={isOpen} onClose={handleModalClose} size="4xl">
                  <ModalOverlay />
                  <ModalContent bg="transparent" boxShadow="none">
                    <ModalBody display="flex" justifyContent="center" alignItems="center">
                      <Image src={newsValue?.refImg} maxH="90vh" maxW="90vw" />
                    </ModalBody>
                  </ModalContent>
                </Modal>

                <Box>
                  <Text
                    fontSize="18px"
                    fontWeight="bold"
                    whiteSpace="pre-line"
                    mt="1rem"
                  >
                    {newsValue?.section}{' '}
                    {newsValue?.createdAt?.toDate() ? (
                      <Text as="span" fontSize="14px" color="gray">
                        (
                        {moment(newsValue.createdAt.toDate()).format(
                          'DD MMMM YYYY',
                        )}
                        )
                      </Text>
                    ) : (
                      '-'
                    )}
                  </Text>
                  <Text
                    fontSize="14px"
                    color="gray"
                    whiteSpace="pre-line"
                  >
                    {newsValue?.title || '-'}
                  </Text>
                </Box>
              </Box>
            </Flex>
            <Box display="flex" justifyContent="center" mt="1rem">
              <Box pl="1rem" w={['100%', '100%', '90%', '60%', '50%', '40%']}>
                <Text whiteSpace="pre-line">{newsValue?.detail}</Text>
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

        <Box display="flex" justifyContent="center">
          <Button
            h="50px"
            w={['80%', '80%', '60%', '50%', '40%', '40%']}
            bg="#1A1D1F"
            color="white"
            className="CloseButton"
            onClick={handleClose}
            mt={4}
            mb={'4rem'}
          >
            ปิด
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default DetailNews;
