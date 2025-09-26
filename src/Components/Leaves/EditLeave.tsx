/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { QuestionIcon } from '@chakra-ui/icons';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Select,
  Text,
  Textarea,
  Tooltip,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { doc, updateDoc } from 'firebase/firestore';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AiFillEdit } from 'react-icons/ai';
import { db } from '../../Config/config-db';
import { Leave } from '../../Types/Type';

interface EditProps {
  leave: Leave;
  id: string;
  reload: () => void;
}

const EditLeave: React.FC<EditProps> = (props) => {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <Text
        display="flex"
        w="100%"
        alignItems={'center'}
        onClick={onOpen}
        color="#1E90FF"
      >
        <Text as="span" mr="0.25rem">
          <AiFillEdit />
        </Text>
        <Text as="span">แก้ไข</Text>
      </Text>

      <Modal isOpen={isOpen} onClose={onClose} size={'3xl'}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody>
            <ModalCloseButton />
            <LeaveEdit
              leave={props.leave}
              id={props.id}
              onClose={onClose}
              reload={props.reload}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default EditLeave;

const LeaveEdit: React.FC<EditProps & { onClose: () => void }> = (props) => {
  const { handleSubmit, control, watch } = useForm({
    defaultValues: {
      name: props.leave.name,
      leaveType: props.leave.leaveType,
      leaveTypeOther: props.leave.leaveTypeOther || '',
      leaveDateStart: moment()
        .set({ hour: 10, minute: 30 })
        .format('YYYY-MM-DDTHH:mm'),
      leaveDateEnd: moment()
        .set({ hour: 18, minute: 0 })
        .format('YYYY-MM-DDTHH:mm'),
      reason: props.leave.reason,
    },
  });

  const [isLoading, setIsLoading] = useState(false);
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

  const toast = useToast();

  const validateTimeRange = (date: string, isStart: boolean) => {
    const time = moment(date).format('HH:mm');
    const minTime = '10:30';
    const maxTime = '18:00';
    return isStart ? time >= minTime : time <= maxTime;
  };

  const onSubmit = async (d: any) => {
    setIsLoading(true);

    const updatedLeave: Leave = {
      ...props.leave,
      ...d,
      leaveDateStart: new Date(d.leaveDateStart),
      leaveDateEnd: new Date(d.leaveDateEnd),
      leaveTimeInMinutes: leaveTime.minutes.toString(),
      leaveCount: leaveDays,
      updatedAt: new Date(),
    };

    if (updatedLeave.leaveType !== 'o') {
      delete updatedLeave.leaveTypeOther;
    }

    try {
      const leaveDoc = doc(db, 'Document', props.id);
      await updateDoc(leaveDoc, updatedLeave);
      toast({
        title: 'อัพเดทการลาสำเร็จ',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
      props.onClose();
      props.reload();
    } catch (error) {
      toast({
        title: 'อัพเดทการลาผิดพลาด',
        description: 'ลองอัพเดทใหม่อีกครั้ง',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
    }

    setIsLoading(false);
  };

  const startLeave =
    watch('leaveDateStart') ||
    moment().set({ hour: 10, minute: 30 }).format('YYYY-MM-DDTHH:mm');
  const endLeave =
    watch('leaveDateEnd') ||
    moment().set({ hour: 18, minute: 0 }).format('YYYY-MM-DDTHH:mm');

  useEffect(() => {
    calculateLeaveTime(startLeave, endLeave);
  }, [startLeave, endLeave]);

  const calculateLeaveTime = (startDate: string, endDate: string) => {
    const start = moment(startDate);
    const end = moment(endDate);

    let totalMinutes = 0;
    while (start.isBefore(end)) {
      const dayEnd = moment(start).set({
        hour: 18,
        minute: 0,
        second: 0,
        millisecond: 0,
      });
      const dayStart = moment(start).set({
        hour: 10,
        minute: 30,
        second: 0,
        millisecond: 0,
      });

      if (start.isBefore(dayStart)) {
        start
          .add(1, 'days')
          .set({ hour: 10, minute: 30, second: 0, millisecond: 0 });
        continue;
      }

      if (start.isSameOrAfter(dayEnd)) {
        start
          .add(1, 'days')
          .set({ hour: 10, minute: 30, second: 0, millisecond: 0 });
        continue;
      }

      if (end.isBefore(dayEnd)) {
        totalMinutes += end.diff(start, 'minutes', true);
        break;
      } else {
        totalMinutes += dayEnd.diff(start, 'minutes', true);
        start
          .add(1, 'days')
          .set({ hour: 10, minute: 30, second: 0, millisecond: 0 });
      }
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    setLeaveTime({
      minutes: totalMinutes,
      hours,
      formattedTime: `${hours} ชั่วโมง ${minutes} นาที`,
    });

    const thresholdMinutes = 7 * 60 + 30;
    if (totalMinutes < thresholdMinutes) {
      setLeaveDays(0);
    } else {
      const diffDays = Math.ceil(totalMinutes / (8 * 60));
      setLeaveDays(diffDays);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Box w="100%" mt="4" p="5">
        <Text fontSize="2xl" textAlign="center" fontWeight="bold" pb="3">
          แบบฟอร์มลา (แก้ไข)
        </Text>

        <Flex flexDir={['column', 'row']}>
          <Controller
            name="name"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <FormControl mr="4" isRequired>
                <FormLabel fontWeight={'bold'}>ชื่อ - นามสกุล</FormLabel>
                <Input {...field} borderRadius="10px" isReadOnly />
              </FormControl>
            )}
          />
        </Flex>

        <Flex
          flexDir={['column', 'row']}
          alignItems={['flex-start', 'flex-end']}
        >
          <Controller
            name="leaveDateStart"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <FormControl mr="4" w="fit-content" isRequired>
                <FormLabel fontWeight={'bold'}>วันที่ลา</FormLabel>
                <Input
                  type="datetime-local"
                  {...field}
                  borderRadius="10px"
                  onChange={(e) => {
                    if (validateTimeRange(e.target.value, true)) {
                      field.onChange(e);
                    } else {
                      toast({
                        title: 'กรุณาเลือกเวลาระหว่าง 10:30 ถึง 18:00',
                        status: 'warning',
                        duration: 3000,
                        isClosable: true,
                        position: 'top',
                      });
                    }
                  }}
                />
              </FormControl>
            )}
          />

          <Controller
            name="leaveDateEnd"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <FormControl w="fit-content" isRequired>
                <FormLabel fontWeight={'bold'}>
                  ถึงวันที่
                  <Tooltip
                    label="หากลาวันเดียวให้ใส่วันเดียวกันกับวันที่ลา"
                    placement="top"
                  >
                    <QuestionIcon />
                  </Tooltip>
                </FormLabel>
                <Input
                  type="datetime-local"
                  {...field}
                  borderRadius="10px"
                  onChange={(e) => {
                    if (validateTimeRange(e.target.value, false)) {
                      field.onChange(e);
                    } else {
                      toast({
                        title: 'กรุณาเลือกเวลาระหว่าง 10:30 ถึง 18:00',
                        status: 'warning',
                        duration: 3000,
                        isClosable: true,
                        position: 'top',
                      });
                    }
                  }}
                />
              </FormControl>
            )}
          />
        </Flex>
        <Flex mt="4" color={leaveDays > 0 ? 'black' : 'black'}>
          <Text>วันที่ลา :</Text>
          <Text> {leaveDays} วัน</Text>
        </Flex>

        <Text color="black">ชั่วโมงที่ลา : {leaveTime.formattedTime}</Text>

        <Controller
          name="leaveType"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <FormControl isRequired>
              <FormLabel fontWeight={'bold'}>การลา</FormLabel>
              <Select {...field}>
                <option value="sickLeave">ลาป่วย</option>
                <option value="personalLeave">ลากิจ</option>
                <option value="vacationLeave">ลาพักร้อน</option>
                <option value="other">ลาอื่นๆ</option>
              </Select>
              {field.value === 'other' && (
                <Controller
                  name="leaveTypeOther"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="โปรดระบุลาอื่น ๆ"
                        mt="1rem"
                      />
                    </FormControl>
                  )}
                />
              )}
            </FormControl>
          )}
        />

        <Controller
          name="reason"
          control={control}
          render={({ field }) => (
            <FormControl>
              <FormLabel fontWeight={'bold'}>เหตุผลการลา</FormLabel>
              <Textarea
                {...field}
                placeholder="ระบุเหตุผลการลา"
                borderRadius="10px"
              />
            </FormControl>
          )}
        />

        <Flex justify="center" mt="5" pb="5">
          <Button
            _active={{ opacity: 0.8 }}
            type="submit"
            w="13rem"
            bg="#1A1D1F"
            color="#fff"
            _hover={{ opacity: 0.8 }}
            borderRadius="10px"
            isLoading={isLoading}
            isDisabled={leaveDays < 1}
          >
            บันทึก
          </Button>
        </Flex>
      </Box>
    </form>
  );
};
