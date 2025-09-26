/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Box,
  Button,
  Flex,
  FormControl,
  Heading,
  Input,
  InputGroup,
  Select,
  Text,
  Textarea,
  useMediaQuery,
  useToast,
} from '@chakra-ui/react';
import { addDoc, collection, doc, getDoc } from 'firebase/firestore';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { db } from '../../Config/config-db';
import { Employee, Leave } from '../../Types/Type';
import MenuNotify from '../../Layout/MenuNotify';
import { getAuth } from 'firebase/auth';
interface FormProps {
  user: Employee;
}

const FormAddLeave: React.FC<FormProps> = ({ user }) => {
  const {
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm<Leave>();

  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const leaves = watch('leaveType');

  const [startDate, setStartDate] = useState(
    moment().format('YYYY-MM-DDT09:00'),
  );
  const [endDate, setEndDate] = useState(moment().format('YYYY-MM-DDT18:00'));

  const [leaveDays, setLeaveDays] = useState(0);
  const [leaveTime, setLeaveTime] = useState<{
    hours: number;
    minutes: number;
    formattedTime: string;
  }>({
    hours: 0,
    minutes: 0,
    formattedTime: '',
  });
  const [formattedHoursMinutes, setFormattedHoursMinutes] = useState('');

  useEffect(() => {
    if (startDate && endDate) {
      const start = moment(startDate);
      const end = moment(endDate);

      const workingMinutesStart = moment(start)
        .hours(9)
        .minutes(0)
        .seconds(0)
        .milliseconds(0);
      const workingMinutesEnd = moment(start)
        .hours(18)
        .minutes(0)
        .seconds(0)
        .milliseconds(0);
      const breakStart = moment(start)
        .hours(12)
        .minutes(0)
        .seconds(0)
        .milliseconds(0);
      const breakEnd = moment(start)
        .hours(13)
        .minutes(0)
        .seconds(0)
        .milliseconds(0);

      let totalMinutes = 0;

      if (start.isSame(end, 'day')) {
        if (start.isBefore(workingMinutesStart)) {
          start.set({ hour: 9, minute: 0, second: 0, millisecond: 0 });
        }
        if (end.isAfter(workingMinutesEnd)) {
          end.set({ hour: 18, minute: 0, second: 0, millisecond: 0 });
        }

        if (
          start.isSameOrAfter(workingMinutesStart) &&
          end.isSameOrBefore(workingMinutesEnd)
        ) {
          totalMinutes = end.diff(start, 'minutes', true);

          if (start.isBefore(breakEnd) && end.isAfter(breakStart)) {
            const breakOverlapStart = moment.max(start, breakStart);
            const breakOverlapEnd = moment.min(end, breakEnd);
            totalMinutes -= breakOverlapEnd.diff(
              breakOverlapStart,
              'minutes',
              true,
            );
          }
        }
      } else {
        const current = moment(start);
        while (current.isBefore(end)) {
          const dayStart = moment(current).set({
            hour: 9,
            minute: 0,
            second: 0,
            millisecond: 0,
          });
          const dayEnd = moment(current).set({
            hour: 18,
            minute: 0,
            second: 0,
            millisecond: 0,
          });
          const breakStart = moment(current).set({
            hour: 12,
            minute: 0,
            second: 0,
            millisecond: 0,
          });
          const breakEnd = moment(current).set({
            hour: 13,
            minute: 0,
            second: 0,
            millisecond: 0,
          });

          if (current.isSame(start, 'day')) {
            if (start.isBefore(dayStart)) {
              start.set({ hour: 9, minute: 0, second: 0, millisecond: 0 });
            }
            totalMinutes += dayEnd.diff(start, 'minutes', true);

            if (start.isBefore(breakEnd)) {
              totalMinutes -= breakEnd.diff(breakStart, 'minutes', true);
            }
          } else if (current.isSame(end, 'day')) {
            if (end.isAfter(dayEnd)) {
              end.set({ hour: 18, minute: 0, second: 0, millisecond: 0 });
            }
            totalMinutes += end.diff(dayStart, 'minutes', true);

            if (end.isAfter(breakStart)) {
              totalMinutes -= breakEnd.diff(breakStart, 'minutes', true);
            }
          } else {
            totalMinutes += dayEnd.diff(dayStart, 'minutes', true);
            totalMinutes -= breakEnd.diff(breakStart, 'minutes', true);
          }

          current.add(1, 'day');
        }
      }

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      setLeaveTime({
        minutes: totalMinutes,
        hours: hours,
        formattedTime: `${hours} ชั่วโมง ${minutes} นาที`,
      });

      setFormattedHoursMinutes(`${hours} ชั่วโมง ${minutes} นาที`);

      const thresholdMinutes = 7 * 60 + 30;

      if (totalMinutes < thresholdMinutes) {
        setLeaveDays(0);
      } else {
        const diffDays = Math.ceil(totalMinutes / (8 * 60));
        setLeaveDays(diffDays);
      }
    }
  }, [startDate, endDate]);

  const validateTimeRange = (date: string, isStart: boolean) => {
    const time = moment(date).format('HH:mm');
    const minTime = '09:00';
    const maxTime = '18:00';

    if (isStart) {
      return time >= minTime && time <= maxTime;
    } else {
      return time >= minTime && time <= maxTime;
    }
  };

  const onSubmit = async (data: Leave) => {
    setIsLoading(true);
  
    try {
      // ดึงข้อมูลผู้ใช้งานล่าสุด
      const auth = getAuth();
      const currentUser = auth.currentUser;
  
      if (!currentUser) {
        toast({
          title: 'ไม่พบผู้ใช้งาน',
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
        setIsLoading(false);
        return;
      }
  
      // ดึงข้อมูลโปรไฟล์จาก Firestore
      const profileRef = doc(db, 'Profile', currentUser.uid);
      const profileSnap = await getDoc(profileRef);
  
      if (!profileSnap.exists()) {
        toast({
          title: 'ไม่พบข้อมูลผู้ใช้งานในระบบ',
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
        setIsLoading(false);
        return;
      }
  
      const user = profileSnap.data();
  
      // ตรวจสอบสิทธิ์ผู้ใช้งาน
      if (user.status === true) {
        toast({
          title: 'คุณไม่มีสิทธิ์ในการส่งฟอร์มนี้',
          status: 'warning',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
        setIsLoading(false);
        return;
      }
  
      const latestName = `${user.fname?.trim() || ''} ${user.lname?.trim() || ''}`.trim();
      const submissionTime = new Date();
      const dataToAdd: Leave = {
        leaveSendDate: submissionTime,
        name: latestName || 'ไม่ระบุชื่อ',
        leaveTimeInMinutes: `${leaveTime.minutes}`,
        leaveDateStart: new Date(startDate),
        leaveDateEnd: new Date(endDate),
        leaveType: data.leaveType,
        leaveTypeOther: data.leaveTypeOther || '',
        reason: data.reason,
        department: user.department,
        leaveCount: leaveDays,
        status: 'wait',
        eid: user.eid,
        nickname: user.nickname,
        archive: false,
        createdAt: submissionTime,
      };
  
      await addDoc(collection(db, 'Document'), dataToAdd);
  
      toast({
        title: 'บันทึกสำเร็จ',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
  
      reset();
      navigate('/personalReport');
    } catch (e) {
      console.error(e);
      toast({
        title: 'บันทึกไม่สำเร็จ',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
    }
  
    setIsLoading(false);
  };

  return (
    <Box>
      {isSmallScreen && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          top="0"
          w="100%"
          h="6rem"
          border={'1px solid #E6F5FF'}
        >
          <Flex justify="center">
            <Text
              color="#484848"
              fontWeight={'bold'}
              fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}
            >
              สร้างรายการลา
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
              <Text>สร้างรายการลา</Text>
            </Flex>
          </Box>

          <Box right="1rem">
            <MenuNotify />
          </Box>
        </Heading>
      )}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box
          pb={['5rem', '5rem', '5rem', '5rem', '5rem', '5rem']}
          pt={['2rem', '2rem', '2rem', '2rem', '2rem', '2rem']}
          px="1rem"
          justifyContent="center"
          display="flex"
          borderRadius="8px"
          ml={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem  ']}
          mr={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem  ']}
        >
          <Box
            w={['100%', '100%', '80%', '60%', '50%', '50%']}
            justifyContent="center"
          >
            <Controller
              name="leaveType"
              control={control}
              defaultValue="sickLeave"
              rules={{ required: true }}
              render={({ field: { name, value, onChange, onBlur } }) => (
                <FormControl isInvalid={Boolean(errors[name])}>
                  <Flex p="1">
                    <Text>เลือกรูปแบบการลา</Text>
                  </Flex>
                  <Select
                    className="selectformleave"
                    borderRadius="15px"
                    h="3rem"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  >
                    <option value="sickLeave">ลาป่วย</option>
                    <option value="personalLeave">ลากิจ</option>
                    <option value="vacationLeave">ลาพักร้อน</option>
                    <option value="other">ลาอื่นๆ</option>
                  </Select>
                  {leaves === 'other' && (
                    <Controller
                      name="leaveTypeOther"
                      control={control}
                      defaultValue=""
                      rules={{ required: true }}
                      render={({
                        field: { name, value, onChange, onBlur },
                      }) => (
                        <FormControl
                          isInvalid={Boolean(errors[name])}
                          mb="0.5rem"
                        >
                          <Flex p="1">
                            <Text>โปรดระบุ</Text>
                          </Flex>
                          <Input
                            className="leaveTypeOther"
                            borderRadius="15px"
                            h="3rem"
                            value={value}
                            onChange={onChange}
                            onBlur={onBlur}
                          />
                        </FormControl>
                      )}
                    />
                  )}
                </FormControl>
              )}
            />
            <Flex flexDir={['column', 'column', 'row', 'row', 'row', 'row']}>
              <Controller
                name="leaveDateStart"
                control={control}
                defaultValue={startDate}
                rules={{ required: true }}
                render={({ field: { name, value, onChange, onBlur } }) => (
                  <FormControl
                    isInvalid={Boolean(errors[name])}
                    w="100%"
                    mr="4"
                    pt="0.5rem"
                  >
                    <Flex p="1" alignItems="center">
                      <Text>จากวันที่</Text>
                    </Flex>
                    <Input
                      className="leaveDateStart"
                      h="3rem"
                      type="datetime-local"
                      min={new Date().toISOString().slice(0, 16)}
                      value={startDate}
                      onChange={(e) => {
                        if (validateTimeRange(e.target.value, true)) {
                          setStartDate(e.target.value);
                          onChange(e);
                        } else {
                          toast({
                            title: 'กรุณาเลือกเวลาระหว่าง 9:00 ถึง 18:00',
                            status: 'warning',
                            duration: 3000,
                            isClosable: true,
                            position: 'top',
                          });
                        }
                      }}
                      onBlur={onBlur}
                      borderRadius="15px"
                    />
                  </FormControl>
                )}
              />

              <Controller
                name="leaveDateEnd"
                control={control}
                defaultValue={endDate}
                rules={{ required: true }}
                render={({ field: { name, value, onChange, onBlur } }) => (
                  <FormControl
                    isInvalid={Boolean(errors[name])}
                    w="100%"
                    pt="0.5rem"
                  >
                    <Flex p="1" alignItems="center">
                      <Text>ถึงวันที่</Text>
                    </Flex>
                    <Input
                      className="leaveDateEnd"
                      h="3rem"
                      type="datetime-local"
                      value={endDate}
                      min={new Date().toISOString().slice(0, 16)}
                      onChange={(e) => {
                        if (validateTimeRange(e.target.value, false)) {
                          onChange(e);
                          setEndDate(e.target.value);
                        } else {
                          toast({
                            title: 'กรุณาเลือกเวลาระหว่าง 9:00 ถึง 18:00',
                            status: 'warning',
                            duration: 3000,
                            isClosable: true,
                            position: 'top',
                          });
                        }
                      }}
                      onBlur={onBlur}
                      borderRadius="15px"
                    />
                  </FormControl>
                )}
              />
            </Flex>
            <Flex flexDir={['column', 'column', 'row', 'row', 'row', 'row']}>
              <Controller
                name="leaveCount"
                control={control}
                defaultValue={leaveDays.toString()}
                rules={{ required: true }}
                render={({ field: { name, value, onChange, onBlur } }) => (
                  <FormControl
                    isInvalid={Boolean(errors[name])}
                    w="100%"
                    mr="4"
                    pt="0.5rem"
                  >
                    <Flex p="1" alignItems="center">
                      <Text>จำนวนวันที่ลา</Text>
                    </Flex>
                    <Input
                      readOnly
                      cursor={'not-allowed'}
                      h="3rem"
                      value={leaveDays.toString()}
                      onChange={(e) => {
                        const updatedLeaveDays = e.target.value;
                        setLeaveDays(Number(updatedLeaveDays));
                        onChange(e);
                      }}
                      onBlur={onBlur}
                      borderRadius="15px"
                    />
                  </FormControl>
                )}
              />

              <Flex flexDir="column" w="100%" pt="0.5rem">
                <Flex p="1" alignItems="center">
                  <Text>จำนวนชั่วโมงที่ลา</Text>
                </Flex>
                <InputGroup>
                  <Input
                    value={formattedHoursMinutes}
                    borderRadius="15px"
                    h="3rem"
                    bg="white"
                    readOnly
                    cursor={'not-allowed'}
                  />
                </InputGroup>
              </Flex>
            </Flex>
            <Controller
              name="reason"
              control={control}
              defaultValue=""
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControl mb="0.5rem" pt="0.5rem">
                  <Flex p="1">
                    <Text>เหตุผลการลา</Text>
                  </Flex>
                  <Textarea
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    borderRadius="15px"
                    maxH="20rem"
                    whiteSpace="pre-line"
                  />
                </FormControl>
              )}
            />

            <Flex justify="center" mt="5" w="100%">
              <Button
                className="btn-submit"
                _active={{ opacity: 0.8 }}
                h="3.5rem"
                type="submit"
                w="100%"
                bg="#1A1D1F"
                color="#fff"
                _hover={{ opacity: 0.8 }}
                borderRadius="15px"
                isLoading={isLoading}
              >
                บันทึกข้อมูล
              </Button>
            </Flex>
          </Box>
        </Box>
      </form>
    </Box>
  );
};

export default FormAddLeave;
