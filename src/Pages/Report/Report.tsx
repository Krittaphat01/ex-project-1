/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { SearchIcon } from '@chakra-ui/icons';
import {
  Badge,
  Box,
  Button,
  Card,
  Center,
  Divider,
  Flex,
  FormControl,
  Grid,
  HStack,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Select,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useMediaQuery,
  useToast,
} from '@chakra-ui/react';
import {
  collection,
  doc,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import moment from 'moment';
import { useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AiOutlineReload } from 'react-icons/ai';
import { BsThreeDots } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { search } from 'ss-search';
import EmployeeDetail from '../../Components/Employee/EmployeeDetail';
import EditLeave from '../../Components/Leaves/EditLeave';
import { db } from '../../Config/config-db';
import { UserContext } from '../../Context/UserContext';
import { Leave, UserContextType } from '../../Types/Type';

import { onSnapshot } from 'firebase/firestore';
import { BiArrowFromBottom, BiArrowToBottom } from 'react-icons/bi';
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';
import { utils, writeFile } from 'xlsx';
import DeleteLeave from '../../Components/Leaves/DeleteLeave';
import MenuNotify from '../../Layout/MenuNotify';
import classes from './Report.module.css';

type LeaveWithID = {
  id: string;
  data: Leave;
};

interface ReportProps {
  callType: 'all' | 'personal';
  userDetail: any;
  reload: () => void;
}

const Report: React.FC<ReportProps> = (props) => {
  const { watch, control } = useForm();
  const User = useContext(UserContext);
  const navigate = useNavigate();
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');

  const [isFetching, setIsFetching] = useState(true);
  const [filterLeave, setFilterLeave] = useState<LeaveWithID[]>([]);
  const [archiveLeave, setArchiveLeave] = useState<LeaveWithID[]>([]);
  const [normalLeave, setNormalLeave] = useState<LeaveWithID[]>([]);
  const [leaveByTimeline, setLeaveByTimeline] = useState<LeaveWithID[]>([]);
  const [allDepartment, setAllDepartment] = useState<string[]>([]);
  const [seeArchive] = useState<boolean>(false);

  const [allLeave, setAllLeave] = useState({ allDay: 0, allMinutes: 0 });
  const [allNeed, setAllNeed] = useState({ dayNeed: 0, minutes: 0 });

  // const [allNeed, setAllNeed] = useState({ dayNeed: 0, hours: 0, minutes: 0 });

  const getAllLeave = () => {
    setIsFetching(true);
    const leaveCol = collection(db, 'Document');

    // Adjust query based on role and department
    let q;
    const { role, department } = props?.userDetail || {};

    if (role === 'Manager') {
      if (department === 'Administration') {
        // Admins see all documents across all departments
        q = query(leaveCol, orderBy('leaveSendDate', 'desc'));
      } else if (department === 'Marketing') {
        // Manager in Marketing sees documents only from the Marketing department
        q = query(leaveCol, where('department', '==', 'Marketing'));
      } else if (department === 'Develop') {
        // Manager in Develop sees documents only from the Develop department
        q = query(leaveCol, where('department', '==', 'Develop'));
      } else {
        // Manager in other departments sees documents only from their own department
        q = query(
          leaveCol,
          where('department', '==', department),
          orderBy('leaveSendDate', 'desc'),
        );
      }
    } else {
      // Non-managers see all documents
      q = query(leaveCol, orderBy('leaveSendDate', 'desc'));
    }

    onSnapshot(q, (snapshot) => {
      const leaveData = snapshot.docs.map((i) => {
        const data = i.data();
        if (data.leaveTime) {
          const [h, m] = data.leaveTime.split(' ').map(Number);
          data.leaveTime = h * 60 + m;
        } else {
          data.leaveTime = 0;
        }
        return {
          id: i.id,
          data: { ...data, createdAt: data?.createdAt?.toDate() },
        };
      }) as unknown as LeaveWithID[];

      if (leaveData) {
        const normal: LeaveWithID[] = [];
        const archive: LeaveWithID[] = [];
        const allDep: string[] = [];

        leaveData.forEach((l) => {
          if (l.data.archive === true) {
            archive.push(l);
          } else {
            normal.push(l);
          }
          const dep = l.data.department;
          if (!allDep.includes(dep) && dep) {
            allDep.push(dep);
          }
        });

        setAllDepartment(allDep);
        setArchiveLeave(archive);
        setNormalLeave(normal);

        if (seeArchive) {
          setFilterLeave(archive);
          setLeaveByTimeline(archive);
        } else {
          setLeaveByTimeline(normal);
          setFilterLeave(normal);
        }
      }
      setIsFetching(false);
    });
  };

  const getPersonLeave = () => {
    setIsFetching(true);
    const leaveCol = collection(db, 'Document');

    // Query condition for specific user
    const queryCondition = query(
      leaveCol,
      where('eid', '==', props?.userDetail?.eid),
      orderBy('leaveSendDate', 'desc'),
    );

    onSnapshot(queryCondition, (snapshot) => {
      let totalDays = 0;
      let totalMinutes = 0;

      const leaveData = snapshot.docs.map((i) => {
        const data = i.data();
        const leaveCountDays = Math.abs(Number(data.leaveCount));
        const leaveTimeDays = Math.abs(Number(data.leaveTime));
        totalDays += leaveCountDays;

        totalMinutes += leaveTimeDays;
        return { id: i.id, data };
      }) as LeaveWithID[];
      setAllLeave({ allDay: totalDays, allMinutes: totalMinutes });

      if (leaveData) {
        setFilterLeave(leaveData);
        setLeaveByTimeline(leaveData);
      }
      setIsFetching(false);
    });
  };

  useEffect(() => {
    let totalApprovedDays = 0;
    let totalApprovedMinutes = 0;
    let totalNeedDays = 0;
    let totalNeedMinutes = 0;

    // เรียงจากใหม่ไปเก่า โดยใช้ leaveSendDate
    const sortedLeaves = [...filterLeave].sort((a, b) => {
      const dateA = new Date(a?.data?.leaveSendDate || 0).getTime();
      const dateB = new Date(b?.data?.leaveSendDate || 0).getTime();
      return dateB - dateA; 
    });

    sortedLeaves.forEach((item) => {
      const status = item?.data?.status;
      const leaveCount = Math.abs(Number(item?.data?.leaveCount || 0));
      const leaveTimeInMinutes = Math.abs(Number(item?.data?.leaveTimeInMinutes || 0));

      if (status === 'approve') {
        totalApprovedDays += leaveCount;
        totalApprovedMinutes += leaveTimeInMinutes;
      } else if (status === 'notApprove' || status === 'cancel') {
        totalApprovedDays = 0;
        totalApprovedMinutes = 0;
        totalNeedDays = 0;
        totalNeedMinutes = 0;
      } else {
        totalNeedDays += leaveCount;
      }
    });

    setAllLeave({
      allDay: totalApprovedDays,
      allMinutes: totalApprovedMinutes,
    });
    setAllNeed({
      dayNeed: totalNeedDays,
      minutes: totalNeedMinutes,
    });
  }, [filterLeave]);

  const period = watch('timeline') || '';
  const dayDate = watch('day') || moment().format('YYYY-MM-DD');
  const fromDate =
    watch('from') || moment().startOf('month').format('YYYY-MM-DD');
  const toDate = watch('to') || moment().endOf('month').format('YYYY-MM-DD');

  const leaveType = watch('leaveType') || '';
  const searchVal = watch('search') || '';
  const status = watch('status') || '';
  const department = watch('department') || '';

  const onSearch = () => {
    const searchValue = [searchVal, department, leaveType].join(' ');

    // ฟิลเตอร์ข้อมูลจากสถานะ
    const filterFromStatus =
      status !== ''
        ? leaveByTimeline.filter((i) => i.data.status === status)
        : leaveByTimeline;

    // ค้นหาข้อมูลตามเงื่อนไขการค้นหา
    const searchField = [
      'data.eid',
      'data.leaveType',
      'data.name',
      'data.department',
      'data.nickname',
      'data.leaveTypeOther',
      'data.reason',
    ];

    const result = search(
      filterFromStatus,
      searchField,
      searchValue,
    ) as LeaveWithID[];

    // ตรวจสอบช่วงเวลาที่เลือก
    if (period === '') {
      setFilterLeave(result);
    } else if (period === 'today') {
      setFilterLeave(
        result.filter(
          (i) =>
            moment(i?.data?.leaveSendDate?.toDate()).format('YYYY-MM-DD') ===
            moment().format('YYYY-MM-DD'),
        ),
      );
    } else if (period === 'thisMonth') {
      setFilterLeave(
        result.filter((i) =>
          moment(i?.data?.leaveSendDate?.toDate()).isSame(moment(), 'month'),
        ),
      );
    } else if (period === 'lastMonth') {
      setFilterLeave(
        result.filter((i) =>
          moment(i?.data?.leaveSendDate?.toDate()).isSame(
            moment().subtract(1, 'month'),
            'month',
          ),
        ),
      );
    } else if (period === 'thisYear') {
      setFilterLeave(
        result.filter((i) =>
          moment(i?.data?.leaveSendDate?.toDate()).isSame(moment(), 'year'),
        ),
      );
    } else if (period === 'period') {
      setFilterLeave(
        result.filter((i) =>
          moment(i?.data?.leaveSendDate?.toDate()).isBetween(
            fromDate,
            toDate,
            undefined,
            '[]',
          ),
        ),
      );
    }
  };

  useEffect(() => {
    if (seeArchive) {
      setLeaveByTimeline(archiveLeave);
    } else {
      setLeaveByTimeline(normalLeave);
    }
  }, [seeArchive]);

  useEffect(() => {
    onSearch();
  }, [
    searchVal,
    period,
    leaveType,
    dayDate,
    fromDate,
    toDate,
    status,
    leaveByTimeline,
    department,
  ]);

  const Reload = () => {
    if (
      props?.callType === 'all' &&
      (props?.userDetail?.role === 'Manager' ||
        props?.userDetail?.role === 'Admin')
    ) {
      getAllLeave();
    } else {
      getPersonLeave();
    }
  };

  useEffect(() => {
    Reload();
  }, [props.callType]);

  const ItemsPerPageSelect = ({ itemsPerPage, onChange }: any) => {
    const handleSelectChange = (e: any) => {
      const selectedValue = parseInt(e.target.value);
      onChange(selectedValue);
    };

    return (
      <Select
        onChange={handleSelectChange}
        value={itemsPerPage}
        mt="0.5rem"
        size="sm"
        w="10rem"
        ml={{ base: '1rem', md: '1rem' }}
      >
        <option value={10}>แสดง 10 รายการ</option>
        <option value={20}>แสดง 20 รายการ</option>
        <option value={30}>แสดง 30 รายการ</option>
        <option value={40}>แสดง 40 รายการ</option>
        <option value={50}>แสดง 50 รายการ</option>
      </Select>
    );
  };

  // สร้าง State สำหรับ Pagination
  const [currentPage, setCurrentPage] = useState(1);
  // const itemsPerPage = 10; // จำนวนรายการต่อหน้า
  const [itemsPerPage, setItemPerPage] = useState(10);
  const totalPages = Math.ceil(filterLeave.length / itemsPerPage);

  const handleItemsPerPageChange = (newItemsPerPage: any) => {
    setItemPerPage(newItemsPerPage);
    setCurrentPage(1); // เมื่อเปลี่ยนจำนวนรายการต่อหน้าใหม่ ให้กลับไปที่หน้าที่ 1
  };

  // อัพเดตข้อมูลในหน้าปัจจุบัน
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filterLeave.slice(startIndex, endIndex);

  const startPage = Math.max(currentPage - 1, 1);
  const endPage = Math.min(currentPage + 1, totalPages);

  // สร้างปุ่ม Pagination
  const pages = [];
  if (startPage > 1) {
    pages.push(1);
    if (startPage > 2) {
      pages.push('...');
    }
  }
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push('...');
    }
    pages.push(totalPages);
  }

  const leaveTypeConvert = (t: string): string => {
    let converted = '';
    switch (t) {
      case 'sickLeave':
        converted = 'ลาป่วย';
        break;
      case 'personalLeave':
        converted = 'ลากิจ';
        break;
      case 'vacationLeave':
        converted = 'ลาพักร้อน';
        break;
      default:
        converted = t;
        break;
    }
    return converted;
  };

  const ConvertStatus = (st: string): string => {
    let convert = '';
    switch (st) {
      case 'wait':
        convert = 'รอดำเนินการ';
        break;
      case 'approve':
        convert = 'อนุมัติ';
        break;
      case 'notApprove':
        convert = 'ไม่อนุมัติ';
        break;
      case 'cancel':
        convert = 'ยกเลิก';
        break;
      default:
        convert = st;
        break;
    }
    return convert;
  };

  const exportXlsx = () => {
    const onlyData = filterLeave.map((i) => {
      const data = i.data;
      return {
        รหัสพนักงาน: data.eid,
        ชื่อสกุล: data.name,
        ชื่อเล่น: data.nickname,
        วันที่เริ่มลา: formatDate(data.leaveDateStart),
        วันที่สิ้นสุดการลา: formatDate(data.leaveDateEnd),
        วันที่แจ้งลา: formatDate(data.leaveSendDate),
        ประเภทการลา: leaveTypeConvert(
          data.leaveTypeOther ? data.leaveTypeOther : data.leaveType,
        ),
        เหตุผล: data.reason || '-',
        จำนวนวันที่ลา: data.leaveCount,
        จำนวนนาทีที่ลา: data.leaveTime || '-',
        สถานะ: ConvertStatus(data.status),
        ผู้อนุมัติ: data.approver || '-',
      };
    });

    const ws = utils.json_to_sheet(onlyData);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Data');
    writeFile(wb, `LeaveHistory.xlsx`);
  };

  // const formatDateOld = (date) => {
  //   const timedata = new Date(date?.toDate());
  //   return moment(new Date(timedata)).format('DD/MM/YYYY HH:mm');
  // };
  const formatDateSend = (date: any) => {
    if (typeof date === 'string') {
      return moment(date).format('DD/MM/YYYY HH:mm:ss');
    }
    const timesend = new Date(date?.toDate());
    return moment(new Date(timesend)).format('DD/MM/YYYY HH:mm:ss');
  };

  const convertToHoursAndMinutes = (totalMinutes: number) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return { hours, minutes };
  };

  const formatDate = (date: any) => {
    // Check if the date has a toDate method (Firestore Timestamp)
    if (date && typeof date?.toDate === 'function') {
      return moment(date?.toDate()).format('DD/MM/YYYY HH:mm');
    }
    // If it's already a Date object, format it directly
    if (date instanceof Date) {
      return moment(date).format('DD/MM/YYYY HH:mm');
    }
    // If it's a string (e.g., ISO format), parse it with moment
    if (typeof date === 'string') {
      return moment(date).format('DD/MM/YYYY HH:mm');
    }
    // If none of the above, return an empty string or a fallback value
    return '-';
  };

  const pendingLeaves = filterLeave.filter((l) => l.data.status === 'wait');

  const totalPendingMinutes = pendingLeaves.reduce((total, leave) => {
    return total + (Number(leave.data.leaveTimeInMinutes) || 0);
  }, 0);

  const { hours, minutes } = convertToHoursAndMinutes(totalPendingMinutes);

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
          h="6rem"
        >
          <Flex justify="center">
            <Text fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}>
              รายงานการลา
              {(props?.callType === 'all' &&
                props?.userDetail?.role === 'Manager') ||
                props?.userDetail?.role === 'Admin'
                ? 'ทั้งหมด'
                : 'ของฉัน'}
            </Text>{' '}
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
          {/* Centered Box for Text */}
          <Box flex="1" display="flex" justifyContent="center">
            <Flex
              justify="center"
              cursor="pointer"
              onClick={() => navigate('/newsmessage')}
            >
              <Text fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}>
                รายงานการลา
                {props?.callType === 'all' &&
                  props?.userDetail?.role === 'Admin'
                  ? 'ทั้งหมด'
                  : ''}
                {props?.callType === 'all' &&
                  props?.userDetail?.role === 'Manager'
                  ? 'ทั้งหมดในแผนก'
                  : ''}
              </Text>
            </Flex>
          </Box>

          {/* Right-aligned MenuNotify */}
          <Box right="1rem">
            <MenuNotify />
          </Box>
        </Heading>
      )}
      <Box
        p="1rem"
        pb={['5rem', '5rem', '5rem', '5rem', '5rem', '5rem']}
        pt={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem']}
        mt={['1rem', '1rem', '2rem', '2rem', '2rem', '2rem']}
      >
        <Flex
          p={['1rem', '1rem', '0rem', '0rem', '0rem', '0rem']}
          pt="0"
          pb="0"
          justifyContent={'space-between'}
          flexDir={['column', 'column', 'row', 'row', 'row', 'row']}
          border="1px solid"
          borderColor="#D9D9D9"
          borderRadius="md"
        >
          <Box
            overflowX="auto"
            w={['100%', '100%', '100%', '100%', '100%', '100%']}
            pb={['0', '0', '0.5rem', '0.5rem', '0.5rem', '0.5rem']}
            p="1rem"
            py={['1rem', '1rem', '0.5rem', '1', '2', '2']}
          >
            <Flex
              justify="flex-start"
              alignItems="flex-start"
              w="100%"
              flexDir={['column', 'column', 'row']}
              flexWrap="wrap"
            >
              <Box w={['100%', '100%', 'auto']} mb={['1rem', '1rem', '0']}>
                <Controller
                  name="search"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <FormControl>
                      <Text p="1">ค้นหา</Text>
                      <InputGroup>
                        <InputLeftElement pt={['0.5rem', '0.5rem', '0']}>
                          <SearchIcon />
                        </InputLeftElement>
                        <Input
                          className="search"
                          h={['3rem', '3rem', '2.5rem']}
                          type="text"
                          {...field}
                          borderRadius="10px"
                        />
                      </InputGroup>
                    </FormControl>
                  )}
                />
              </Box>

              {props?.userDetail?.role === 'Admin' &&
                props?.callType === 'all' ? (
                // สำหรับ Admin จะเห็นทุกแผนก
                <Box w={['100%', '100%', 'auto']} mb={['1rem', '1rem', '0']}>
                  <Text p="1">แผนก</Text>
                  <Controller
                    name="department"
                    defaultValue=""
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        w="20rem"
                        h={['3rem', '3rem', '2.5rem']}
                        borderRadius="10px"
                      >
                        <option value="">ทั้งหมด</option>
                        {allDepartment.map((i, index) => (
                          <option key={index} value={i}>
                            {i}
                          </option>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
              ) : (
                props?.userDetail?.role === 'Manager' && (
                  // สำหรับ Manager จะเห็นแค่แผนกของตนเอง
                  <Box
                    w={['100%', '100%', 'auto']}
                    mb={['1rem', '1rem', '0']}
                    ml={10}
                  >
                    <Text p="1">แผนก</Text>
                    <Controller
                      name="department"
                      defaultValue={props?.userDetail?.department || ''}
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          w="13rem"
                          h={['3rem', '3rem', '2.5rem']}
                          borderRadius="10px"
                          isReadOnly // ทำให้ Manager ไม่สามารถเปลี่ยนแผนกได้
                        >
                          <option value={props?.userDetail?.department}>
                            {props?.userDetail?.department}
                          </option>
                        </Select>
                      )}
                    />
                  </Box>
                )
              )}

              <Box w={['100%', '100%', 'auto']} mb={['1rem', '1rem', '0']}>
                <Text p="1">ประเภทการลา</Text>
                <Controller
                  name="leaveType"
                  defaultValue=""
                  control={control}
                  render={({ field }) => (
                    <Select
                      className="leaveType"
                      {...field}
                      w="20rem"
                      h={['3rem', '3rem', '2.5rem']}
                      borderRadius="10px"
                    >
                      <option value="all">ทั้งหมด</option>
                      <option value="personalLeave">ลากิจ</option>
                      <option value="sickLeave">ลาป่วย</option>
                      <option value="vacationLeave">ลาพักร้อน</option>
                      <option value="other">ลาอื่น ๆ</option>
                    </Select>
                  )}
                />
              </Box>

              <Box
                w={['100%', '100%', 'auto']}
                mb={['1rem', '1rem', '0']}
                ml={0}
              >
                <Text p="1">สถานะ</Text>
                <Controller
                  name="status"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <FormControl w="100%" h={['3.5rem', '3.5rem', 'auto']}>
                      <Select
                        w="20rem"
                        {...field}
                        borderRadius="10px"
                        className="anumut"
                      >
                        <option value="all">ทั้งหมด</option>
                        <option value="wait">รอดำเนินการ</option>
                        <option value="approve">อนุมัติ</option>
                        <option value="notApprove">ไม่อนุมัติ</option>
                        <option value="cancel">ยกเลิก</option>
                      </Select>
                    </FormControl>
                  )}
                />
              </Box>

              <Box w={['100%', '100%', 'auto']}>
                <Text p="1">ช่วงเวลา</Text>
                <Controller
                  name="timeline"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <Select
                      w="20rem"
                      pb="0.5rem"
                      h={['3rem', '3rem', '2.5rem']}
                      {...field}
                      borderRadius="10px"
                      className="timeline"
                    >
                      <option value="all">ทั้งหมด</option>
                      <option value="today">วันนี้</option>
                      <option value="thisMonth">เดือนนี้</option>
                      <option value="lastMonth">เดือนก่อน</option>
                      <option value="thisYear">ปีนี้</option>
                      <option value="period">ดูแบบตามช่วงวันที่</option>
                    </Select>
                  )}
                />

                {/* Conditionally render the custom date picker if "period" is selected */}
                {watch('timeline') === 'period' && (
                  <Flex
                    w="100%"
                    mt="0.5rem"
                    flexDir={['column', 'column', 'row']}
                    flexWrap="wrap"
                  >
                    <Controller
                      name="from"
                      control={control}
                      defaultValue={moment()
                        .startOf('month')
                        .format('YYYY-MM-DD')}
                      render={({ field }) => (
                        <FormControl mr={['0', '0', '0.5rem']}>
                          <Text p="1">ตั้งแต่</Text>
                          <Input
                            className="startdate"
                            w={['100%', '100%', 'auto']}
                            h={['3rem', '3rem', '2.5rem']}
                            type="date"
                            {...field}
                            max={watch('to')}
                            borderRadius="10px"
                          />
                        </FormControl>
                      )}
                    />
                    <Controller
                      name="to"
                      control={control}
                      defaultValue={moment()
                        .endOf('month')
                        .format('YYYY-MM-DD')}
                      render={({ field }) => (
                        <FormControl>
                          <Text p="1">ถึง</Text>
                          <Input
                            className="enddate"
                            w={['100%', '100%', 'auto']}
                            h={['3rem', '3rem', '2.5rem']}
                            type="date"
                            {...field}
                            min={watch('from')}
                            borderRadius="10px"
                          />
                        </FormControl>
                      )}
                    />
                  </Flex>
                )}
              </Box>
            </Flex>
          </Box>
          <Box mr="1rem">
            <Flex
              mt={{ base: '1rem', md: '2rem' }}
              columnGap={'1rem'}
              ml={10}
              display="flex"
              justifyContent="flex-end"
              alignItems="center" // เพิ่มเพื่อให้ align กันในแนวนอน
            >
              <Flex
                w="100%"
                ml={['0', '0', '1rem', '1rem', '1rem', '1rem']}
                display="flex"
                justifyContent="flex-end"
                alignItems="center" // เพิ่มเพื่อให้ Button อยู่ในแนวเดียวกัน
                gap="1rem" // เพิ่มช่องว่างระหว่างปุ่ม
              >
                <Button
                  _active={{ opacity: 0.8 }}
                  onClick={Reload}
                  isLoading={isFetching}
                  bg="#FFFFFF"
                  _hover={{ opacity: 0.8 }}
                  borderRadius="10px"
                  h="2.5rem"
                  mt={-1}
                  mb={2}
                  border="2px solid #1A1D1F"
                >
                  <AiOutlineReload color="#1A1D1F" />
                </Button>

                {props?.userDetail?.role === 'Manager' ||
                  (props?.userDetail?.role === 'Admin' &&
                    props?.callType === 'all' && (
                      <Button
                        _active={{ opacity: 0.8 }}
                        onClick={exportXlsx}
                        bg="#1A1D1F"
                        color="green"
                        borderRadius="10px"
                        _hover={{ opacity: 0.8 }}
                        gap="0.25rem"
                        h="2.5rem"
                        mt={-1}
                        mb={2}
                      >
                        <PiMicrosoftExcelLogoFill color="#FFFFFF" />
                        <Text color="#FFFFFF">Export</Text>
                      </Button>
                    ))}
              </Flex>
            </Flex>
          </Box>
        </Flex>

        <Box
          p="1rem"
          pt={['1rem', '1rem', '0.5rem', '1', '2', '2']}
          py={['1rem', '1rem', '0.5rem', '1', '2', '2']}
          border="1px solid"
          borderColor="#D9D9D9"
          borderRadius="md"
          my="1rem"
          w={['100%', '100%', '100%', '100%', '30%', '20%']}
        >
          <Flex flexDir={'column'} color="black">
            <Flex>
              <Text minW="7rem">วันที่ลา </Text>
              <Text>: {allLeave.allDay} วัน </Text>
            </Flex>
            <Flex>
              <Text minW="7rem">ชั่วโมงที่ลา</Text>
              <Text>
                : {convertToHoursAndMinutes(allLeave.allMinutes).hours} ชั่วโมง{' '}
                {convertToHoursAndMinutes(allLeave.allMinutes).minutes} นาที
                <br />
                {/* รวม {allLeave.allMinutes} นาที */}
              </Text>
            </Flex>
          </Flex>
          <Divider my="0.5rem" />
          <Flex flexDir="column" color="gray.500">
            <Flex>
              <Text minW="7rem">วันที่แจ้งลา</Text>
              <Text>
                : {allNeed.dayNeed ? allNeed?.dayNeed?.toLocaleString() : 0} วัน
              </Text>
            </Flex>
            <Flex>
              <Text minW="7rem">ชั่วโมงที่แจ้งลา</Text>
              <Text>
                : {isNaN(hours) ? 0 : hours.toLocaleString()} ชั่วโมง{' '}
                {isNaN(minutes) ? 0 : minutes.toLocaleString()} นาที
              </Text>
            </Flex>
          </Flex>
        </Box>

        <Box overflow="auto" className={classes.mainTable}>
          {isSmallScreen && (
            <Box p="1rem">
              <Grid
                templateColumns={[
                  'repeat(1,1fr)',
                  'repeat(1,1fr)',
                  'repeat(2,1fr)',
                  'repeat(2,1fr)',
                  'repeat(2,1fr)',
                  'repeat(2,1fr)',
                ]}
                gap="1rem"
              >
                {isFetching ? (
                  <Flex
                    justify="center"
                    ml={['0rem', '0rem', '22rem', '22rem', '22rem', '22rem']}
                  >
                    <Spinner />
                  </Flex>
                ) : filterLeave.length === 0 ? (
                  <Flex
                    w="100%"
                    justify="center"
                    ml={['0rem', '0rem', '12rem', '22rem', '22rem', '22rem']}
                  >
                    <Text>ไม่มีข้อมูลการลา</Text>
                  </Flex>
                ) : (
                  filterLeave.map((l, index) => {
                    const indexL = filterLeave.length;
                    const indexR = indexL - index;

                    return (
                      <Card
                        key={index}
                        p="1rem"
                        boxShadow="rgba(0, 0, 0, 0.16) 0px 1px 5px"
                        borderRadius="15px"
                      >
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">ลำดับ</Text>
                          <Text>:</Text>
                          <Text>{indexR}</Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">รหัสพนักงาน</Text>
                          <Text>:</Text>
                          <Text>{l.data.eid}</Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">ชื่อ - นามสกุล</Text>
                          <Text>:</Text>
                          <Text>{l.data.name}</Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">วันที่ลา</Text>
                          <Text>:</Text>
                          <Text>
                            {formatDate(l.data.leaveDateStart)}
                            <br />
                            {formatDate(l.data.leaveDateEnd)}
                          </Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">จำนวนวันที่ลา</Text>
                          <Text>:</Text>
                          <Flex justify="left">
                            <Text>{l.data.leaveCount} วัน </Text>
                          </Flex>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">ชั่วโมงการลา</Text>
                          <Text>:</Text>

                          <Text>
                            {
                              convertToHoursAndMinutes(
                                l.data.leaveTimeInMinutes,
                              ).hours
                            }{' '}
                            ชั่วโมง{' '}
                            {
                              convertToHoursAndMinutes(
                                l.data.leaveTimeInMinutes,
                              ).minutes
                            }{' '}
                            นาที <br />
                            {/* นาทีรวม({l.data.leaveTimeInMinutes}นาที) */}
                          </Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">การลา</Text>
                          <Text>:</Text>
                          <Text>
                            {l.data.leaveType === 'other'
                              ? l.data.leaveTypeOther
                              : convertLeaveType(l.data.leaveType)}
                          </Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">เหตุผลการลา</Text>
                          <Text>:</Text>
                          <Text whiteSpace="pre-line">
                            {l.data.reason || '-'}
                          </Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">วันที่ส่งใบลา</Text>
                          <Text>:</Text>
                          <Text>{formatDateSend(l.data.leaveSendDate)}</Text>
                        </HStack>
                        <HStack alignItems={'flex-start'}>
                          <Text minW="7.25rem">ผู้อนุมัติ</Text>
                          <Text>:</Text>
                          <Text>{l.data.approver || '-'}</Text>
                        </HStack>
                        <Flex pt="1rem" justify="center">
                          {props?.userDetail?.role === 'Employee' ||
                            props?.callType === 'personal' ? (
                            <NormalStatus status={l.data.status} />
                          ) : (
                            <ChangableStatus
                              status={l.data.status}
                              data={l}
                              reload={Reload}
                              User={User}
                            />
                          )}
                        </Flex>
                      </Card>
                    );
                  })
                )}
              </Grid>
            </Box>
          )}
          {isLargeScreen && (
            <Table>
              <Thead>
                <Tr bg="#1A1D1F">
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    w="1rem"
                  >
                    ลำดับ
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    w="8rem"
                    minW="9rem"
                  >
                    รหัสพนักงาน
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'left'}
                    color="#fff"
                    fontWeight={'normal'}
                    w="10rem"
                    minW="10rem"
                  >
                    ชื่อ - นามสกุล
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'left'}
                    color="#fff"
                    fontWeight={'normal'}
                    w="5rem"
                    minW="7rem"
                  >
                    ชื่อเล่น
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'left'}
                    color="#fff"
                    fontWeight={'normal'}
                    w="5rem"
                    minW="7rem"
                  >
                    แผนก
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    minW="9rem"
                  >
                    วันที่ส่งใบลา
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    w="9rem"
                    minW="8rem"
                  >
                    การลา
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    minW="16rem"
                  >
                    วันที่ลา
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    minW="2rem"
                  >
                    เหตุผล
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    minW="11rem"
                  >
                    สถานะ
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    minW="7rem"
                  >
                    ผู้อนุมัติ
                  </Th>
                  <Th
                    fontFamily={'inherit'}
                    fontSize={'16px'}
                    textAlign={'center'}
                    color="#fff"
                    fontWeight={'normal'}
                    minW="7rem"
                  >
                    จัดการ
                  </Th>
                </Tr>
              </Thead>
              <Tbody>
                {isFetching ? (
                  <Tr>
                    <Td colSpan={11} textAlign={'center'}>
                      <Spinner />
                    </Td>
                  </Tr>
                ) : filterLeave.length === 0 ? (
                  <Tr>
                    <Td colSpan={11} textAlign={'center'}>
                      ไม่มีข้อมูลการลา
                    </Td>
                  </Tr>
                ) : (
                  currentItems.map((l, index) => {
                    const count = currentItems.length;
                    const itemIndex = startIndex + (count - index);
                    return (
                      <Tr key={index} _hover={{ bg: '#0001' }}>
                        <Td textAlign={'center'}>{itemIndex}</Td>
                        {props?.callType === 'all' &&
                          props?.userDetail?.role === 'Manager' &&
                          props?.userDetail?.role === 'Admin' ? (
                          <Td
                            textAlign={'center'}
                            cursor="pointer"
                            textDecor={'underline'}
                            _hover={{ color: '#00a', fontWeight: 'bold' }}
                          >
                            <EmployeeDetail
                              text={l.data.eid}
                              eid={l.data.eid}
                              data={User.userDetail}
                              reload={props.reload}
                            />
                            {/* {l.data.eid} */}
                          </Td>
                        ) : (
                          <Td textAlign={'center'}>{l.data.eid}</Td>
                        )}
                        <Td textAlign={'left'}>{l.data.name}</Td>
                        <Td textAlign={'left'}>{l.data.nickname}</Td>
                        <Td textAlign={'left'}>{l.data.department || '-'}</Td>
                        <Td textAlign={'left'}>
                          {formatDateSend(l.data.leaveSendDate)}
                        </Td>
                        <Td textAlign={'center'}>
                          {l.data.leaveType === 'other'
                            ? l.data.leaveTypeOther
                            : convertLeaveType(l.data.leaveType)}
                        </Td>
                        <Td>
                          <Box display={'flex'} justifyContent="center">
                            <Text>
                              {formatDate(l.data.leaveDateStart)}
                              <br />
                              {formatDate(l.data.leaveDateEnd)}
                              <br />
                              {l.data.leaveCount} วัน{' '}
                              {
                                convertToHoursAndMinutes(
                                  l.data.leaveTimeInMinutes,
                                ).hours
                              }{' '}
                              ชั่วโมง{' '}
                              {
                                convertToHoursAndMinutes(
                                  l.data.leaveTimeInMinutes,
                                ).minutes
                              }{' '}
                              นาที <br />
                              {/* (นาทีรวม{l.data.leaveTimeInMinutes}) */}
                            </Text>
                          </Box>
                        </Td>

                        <Td textAlign={'center'}>
                          {/* <ReasonPopup reason={l.data.reason} /> */}
                          {l.data.reason || '-'}
                        </Td>
                        {props?.userDetail?.role === 'Employee' ||
                          props?.callType === 'personal' ? (
                          <Td textAlign={'center'}>
                            <NormalStatus status={l.data.status} />
                          </Td>
                        ) : (
                          <Td textAlign={'center'}>
                            <ChangableStatus
                              status={l.data.status}
                              data={l}
                              reload={Reload}
                              User={User}
                            />
                          </Td>
                        )}
                        <Td textAlign={'left'}>{l.data.approver || '-'}</Td>
                        <Td display={'flex'} justifyContent={'center'}>
                          {props?.userDetail?.role === '' ||
                            (props?.userDetail?.role === 'Admin' &&
                              props?.callType === 'all') ? (
                            <ManagerMenu
                              status={l.data.archive}
                              id={l.id}
                              reload={Reload}
                              leave={l.data}
                            />
                          ) : (
                            <OwnerLeave
                              leave={l.data}
                              id={l.id}
                              reload={Reload}
                            />
                          )}
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </Tbody>
            </Table>
          )}
        </Box>
        {isLargeScreen && (
          <Box>
            <Flex flexDir={['column', 'row', 'row', 'row', 'row', 'row']}>
              <Box>
                <Button
                  _active={{ opacity: 0.8 }}
                  onClick={() => {
                    if (currentPage > 1) {
                      setCurrentPage(currentPage - 1);
                    }
                  }}
                  disabled={currentPage === 1}
                  mt="2"
                  mr="1"
                  bg="none"
                  borderRadius="50%"
                  size="sm"
                >
                  {currentPage > 1 ? <FaAngleLeft /> : null}
                </Button>
                {pages.map((page: any, index) => (
                  <Button
                    _active={{ opacity: 0.8 }}
                    key={index}
                    onClick={() => setCurrentPage(page)}
                    disabled={page === currentPage || page === '...'}
                    mt="2"
                    mr="1"
                    borderRadius="50%"
                    bg={page === currentPage ? 'red' : '#1A1D1F'}
                    color="#fff"
                    _hover={{ opacity: 0.8 }}
                    size="sm"
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  _active={{ opacity: 0.8 }}
                  onClick={() => {
                    if (currentPage < totalPages) {
                      setCurrentPage(currentPage + 1);
                    }
                  }}
                  disabled={currentPage === totalPages}
                  mt="2"
                  bg="none"
                  borderRadius="50%"
                  size="sm"
                >
                  {currentPage < totalPages ? <FaAngleRight /> : null}
                </Button>
              </Box>
              <Flex flexDir={['row', 'row', 'row', 'row', 'row', 'row']}>
                <Text ml="1" mt="1rem" color="gray.500" fontSize="12px">
                  Page {currentPage} of {totalPages}
                </Text>
                <ItemsPerPageSelect
                  itemsPerPage={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                />
              </Flex>
            </Flex>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Report;

const convertLeaveType = (lt: string): string => {
  let convert = '';
  switch (lt) {
    case 'personalLeave':
      convert = 'ลากิจ';
      break;
    case 'sickLeave':
      convert = 'ลาป่วย';
      break;
    case 'vacationLeave':
      convert = 'ลาพักร้อน';
      break;
    default:
      convert = lt;
      break;
  }
  return convert;
};

interface stProps {
  status: string;
  data?: LeaveWithID;
  reload?: () => void;
}
const ChangableStatus: React.FC<stProps & { User: UserContextType }> = (
  props,
) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const toast = useToast();
  const ChangeTo = async (status: string) => {
    if (props?.data) {
      const data = props?.data;
      setIsUpdating(true);
      const leaveDoc = doc(db, 'Document', data.id);
      let update = { ...data.data, status: status };
      switch (status) {
        case 'approve':
        case 'notApprove':
        case 'cancel':
          update = {
            ...update,
            approver: props?.User?.userDetail?.fname || 'Unknown Approver',
            updatedAt: new Date(),
          };
          break;

        case 'wait':
          update = { ...update, approver: '' };
          break;
        default:
          break;
      }

      await setDoc(leaveDoc, update)
        .then(() => {
          toast({
            title: 'เปลี่ยนสถานะสำเร็จ',
            status: 'success',
            duration: 1500,
            position: 'top',
          });
          if (props?.reload) {
            props?.reload();
          }
        })
        .catch(() => {
          toast({
            title: 'เปลี่ยนสถานะไม่สำเร็จ',
            status: 'error',
            duration: 1500,
            position: 'top',
          });
        });
      setIsUpdating(false);
    }
  };

  const allStatus = ['approve', 'notApprove', 'cancel', 'wait'];

  const statusConvert = (status: string) => {
    let text = '';
    switch (status) {
      case 'approve':
        text = 'อนุมัติ';
        break;
      case 'notApprove':
        text = 'ไม่อนุมัติ';
        break;
      case 'cancel':
        text = 'ยกเลิก';
        break;
      case 'wait':
        text = 'รีเซ็ต';
        break;
      default:
        text = status;
        break;
    }
    return text;
  };

  return (
    <Menu>
      <MenuButton
        as={Badge}
        bg=""
        cursor="pointer"
        borderRadius="10px"
        w="100%"
        className="status-menu-button"
      >
        {isUpdating ? (
          <Flex justify="center">
            <Spinner />
          </Flex>
        ) : (
          <NormalStatus status={props?.status} />
        )}
      </MenuButton>
      <MenuList p="0" m="0">
        {allStatus.map((s, index) => {
          if (
            props.status !== s &&
            props.status !== 'cancel' &&
            props.status !== 'approve' &&
            props.status !== 'notApprove'
          ) {
            return (
              <MenuItem key={index} onClick={() => ChangeTo(s)}>
                {statusConvert(s)}
              </MenuItem>
            );
          } else if (props?.status === 'cancel' && s === 'wait') {
            return (
              <MenuItem key={index} onClick={() => ChangeTo(s)}>
                {statusConvert(s)}
              </MenuItem>
            );
          } else if (props.status === 'approve' && s === 'wait') {
            return (
              <MenuItem
                key={index}
                onClick={() => ChangeTo(s)}
                className="approve"
              >
                {statusConvert(s)}
              </MenuItem>
            );
          } else if (props.status === 'notApprove' && s === 'wait') {
            return (
              <MenuItem key={index} onClick={() => ChangeTo(s)}>
                {statusConvert(s)}
              </MenuItem>
            );
          }
        })}
      </MenuList>
    </Menu>
  );
};

const NormalStatus: React.FC<stProps> = (props) => {
  let text = '';
  let color = '';
  switch (props?.status) {
    case 'wait':
      text = 'รอดำเนินการ';
      color = 'gray';
      break;
    case 'approve':
      text = 'อนุมัติ';
      color = 'green';
      break;
    case 'notApprove':
      text = 'ไม่อนุมัติ';
      color = 'red';
      break;
    case 'cancel':
      text = 'ยกเลิก';
      color = 'red';
      break;
    default:
      break;
  }
  return (
    <Center w="100%" className="status-badge">
      <Badge
        borderRadius="15px"
        colorScheme={color}
        userSelect={'none'}
        w="100%"
        h="3rem"
        display="flex"
        justifyContent={'center'}
        alignItems={'center'}
        m="auto"
        fontSize={['16px', '16px', '16px', '12px', '12px', '12px']}
        className="status-badge"
      >
        {text}
      </Badge>
    </Center>
  );
};

interface ManagerMenuProps {
  status: boolean;
  id: string;
  reload: () => void;
  leave: Leave;
}

const ManagerMenu: React.FC<ManagerMenuProps> = (props) => {
  const { id, status, reload } = props;
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const updateDocArchive = async (newStatus: boolean) => {
    const leaveDoc = doc(db, 'Document', id);
    setIsLoading(true);
    await updateDoc(leaveDoc, { archive: newStatus })
      .then(() => {
        toast({
          title: newStatus === true ? 'จัดเก็บสำเร็จ' : 'ยกเลิกจัดเก็บ',
          status: 'success',
          duration: 3000,
          position: 'top',
          isClosable: true,
        });
        reload();
      })
      .catch(() => {
        toast({
          title: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
          status: 'error',
          duration: 3000,
          position: 'top',
          isClosable: true,
        });
      });
    setIsLoading(false);
  };

  return (
    <>
      {isLoading ? (
        <Spinner />
      ) : (
        <Menu>
          <MenuButton
            as={Button}
            bg="#1A1D1F"
            color="#fff"
            _hover={{ opacity: 0.8 }}
            _active={{ opacity: 1 }}
            borderRadius="10px"
          >
            <BsThreeDots />
          </MenuButton>
          <MenuList p="0">
            {status ? (
              <MenuItem onClick={() => updateDocArchive(false)}>
                <Box
                  display={'flex'}
                  alignItems={'center'}
                  columnGap={'0.25rem'}
                >
                  <BiArrowFromBottom />
                  ยกเลิกจัดเก็บ
                </Box>
              </MenuItem>
            ) : (
              <MenuItem onClick={() => updateDocArchive(true)}>
                <Box
                  display={'flex'}
                  alignItems={'center'}
                  columnGap={'0.25rem'}
                >
                  <BiArrowToBottom />
                  จัดเก็บ
                </Box>
              </MenuItem>
            )}
          </MenuList>
        </Menu>
      )}
    </>
  );
};

interface OwnerProps {
  leave: Leave;
  id: string;
  reload: () => void;
}
const OwnerLeave: React.FC<OwnerProps> = (props) => {
  return (
    <>
      <Box>
        <Menu>
          <MenuButton
            as={Button}
            bg="#1A1D1F"
            color="#fff"
            opacity={0.75}
            _hover={{ opacity: 1 }}
            _active={{ opacity: 1 }}
          >
            <BsThreeDots />
          </MenuButton>
          <MenuList p="0">
            <MenuItem>
              <EditLeave
                leave={props?.leave}
                id={props?.id}
                reload={props?.reload}
              />
            </MenuItem>
            <MenuItem>
              <DeleteLeave
                leave={props?.leave}
                id={props?.id}
                reload={props?.reload}
              />
            </MenuItem>
          </MenuList>
        </Menu>
      </Box>
    </>
  );
};
