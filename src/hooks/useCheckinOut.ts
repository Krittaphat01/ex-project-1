import { useState, useEffect, useRef } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import moment from 'moment';
import { db } from '../Config/config-db';
import 'moment/locale/th';
import { Employee } from '../Types/Type';
import 'dayjs/locale/th';
import dayjs from 'dayjs';
dayjs.locale('th');
import { useNavigate } from 'react-router-dom';

export const useCheckinOut = (user: Employee) => {
  const [clockedIn, setClockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [docId, setDocId] = useState<string | null>(null);
  const [clockInTime, setClockInTime] = useState<string | null>(null);
  const [clockOutTime, setClockOutTime] = useState<string | null>(null);
  const [status, setStatus] = useState<boolean | null>(null);
  const [isLate, setIsLate] = useState(false);
  const [lateMinutes, setLateMinutes] = useState(0);
  const [currentTime, setCurrentTime] = useState<string>(
    moment().format('HH:mm:ss'),
  );
  const workStartTime = moment('09:00', 'HH:mm');
  const workEndTime = moment('18:00', 'HH:mm');
  const navigate = useNavigate();
  //this is set fixed location latitude longitude, radius is area unit = meters.
  const LOCKED_LOCATION = {
    latitude: 18.825558268876808,
    longitude: 98.98586772023884,
    radius: 40,
  };

  useEffect(() => {
    fetchUserStatus();
  }, [user.uid]);

const handleClockIn = async (withLocation: boolean = true) => {
  if (clockedIn) {
    alert('คุณต้อง clock out ก่อน ถึงจะสามารถ clock in ใหม่ได้');
    return;
  }
  setLoading(true);
  try {
    const q = query(
      collection(db, 'clocktime'),
      where('uid', '==', user.uid),
      orderBy('clockIn', 'desc'),
      limit(1),
    );

    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty && querySnapshot.docs[0].data().status) {
      alert('คุณยังไม่ได้ clock out จากการ clock in ครั้งก่อน');
      setLoading(false);
      return;
    }

    const currentClockInTime = moment(); 
    const isLateCheck = currentClockInTime.isAfter(workStartTime);
    const lateMinutesCount = isLateCheck
      ? currentClockInTime.diff(workStartTime, 'minutes') 
      : 0;

    setIsLate(isLateCheck);
    setLateMinutes(lateMinutesCount);

    const docRef = await addDoc(collection(db, 'clocktime'), {
      createdAt: serverTimestamp(),
      uid: user.uid,
      fname: user.fname,
      lname: user.lname,
      eid: user.eid,
      role: user.role,
      department: user.department,
      nickname: user.nickname,
      clockIn: serverTimestamp(),
      clockOut: null,
      status: true,
      lateMinutes: lateMinutesCount, 
      isLate: isLateCheck, 
      withLocation,
    });

    setDocId(docRef.id);
    setClockedIn(true);
    setStatus(true);
    setClockInTime(currentClockInTime.format('HH:mm:ss'));

    navigate('/timeclock/withlocation/successfully', {
      state: {
        isLate: isLateCheck,
        lateMinutes: lateMinutesCount,
        clockInTime: currentClockInTime.format('HH:mm:ss'),
        docId: docRef.id,
      },
    });
  } catch (error) {
    console.error('Error clocking in:', error);
  }
  setLoading(false);
};

  const handleClockOut = async (isAtCompany: boolean) => {
    if (!clockedIn) {
      alert('คุณยังไม่ได้ clock in');
      return;
    }
  
    setLoading(true);
    try {
      const currentClockOutTime = moment();
      const isEarlyLeave = currentClockOutTime.isBefore(workEndTime);
  
      if (docId) {
        await updateDoc(doc(db, 'clocktime', docId), {
          clockOut: serverTimestamp(),
          status: false,
          earlyLeave: isEarlyLeave,
          isAtCompany: isAtCompany, 
        });
  
        setClockedIn(false);
        setStatus(false);
        setClockOutTime(currentClockOutTime.format('HH:mm:ss'));
        setDocId(null);
  
        
        navigate('/timeclock/withlocationout/checkoutsuccessfully', {
          state: {
            isEarlyLeave,
            clockOutTime: currentClockOutTime.format('HH:mm:ss'),
            isAtCompany, 
            docId,
          },
        });
      }
    } catch (error) {
      console.error('Error clocking out:', error);
    }
    setLoading(false);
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
        const data = querySnapshot.docs[0].data();
        setStatus(data.status);
        setDocId(querySnapshot.docs[0].id);
        setClockedIn(data.status);
        setClockInTime(
          data.clockIn
            ? moment(data.clockIn.toDate()).format('HH:mm:ss')
            : null,
        );
        setClockOutTime(
          data.clockOut
            ? moment(data.clockOut.toDate()).format('HH:mm:ss')
            : null,
        );
      }
          } catch (error) {
            console.error("Error fetching documents: ", error);
          }
      };
    
      const getClockIn = async () => {
      try {
        const q = query(
          collection(db, 'clocktime'),
          where('uid', '==', user.uid),
          orderBy('clockIn', 'desc'),
          limit(1),
        );
      
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const data = querySnapshot.docs[0].data();
          setClockInTime(
            data.clockIn
              ? moment(data.clockIn.toDate()).format('HH:mm:ss')
              : null,
          );
        }
      } catch (error) {
        console.error("Error fetching clock-in time: ", error);
      }
      };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format('HH:mm:ss'));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const [currentDay] = useState<string>(dayjs().locale('th').format('วันdddd'));

  const [currentDate] = useState<string>(
    dayjs().locale('th').format('DD MMMM YYYY'),
  );

  const handleClockInWithTime = () => {
    handleClockIn();
    const newClockInTime = moment().format('HH:mm:ss');
    setClockInTime(newClockInTime);
  };
  
  const handleClockOutWithTime = (isAtCompany: boolean) => {
    handleClockOut(isAtCompany); 
    const newClockOutTime = moment().format('HH:mm:ss');
    setClockOutTime(newClockOutTime);
  };

  const [message, setMessage] = useState('');
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);

  const onMapLoad = (map: google.maps.Map) => {
    mapRef.current = map;
  };

  const getDistanceFromLatLonInMeters = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371e3;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleCheckIn = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });

          const distance = getDistanceFromLatLonInMeters(
            latitude,
            longitude,
            LOCKED_LOCATION.latitude,
            LOCKED_LOCATION.longitude,
          );

          if (mapRef.current) {
            const bounds = new window.google.maps.LatLngBounds();
            bounds.extend(new window.google.maps.LatLng(latitude, longitude));
            bounds.extend(
              new window.google.maps.LatLng(
                LOCKED_LOCATION.latitude,
                LOCKED_LOCATION.longitude,
              ),
            );
            mapRef.current.fitBounds(bounds);
          }

          if (distance <= LOCKED_LOCATION.radius) {
            navigate('/timeclock/withlocation/successfully', {
              state: {
                isLate,
                lateMinutes,
                clockInTime: moment().format('HH:mm:ss'),
              },
            });
            handleClockInWithTime();
          } else {
            setMessage(
              'คุณไม่ได้อยู่ในพื้นที่ที่กำหนด กรุณาอยู่ในระยะวงกรมสีแดง',
            );
          }
        },
        () =>
          setMessage('ไม่สามารถดึงตำแหน่งของคุณได้ โปรดตรวจสอบการตั้งค่า GPS'),
      );
    }
  };
  const handleCheckOut = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });
  
          const distance = getDistanceFromLatLonInMeters(
            latitude,
            longitude,
            LOCKED_LOCATION.latitude,
            LOCKED_LOCATION.longitude,
          );
  
          if (mapRef.current) {
            const bounds = new window.google.maps.LatLngBounds();
            bounds.extend(new window.google.maps.LatLng(latitude, longitude));
            bounds.extend(
              new window.google.maps.LatLng(
                LOCKED_LOCATION.latitude,
                LOCKED_LOCATION.longitude,
              ),
            );
            mapRef.current.fitBounds(bounds);
          }
  
          const isAtCompany = distance <= LOCKED_LOCATION.radius;
  
          if (isAtCompany) {
            navigate('/timeclock/withlocationout/checkoutsuccessfully', {
              state: {
                isLate,
                lateMinutes,
                clockInTime: moment().format('HH:mm:ss'),
              },
            });
            
          } else {
            setMessage('คุณไม่ได้อยู่ในพื้นที่ที่กำหนด กรุณาอยู่ในระยะวงกรมสีแดง');
          }
  
          handleClockOutWithTime(isAtCompany);  
        },
        () =>
          setMessage('ไม่สามารถดึงตำแหน่งของคุณได้ โปรดตรวจสอบการตั้งค่า GPS'),
      );
    }
  };

  
  return {
    clockedIn,
    loading,
    clockInTime,
    clockOutTime,
    status,
    getClockIn,
    handleClockIn,
    handleClockOut,
    currentDate,
    currentTime,
    setClockInTime,
    handleClockInWithTime,
    message,
    userLocation,
    onMapLoad,
    handleCheckIn,
    handleCheckOut,
    setMessage,
    LOCKED_LOCATION,
    currentDay,
    isLate,
    lateMinutes,
  };
};
