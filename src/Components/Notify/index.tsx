'use client';
import { useState, useEffect } from 'react';
import { Text, Box, Flex, Icon } from '@chakra-ui/react';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import {
  collection,
  getDocs,
  orderBy,
  query,
  updateDoc,
  doc,
  where,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth'; // Import เพื่อใช้ Firebase Authentication
import { db } from '../../Config/config-db';
import { IoIosRadioButtonOn } from 'react-icons/io';

interface NotificationItem {
  docId: string;
  section: string;
  word: string;
  createdAt: Date;
  create: string;
  title: string;
  detail: string;
  refImg?: string;
  id?: string;
  isRead?: boolean;
}

interface DetailModalProps {
  item: NotificationItem;
}

function DetailModal({ item }: DetailModalProps) {
  const [Localitem, setLocalItem] = useState<NotificationItem>(item);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [filterNews, setFilterNews] = useState<NotificationItem[]>([]);
  const auth = getAuth(); // ใช้ Firebase Authentication
  const currentUser = auth.currentUser; // ดึงผู้ใช้ปัจจุบัน

  useEffect(() => {
    setLocalItem(item);
  }, [item]);

  const getNewsData = async () => {
    if (!currentUser) return; // ถ้าไม่มีผู้ใช้ปัจจุบันให้หยุดการทำงาน

    setIsLoading(true);
    const newsCol = collection(db, 'NewsMessage');
    const q = query(
      newsCol,
      orderBy('create', 'desc'),
    );
    const newsData = (await getDocs(q)).docs.map((i) => ({
      ...i.data(),
      id: i.id,
    })) as NotificationItem[];

    // กรองเฉพาะข่าวที่ยังไม่ได้อ่าน (isRead === false)
    const unreadNews = newsData.filter((news) => !news.isRead);
    if (unreadNews.length > 0) {
      setFilterNews(unreadNews); // แสดงเฉพาะรายการที่ยังไม่ได้อ่าน
    }
    setIsLoading(false);
  };

  useEffect(() => {
    getNewsData();
  }, []);

  const handleNews = async (uid: string) => {
    // อัปเดตสถานะ isRead เป็น true เมื่อกด
    const docRef = doc(db, 'NewsMessage', uid);
    await updateDoc(docRef, { isRead: true });

    // นำทางไปยังหน้ารายละเอียด
    navigate(`/newsmessage/${uid}`);

    // อัปเดตรายการข่าวใน state ให้แสดงเฉพาะข่าวที่ยังไม่ได้อ่าน
    setFilterNews((prev) => prev.filter((news) => news.id !== uid));
  };

  return (
    <Flex direction="column">
      {filterNews.length > 0 ? (
        filterNews.map((news) => (
          <Flex
            key={news.id}
            cursor="pointer"
            p={2}
            borderWidth={1}
            borderRadius={'8px'}
            borderColor="gray.400"
            _hover={{ bg: 'gray.50' }}
            alignItems="center" // Align icon and text vertically in the center
            onClick={() => handleNews(news.id as string)}
            mb={2}
            className="inbox"
          >
            <Icon viewBox="0 0 200 200" color="black">
              <path
                fill="currentColor"
                d="M 100, 100 m -75, 0 a 75,75 0 1,0 150,0 a 75,75 0 1,0 -150,0"
              />
            </Icon>

            <Box ml="1rem">
              <Text fontWeight={'bold'}>ประชาสัมพันธ์</Text>
              <Text fontWeight={'bold'}>{news.section}</Text>
              <Text w={'100%'} className="fixText">
                {news.word}
              </Text>
              <Text fontSize={'xs'}>
                {moment(new Date(news.create)).format('DD/MM/yyyy HH:mm ')}
              </Text>
            </Box>
          </Flex>
        ))
      ) : (
        <Flex justifyContent="center" p={4}>
          <Text>ไม่มีข่าวที่ยังไม่ได้อ่าน</Text>
        </Flex>
      )}
    </Flex>
  );
}

export default DetailModal;
