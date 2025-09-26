/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import moment from 'moment';
import { utils, writeFile } from 'xlsx';
import { db } from '../Config/config-db';
import { Employee } from '../Types/Type';

export const useHistory = (user: Employee) => {
   const [allClockData, setAllClockData] = useState<any[]>([]);
   const [filteredClockData, setFilteredClockData] = useState<any[]>([]);
   const [currentPage, setCurrentPage] = useState(1);
   const [status, setStatus] = useState<boolean | null>(null);
   const [selectedMonth, setSelectedMonth] = useState(moment().format('M'));
   const [selectedYear, setSelectedYear] = useState(moment().format('YYYY'));
   const itemsPerPage = 20;
   const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
   const indexOfLastItem = currentPage * itemsPerPage;
   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
   const currentItems = filteredClockData.slice(
     indexOfFirstItem,
     indexOfLastItem,
   );
   const totalPages = Math.ceil(filteredClockData.length / itemsPerPage);
   const workStartTime = moment('09:30', 'HH:mm');

   useEffect(() => {
    if (user.role === 'Admin') {
      fetchAllClockData();
    } else if (user.role === 'Employee') {
      fetchOwnClockData();
      fetchUserStatus();
    }
  }, [user.role]);
  

   useEffect(() => {
     filterClockData();
   }, [allClockData, selectedMonth, selectedYear]);
   const fetchOwnClockData = async () => {
    try {
      const q = query(
        collection(db, 'clocktime'),
        where('uid', '==', user.uid),
        orderBy('clockIn', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const clockData: any[] = [];
  
      querySnapshot.forEach((doc) => {
        clockData.push({ id: doc.id, ...doc.data() });
      });
  
      setAllClockData(clockData);
    } catch (error) {
      console.error('Error fetching user clock data: ', error);
    }
  };
  

   const fetchUserStatus = async () => {
     try {
       const q = query(
         collection(db, 'clocktime'),
         where('uid', '==', user.uid),
         orderBy('clockIn', 'desc'),
         limit(1),
       );

       const querySnapshot = await getDocs(q);
       if (!querySnapshot.empty) {
         const lastRecord = querySnapshot.docs[0].data();
         setStatus(lastRecord.status);
       }
     } catch (error) {
       console.error('Error fetching user status: ', error);
     }
   };

   const fetchAllClockData = async () => {
     try {
       const q = query(
         collection(db, 'clocktime'),
         ...(user.role !== 'Admin' ? [where('uid', '==', user.uid)] : []),
         orderBy('clockIn', 'desc')
       );
       const querySnapshot = await getDocs(q);
       const clockData: any[] = [];

       querySnapshot.forEach((doc) => {
         clockData.push({ id: doc.id, ...doc.data() });
       });

       setAllClockData(clockData);
     } catch (error) {
       console.error('Error fetching clock data: ', error);
     }
   };

   const filterClockData = () => {
     let filtered = [...allClockData];
     if (selectedMonth && selectedYear) {
       filtered = filtered.filter((entry) => {
         const entryDate = moment(entry.createdAt.toDate());
         return (
           entryDate.month() === parseInt(selectedMonth) - 1 &&
           entryDate.year() === parseInt(selectedYear)
         );
       });
     }
     setFilteredClockData(filtered);
     setCurrentPage(1);
   };

const exportXlsx = () => {
  const monthLabel = moment(selectedMonth).format('MMMM'); 
  const yearLabel = moment(selectedMonth).format('YYYY');  
  const onlyData = filteredClockData.map((entry: any) => {
    const clockInTime = moment(entry.clockIn?.toDate());
    return {
      'วันที่บันทึก': entry.createdAt
        ? moment(entry.createdAt.toDate()).format('DD/MM/YYYY')
        : '',
      'รหัสพนักงาน': entry.eid,
      'ชื่อ': entry.fname,
      'นามสกุล': entry.lname,
      'ชื่อเล่น': entry.nickname,
      'แผนก': entry.department,
      'สถานที่ทำงาน': entry.withLocation ? 'เข้าออฟฟิศ' : 'ทำงานที่บ้าน',
      'เวลาเข้า': entry.clockIn
        ? `${clockInTime.format('DD-MM-YYYY HH:mm:ss')}`
        : '',
      'นาทีมาสาย': entry.lateMinutes,
      'เหตุผลมาสาย': entry.lateReason || '-',
      'สถานที่ออกงาน': entry.isAtCompany ? 'ออกออฟฟิศ' : 'ที่บ้าน',
      'เวลาออก': entry.clockOut
        ? moment(entry.clockOut.toDate()).format('DD-MM-YYYY HH:mm:ss')
        : '',
      'เหตุผลออกก่อนเวลา': entry.earlyLeaveReason || '-',
    };
  });

  const ws = utils.json_to_sheet(onlyData);
  const wb = utils.book_new();
  utils.book_append_sheet(wb, ws, 'ประวัติการเข้างาน');
  const fileName = `WorkHistory_${monthLabel}_${yearLabel}.xlsx`;
  writeFile(wb, fileName);
};

  return {
    currentItems,
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
    currentPage,
    totalPages,
    paginate,
    exportXlsx,
    status,
    workStartTime,
  };
};