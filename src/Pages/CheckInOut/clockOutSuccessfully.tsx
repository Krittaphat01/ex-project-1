import React, { useState } from 'react';
import { Box, Text, VStack, Image, Button, Center, Textarea } from '@chakra-ui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../Config/config-db'; 

interface LocationState {
  isEarlyLeave: boolean;
  clockOutTime: string;
  docId: string; 
}

const ClockOutSuccessfully: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const [remark, setRemark] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');


  const handleSubmit = async () => {
    if (!remark.trim()) {
      setError('กรุณาระบุเหตุผลก่อนส่งข้อมูล');
      return;
    }

    setError('');
    try {
      if (state?.docId) {
        await updateDoc(doc(db, 'clocktime', state.docId), {
          earlyLeaveReason: remark, // บันทึกเหตุผลการออกก่อนเวลา
        });
        setSubmitted(true);
      } else {
        console.error('Missing docId, unable to update Firestore.');
      }
    } catch (error) {
      console.error('Error saving early leave reason:', error);
    }
  };

  if (state?.isEarlyLeave && !submitted) {
    return (
      <Center minH="100vh" bg="white">
        <Box bg={'white'} p={8} maxW="md" w="full">
          <VStack spacing={6} align="center">
            <Image src="/img/Group 139.png" alt="Early Leave" boxSize="200px" />
            <Text fontSize="2xl" fontWeight="bold" color="orange.500">
              คุณเลิกงานก่อนเวลา
            </Text>
            <Textarea
              placeholder="ระบุสาเหตุ"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              size="md"
              borderRadius={'12px'}
            />
            {error && <Text color="red.500">{error}</Text>}
            <Button
              colorScheme="orange"
              size="lg"
              w="full"
              borderRadius={'24px'}
              onClick={handleSubmit}
            >
              ส่งข้อมูล
            </Button>
          </VStack>
        </Box>
      </Center>
    );
  }

  return (
    <Center minH="100vh" bg="white">
      <Box bg={'white'} p={8} maxW="md" w="full">
        <VStack spacing={6} align="center">
          <Text fontWeight={'bold'} fontSize={'2xl'} >
            Clock Out Successfully
          </Text>
          <Image
            src="/img/Group 148.png"
            alt="Clock Out Status"
            boxSize="200px"
          />

          <Text fontWeight={'bold'} fontSize={'2xl'} >
            RELAX MODE: ON
          </Text>

          <Button
            bg={'black'}
            color={'white'}
            size="lg"
            w="full"
            borderRadius={'24px'}
            onClick={() => navigate('/timeclock')}
          >
            กลับหน้าหลัก
          </Button>
        </VStack>
      </Box>
    </Center>
  );
};

export default ClockOutSuccessfully;
