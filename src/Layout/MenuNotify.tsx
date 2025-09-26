'use client';
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Menu,
  Button,
  MenuButton,
  MenuList,
  Box,
  Text,
  Flex,
  MenuItem,
  useMediaQuery,
  useToast,
  useDisclosure,
  MenuGroup,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import DetailModal from '../Components/Notify';
import { getAuth } from 'firebase/auth';
import { GoBell } from 'react-icons/go';
import { LuCake } from 'react-icons/lu';

const db = getFirestore();

function MenuNotify() {
  const [message, setMessage] = useState<any[]>([]);
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [notificationCountAll, setNotificationCountAll] = useState<number>(0);
  const [messageCount, setMessageCount] = useState<number>(0);

  const toast = useToast();

  // ฟังก์ชันดึงการแจ้งเตือนและข้อความที่ยังไม่ได้อ่านของผู้ใช้ปัจจุบันตาม uid
  const getNoti = (uid: string) => {
    if (!uid) {
      return;
    }

    onSnapshot(
      query(
        collection(db, 'NewsMessage'),
        where('uid', '==', uid), // กรองตาม uid ของผู้ใช้ปัจจุบัน
        where('isRead', '==', false), // แสดงเฉพาะที่ยังไม่ได้อ่าน
      ),
      (res) => {
        const docs = res.docs;
        const allNoti: any[] = [];
        docs.forEach((item) => {
          allNoti.push({
            ...item.data(),
            createdAt: item.data().createdAt.toDate(),
            docId: item.id,
          });
        });
        setMessage(allNoti); // ตั้งค่าให้ state มีเฉพาะข้อความที่ยังไม่ได้อ่าน
      },
    );
  };

  // ฟังก์ชันอัปเดตสถานะ isRead เป็น true เมื่อผู้ใช้เปิดดูการแจ้งเตือน

  useEffect(() => {
    setMessageCount(message.length);
  }, [message]);

  const totalNotiCount = () => {
    const unsubscribeNotifications = notifications.filter(
      (notification: any) =>
        notification.reciepId === currentUserId && !notification.isRead,
    );

    setNotificationCount(notifications.length);
    setNotificationCountAll(
      message.length + notifications.length, // รวมทั้งข้อความและการแจ้งเตือนที่ยังไม่ได้อ่าน
    );
  };

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (user) {
      setCurrentUserId(user.uid);
      getNoti(user.uid); // เรียกใช้งานเมื่อ uid ของผู้ใช้เปลี่ยนแปลง
    }
  }, []);

  useEffect(() => {
    totalNotiCount();
  }, [message, notifications]);

  useEffect(() => {
    if (!currentUserId) return;

    const unsubscribeNotifications = onSnapshot(
      query(
        collection(db, 'Notification'),
        where('reciepId', '==', currentUserId), // Fetch only notifications for the current user
      ),
      (snapshot) => {
        const newNotifications = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setNotifications(newNotifications); // Set notifications filtered by reciepId
      },
      (error) => {
        toast({
          title: 'Error',
          description: `Failed to fetch notifications: ${error.message}`,
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      },
    );

    return () => {
      unsubscribeNotifications();
    };
  }, [currentUserId, toast]);

  const clearMessages = async () => {
    try {
      // ลบการแจ้งเตือนทั้งหมดสำหรับผู้ใช้ปัจจุบัน
      const deletePromises = notifications
        .filter((notification) => notification.reciepId === currentUserId)
        .map((notification) => {
          const notificationRef = doc(db, 'Notification', notification.id);
          return deleteDoc(notificationRef);
        });

      await Promise.all(deletePromises);

      setNotifications((prevNotifications) =>
        prevNotifications.filter(
          (notification) => notification.reciepId !== currentUserId,
        ),
      );

      totalNotiCount();
      toast({
        title: 'ลบข้อความสำเร็จ',
        status: 'success',
        duration: 3000,
        position: 'top',
      });
      onClose();
    } catch (error) {
      toast({
        title: 'ลบข้อความไม่สำเร็จ',
        description: 'กรุณาลองใหม่อีกครั้ง',
        status: 'error',
        duration: 3000,
        position: 'top',
      });
    }
  };

  const userNotifications = notifications.filter(
    (notification) =>
      notification.reciepId === currentUserId && !notification.isRead,
  );
  function handleMessageClick(index: number): void {
    throw new Error('Function not implemented.');
  }

  return (
    <Box>
      <Menu size="400px">
        {isSmallScreen && (
          <MenuButton
            _hover={{ opacity: 1 }}
            _active={{ bg: 'none' }}
            borderRadius={'10px'}
            as={Button}
            bg={'none'}
            color={'red'}
            p={0}
            className="menu-button"
          >
            <Flex
              flexDirection={'row'}
              w={'100%'}
              h={'100%'}
              justifyContent={'flex-end'}
              m={0}
            >
              <Box mt={'10px'} fontSize={'25'} ml={1}>
                <GoBell />
              </Box>

              {notificationCountAll > 0 && (
                <Box
                  mb={'15px'}
                  p={'1.4px'}
                  px={2}
                  textAlign={'center'}
                  borderRadius={'50%'}
                  width={'20px'}
                  height={'20px'}
                  bg={'red'}
                  fontSize={'sm'}
                  color={'white'}
                  display={'flex'}
                  alignItems={'center'}
                  justifyContent={'center'}
                  ml={-2}
                >
                  <Text fontSize={13} fontWeight={600}>
                    {notificationCountAll}
                  </Text>
                </Box>
              )}
            </Flex>
          </MenuButton>
        )}
        {isLargeScreen && (
          <MenuButton
            right={['0px', '0px', '0px', '60px', '60px', '60px']}
            _hover={{ opacity: 1 }}
            _active={{ bg: 'none' }}
            borderRadius={'10px'}
            as={Button}
            bg={'none'}
            color={'#fff'}
            p={0}
            mr={2}
            zIndex={1}
            className="menu-button"
          >
            <Flex>
              <Box mt={'10px'} fontSize={'30'} ml={1}>
                <GoBell />
              </Box>
              {notificationCountAll > 0 && (
                <Box
                  mb={'15px'}
                  p={'1.4px'}
                  px={2}
                  textAlign={'center'}
                  borderRadius={'50%'}
                  width={'20px'}
                  height={'20px'}
                  bg={'red'}
                  fontSize={'sm'}
                  color={'white'}
                  display={'flex'}
                  alignItems={'center'}
                  justifyContent={'center'}
                  ml={-2}
                >
                  <Text fontSize={13} fontWeight={600}>
                    {notificationCountAll}
                  </Text>
                </Box>
              )}
            </Flex>
          </MenuButton>
        )}

        <MenuList
          h={'400px'}
          border={'2px'}
          borderRadius={'10px'}
          minW={'300px'}
          maxW={'300px'}
        >
          <Tabs isFitted>
            <TabList>
              <Tab>
                <Text color={'black'}>inbox</Text>
                <Text
                  color={'white'}
                  bg={messageCount > 0 ? 'red' : 'transparent'}
                  borderRadius={'100%'}
                  width={'22px'}
                  height={'20px'}
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  ml="1rem"
                >
                  {messageCount > 0 ? messageCount : ''}{' '}
                </Text>
              </Tab>
              <Tab className="hbd">
                <Text color={'black'}>HBD</Text>
                <Text
                  color={'white'}
                  bg={notificationCount > 0 ? 'red' : 'transparent'}
                  borderRadius={'100%'}
                  width={'22px'}
                  height={'20px'}
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  ml="1rem"
                >
                  {notificationCount > 0 ? notificationCount : ''}{' '}
                </Text>
              </Tab>
            </TabList>

            <TabPanels>
              <TabPanel color={'black'} overflowY="auto" maxH="350px">
                {message.length > 0 ? (
                  message.slice(0, 1).map((msg, index) => (
                    <MenuItem
                      key={msg.docId}
                      fontSize={[14, 14, 14, 16, 16, 18, 20]}
                      onClick={() => handleMessageClick(index)}
                      border="none" // Ensure no border
                      _hover={{ bg: 'transparent' }} // Optional: Remove hover effect if needed
                    >
                      <Box w={250} border="none">
                        <DetailModal item={msg} />
                      </Box>
                    </MenuItem>
                  ))
                ) : (
                  <Flex
                    justifyContent={'center'}
                    p={2}
                    fontSize={[14, 14, 14, 16, 16, 18, 18]}
                  >
                    <Text>None New Notification</Text>
                  </Flex>
                )}
              </TabPanel>

              <TabPanel
                overflowY="auto"
                maxH="350px"
                bgGradient="linear(to-r, pink.100, yellow.100)"
                borderWidth={2}
                borderColor="pink.300"
                borderRadius="16px"
                boxShadow="xl"
                p={4}
              >
                {currentUserId && notifications.length > 0 ? (
                  <MenuGroup
                    title="Messages"
                    fontWeight="bold"
                    color={'purple.700'}
                    fontSize={[14, 14, 14, 16, 16, 18, 18]}
                  >
                    {notifications
                      .sort((a, b) => b.createdAt.seconds - a.createdAt.seconds)
                      .map((notification) => (
                        <MenuItem
                          key={notification.id}
                          bgGradient="linear(to-r, pink.100, yellow.100)"
                        >
                          <Box
                            _hover={{ bg: 'gray.200' }}
                            borderWidth={1}
                            borderRadius={'8px'}
                            borderColor="gray.400"
                            p={0.5}
                            bg="white"
                            bgGradient="linear-gradient(45deg, red, orange, yellow, green, blue, indigo, violet)"
                          >
                            <Flex
                              bgGradient="linear(to-r, pink.100, yellow.100)"
                              p={'1rem'}
                            >
                              <Box fontSize={'32px'}>
                                <LuCake color="purple" />
                              </Box>
                              <Box ml={4}>
                                <Text
                                  fontSize={[14, 14, 14, 16, 16, 18, 18]}
                                  color={'black'}
                                >
                                  <Text
                                    ml={1}
                                    fontWeight={600}
                                    as="span"
                                    color={'purple.700'}
                                  >
                                    {notification.senderName}
                                  </Text>
                                </Text>
                                <Text
                                  color={'black'}
                                  fontSize={[14, 14, 14, 16, 16, 18, 18]}
                                  noOfLines={30}
                                  overflowWrap="break-word"
                                  wordBreak="break-word"
                                >
                                  {notification.word}
                                </Text>

                                <Text fontSize="sm" color="gray.500">
                                  {new Date(
                                    notification.createdAt.seconds * 1000,
                                  ).toLocaleString()}
                                </Text>
                              </Box>
                            </Flex>
                          </Box>
                        </MenuItem>
                      ))}
                  </MenuGroup>
                ) : (
                  <Flex
                    justifyContent={'center'}
                    p={2}
                    color={'purple.700'}
                    fontSize={['14']}
                  >
                    <Text>None New Message</Text>
                  </Flex>
                )}
                <Button
                  onClick={clearMessages}
                  colorScheme="pink"
                  size="sm"
                  mt={4}
                  className="clear-message"
                >
                  Clear Message
                </Button>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </MenuList>
      </Menu>
    </Box>
  );
}

export default MenuNotify;
