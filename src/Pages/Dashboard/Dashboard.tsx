/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable prefer-const */
import {
  Box,
  Card,
  Center,
  Flex,
  Grid,
  HStack,
  Heading,
  Image,
  Stack,
  Text,
  useMediaQuery,
} from '@chakra-ui/react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { db } from '../../Config/config-db';
import { VscGraph } from 'react-icons/vsc';
import { FaCalendarAlt } from 'react-icons/fa';

interface LeaveData {
  allDay: number;
  allMinutes: number;
  dayB: number;
  minuteB: number;
  dayO: number;
  minuteO: number;
  dayS: number;
  minuteS: number;
  dayV: number;
  minuteV: number;
}

interface UserDetail {
  eid: string;
}

const Dashboard = ({
  userDetail,
}: {
  checkLogin: () => void;
  userDetail: UserDetail | null;
}) => {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const [currentTime, setCurrentTime] = useState(moment().format('YYYY'));

//ยังไม่ได้ filter ปีที่ตรงกับปัจจุบัน
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format('YYYY'));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const [allLeave, setAllLeave] = useState<LeaveData>({
    allDay: 0,
    allMinutes: 0,
    dayB: 0,
    minuteB: 0,
    dayO: 0,
    minuteO: 0,
    dayS: 0,
    minuteS: 0,
    dayV: 0,
    minuteV: 0,
  });

  const convertToHoursAndMinutes = (totalMinutes: number) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return { hours, minutes };
  };

  //แก้ read หลายครั้ง
  const getAllDocs = () => {
    if (userDetail) {
      const { eid } = userDetail;
      const start = moment().startOf('year').toDate();
      const end = moment().endOf('year').toDate();

      const q = query(
        collection(db, 'Document'),
        where('eid', '==', eid),
        where('status', '==', 'approve'),
        where('leaveDateStart', '>=', start),
        where('leaveDateStart', '<=', end),
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        let allDay = 0;
        let allMinutes = 0;
        let days = {
          personalLeave: 0,
          other: 0,
          sickLeave: 0,
          vacationLeave: 0,
        };
        let minutes = {
          personalLeave: 0,
          other: 0,
          sickLeave: 0,
          vacationLeave: 0,
        };

        snapshot.forEach((doc) => {
          const data = doc.data();
          const type = data.leaveType as keyof typeof minutes;
          const day = data.leaveCount || 0;
          const time = data.leaveTimeInMinutes || 0;

          if (day > 0) allDay += Number(day);
          if (type in days) {
            days[type] += Number(day);
            minutes[type] += Number(time);
          }

          allMinutes += Number(time);
        });

        setAllLeave({
          allDay,
          allMinutes,
          dayB: days.personalLeave,
          minuteB: minutes.personalLeave,
          dayO: days.other,
          minuteO: minutes.other,
          dayS: days.sickLeave,
          minuteS: minutes.sickLeave,
          dayV: days.vacationLeave,
          minuteV: minutes.vacationLeave,
        });
      });

      return unsubscribe; // Return เพื่อหยุดฟังเมื่อคอมโพเนนต์ unmount
    }
  };
  useEffect(() => {
    const unsubscribe = getAllDocs();
    return () => {
      unsubscribe && unsubscribe();
    };
  }, [userDetail]);

  const leaveTypes = [
    {
      title: 'ลาพักร้อน',
      image: '/img/icon/document.png',
      days: allLeave.dayV,
      minutes: allLeave.minuteV,
    },
    {
      title: 'ลากิจ',
      image: '/img/icon/document.png',
      days: allLeave.dayB,
      minutes: allLeave.minuteB,
    },
    {
      title: 'ลาป่วย',
      image: '/img/icon/document.png',
      days: allLeave.dayS,
      minutes: allLeave.minuteS,
    },
    {
      title: 'ลาอื่นๆ',
      image: '/img/icon/document.png',
      days: allLeave.dayO,
      minutes: allLeave.minuteO,
    },
  ]

  return (
    <Box>
      {isSmallScreen && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          w="100%"
          h="6rem"
        >
          <Flex justify="center">
            <Image src="\img\logoLSFullText.png" alt="logo" />
          </Flex>
        </Box>
      )}
      <Box pb={['7rem', '6.5rem', '0rem', '0rem', '0rem', '0rem']}>
        {isLargeScreen && (
          <Heading
            p="1rem"
            w="100%"
            h="6rem"
            bg="#ffffff"
            color="#fff"
            fontFamily={'inherit'}
            fontSize={{ base: '20px', md: '26px', lg: '32px' }}
            display="flex"
            alignItems="center"
            position="relative"
          >
            <Box flex="1" display="flex" justifyContent="center">
              <Flex justify="center">
                <Text>ภาพรวม</Text>
              </Flex>
            </Box>
          </Heading>
        )}
        <Box p={4}>
          <Box display="flex" justifyContent="center">
            <Grid
              h="4rem"
              w={['100%', '100%', '85%', '70%', '60%', '50%']}
              mt={['1rem', '1rem', '2rem', '2rem', '2rem', '3rem']}
            >
              <Card
                w="100%"
                h="full"
                p="1rem"
                borderRadius="15px"
                boxShadow="lg"
              >
                <HStack
                  w="100%"
                  justifyContent="space-between"
                  spacing="0.5rem"
                  gap={'0.5rem'}
                  align="center"
                >
                  <Flex flex="1" align="center" gap="1rem">
                    <Box
                      color="#e97508"
                      w="2.5rem"
                      h="2.5rem"
                      fontSize={'2.5rem'}
                    >
                      <VscGraph />
                    </Box>
                    <Stack>
                      <Text
                        color="#A3AED0"
                        fontSize={['12px', '13px', '15px', '16px', '18px']}
                      >
                        สรุปข้อมูลการลา
                      </Text>
                      <Flex flexDir="column" mt="-0.5rem" color="black">
                        <Text
                          fontSize={['12px', '13px', '14px', '15px', '16px']}
                        >
                          {allLeave.allDay} วัน
                        </Text>
                        {/* <Text
                          fontSize={['12px', '13px', '14px', '15px', '16px']}
                        >
                          {convertToHoursAndMinutes(allLeave.allMinutes).hours}{' '}
                          ชั่วโมง{' '}
                          {
                            convertToHoursAndMinutes(allLeave.allMinutes)
                              .minutes
                          }{' '}
                          นาที
                        </Text> */}
                      </Flex>
                    </Stack>
                  </Flex>
                  <Flex flex="1" align="center" gap="1rem">
                    <Box
                      color="#65d0cc"
                      boxSize={['2.5rem', '2.5rem']}
                      fontSize={'2.5rem'}
                    >
                      <FaCalendarAlt />
                    </Box>
                    <Stack>
                      <Text
                        color="#A3AED0"
                        fontSize={['12px', '13px', '14px', '16px', '18px']}
                      >
                        ประจำปี
                      </Text>
                      <Text
                        color="black"
                        mt="-0.5rem"
                        fontSize={['12px', '13px', '14px', '15px', '16px']}
                      >
                        {currentTime}
                      </Text>
                    </Stack>
                  </Flex>
                </HStack>
              </Card>
            </Grid>
          </Box>
          <Box
            mt={['1rem', '1rem', '2rem', '2rem', '2rem', '5rem']}
            pt={['1rem', '1.5rem', '1rem', '1.5rem', '1.5rem', '1.5rem']}
            pb={['0', '0', '5rem', '5rem', '5rem', '5rem']}
            display="flex"
            justifyContent="center"
          >
            <Grid
              w={['100%', '100%', '85%', '45rem', '70%', '70%']}
              gap={['1rem', '1.5rem', '1rem', '1.5rem', '1.5rem', '1.5rem']}
              templateColumns={[
                'repeat(1,1fr)',
                'repeat(1,1fr)',
                'repeat(1,1fr)',
                'repeat(1,1fr)',
                'repeat(1,1fr)',
                'repeat(2,1fr)',
              ]}
            >
              {leaveTypes.map((leave, index) => (
                <Card
                  key={index}
                  w="100%"
                  borderRadius="15px"
                  p="1rem"
                  boxShadow="lg"
                >
                  <HStack align="center" spacing="1.4rem">
                    <Center>
                      <Image
                        alt={leave.title}
                        src={leave.image}
                        w={['6rem', '7rem', '6.5rem', '7rem', '8rem', '8rem']}
                        h={['5.5rem', '7rem', '5.5rem', '6rem', '7rem', '6rem']}
                      />
                    </Center>
                    <Flex
                      fontSize={[
                        '16px',
                        '16px',
                        '16px',
                        '16px',
                        '18px',
                        '18px',
                      ]}
                      flexDir="column"
                      textAlign="start"
                      color="#6B6B6B"
                    >
                      <Box>
                        <Text color="black" fontWeight="bold">
                          {leave.title}
                        </Text>
                        <HStack
                          spacing={[
                            '1.9rem',
                            '1.9rem',
                            '1.9rem',
                            '1.9rem',
                            '2.15rem',
                            '2.15rem',
                          ]}
                        >
                          <Text>จำนวนวัน</Text>
                          <Text>: {leave.days ? leave.days : 0} วัน</Text>
                        </HStack>
                        <Text>
                          จำนวนชั่วโมง :{' '}
                          {convertToHoursAndMinutes(leave.minutes).hours}{' '}
                          :{' '}
                          {convertToHoursAndMinutes(leave.minutes).minutes} ชั่วโมง
                        </Text>
                      </Box>
                    </Flex>
                  </HStack>
                </Card>
              ))}
            </Grid>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
