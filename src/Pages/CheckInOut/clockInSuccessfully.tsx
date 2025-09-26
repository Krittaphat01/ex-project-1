import { Box, Text, VStack, Image, Button, Textarea, Flex } from '@chakra-ui/react';
import HeaderCheckInOut from './header';
import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import moment from "moment";
import "moment/locale/th";
import { db } from '../../Config/config-db'; 
import { doc, updateDoc } from 'firebase/firestore';

const Successfully: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLate, lateMinutes, clockInTime, docId } = location.state || {};
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError('กรุณาระบุเหตุผลก่อนส่งข้อมูล');
      return;
    }
    setError('');
    try {
      if (docId) {
        await updateDoc(doc(db, 'clocktime', docId), {
          lateReason: reason,
        });
        setSubmitted(true);
      } else {
        console.error('Missing docId, unable to update Firestore.');
      }
    } catch (error) {
      console.error('Error saving reason:', error);
    }
  };

  moment.updateLocale("th", {
    weekdays: [
      "วันอาทิตย์", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์",
    ],
    months: [
      "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
      "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ]
  });

  const currentDay = moment().format("dddd");
  const currentDate = moment().format("D MMMM YYYY");
  const currentTime = moment().format("HH:mm");

  if (isLate && !submitted) {
    return (
      <>
        <HeaderCheckInOut />
        <VStack spacing={6} align="center" mt={8}>
          <Box textAlign="center" p={4} w="90%" bg="gray.100" borderRadius="lg">
            <Flex direction="column">
              <Flex justify="space-between" w="100%">
                <Text fontSize="24px" fontWeight="bold" color="gray.800">
                  {currentDay}
                </Text>
                <Text fontSize="24px" color="red.500" fontWeight="bold">
                  {currentTime}
                </Text>
              </Flex>
              <Text fontSize="18px" color="gray.700" alignSelf="flex-start">
                {currentDate}
              </Text>
            </Flex>
          </Box>

          <Box textAlign="center" p={4}>
            <Text fontSize="32px" fontWeight="bold" color="red.500" mb={4}>
              คุณมาสาย {lateMinutes} นาที
            </Text>
          </Box>
          <Image src="/img/Group 139.png" alt="Late" boxSize="200px" />
          <Box textAlign="center" p={4} w="90%">
            <Text fontSize="20px" color="#484848" mb={2} fontWeight="bold">
              ช่วยระบุสาเหตุให้หน่อยนะ
            </Text>
            <Textarea
              placeholder="ระบุเหตุผล..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              size="md"
            />
            {error && <Text color="red.500" mt={2}>{error}</Text>}
          </Box>
          <Button
            onClick={handleSubmit}
            w={"90%"}
            h={"3.5rem"}
            bg={"black"}
            color={"white"}
            borderRadius={"36px"}
            fontSize={"18px"}
            marginBottom={"70px"}
          >
            ส่งข้อมูล
          </Button>
        </VStack>
      </>
    );
  }

  return (
    <>
      <HeaderCheckInOut />
      <VStack spacing={6} align="center" mt={8}>
        <Box textAlign="center" p={4}>
          <Text fontSize="32px" fontWeight="bold" color="#188F47" mb={4}>
            Clock In Successfully.
          </Text>
        </Box>
        <Image src="/img/Group 135.png" alt="Success" boxSize="200px" />
        <Box textAlign="center" p={4}>
          <Text fontSize="32px" fontWeight="bold" color="#27CF6A" mb={4}>
            Have a nice Day
          </Text>
          <Text fontSize="24px" color="#484848" mb={2}>
            เวลาเข้างาน: {clockInTime}
          </Text>
          {isLate && (
            <Box
              bg="red.50"
              p={4}
              borderRadius="md"
              border="1px solid"
              borderColor="red.200"
              mb={4}
            >
              <Text fontSize="20px" color="red.500">
                คุณมาสาย {lateMinutes} นาที
              </Text>
            </Box>
          )}
        </Box>
        <Button
          onClick={() => navigate('/timeclock')}
          mt={'1rem'}
          mb={'5rem'}
          w={'95%'}
          h={'4rem'}
          bg={'black'}
          color={'white'}
          border={'1px solid #333'}
          borderRadius={'36px'}
          fontSize={'20px'}
        >
          เสร็จสิ้น/กลับหน้าหลัก
        </Button>
      </VStack>
    </>
  );
};

export default Successfully;