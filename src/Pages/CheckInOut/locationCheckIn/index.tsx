import HeaderCheckInOut from '../header';
import {
  GoogleMap,
  LoadScript,
  Marker,
  Circle,
  Polyline,
} from '@react-google-maps/api';
import { Employee } from '../../../Types/Type';
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Flex,
  Text,
} from '@chakra-ui/react';
import { useCheckinOut } from '../../../hooks/useCheckinOut';
import { useRef, useEffect, useState } from 'react';

const mapContainerStyle = {
  width: '20rem',
  height: '400px',
  borderRadius: '0 0 15px 15px',
};

const CheckInWithLocation: React.FC<{ user: Employee }> = ({ user }) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const {
    currentDate,
    currentDay,
    currentTime,
    message,
    onMapLoad,
    LOCKED_LOCATION,
    setMessage,
    handleClockIn, 
  } = useCheckinOut(user);

  const [userLocation, setUserLocation] = useState<{ latitude: number, longitude: number } | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const [hours, minutes] = currentTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes;

  const getTimeColor = () => {
    if (totalMinutes >= 480 && totalMinutes <= 540) return 'green'; // 8:00-9:30 
    if (totalMinutes > 540 && totalMinutes <= 560) return 'yellow'; // 9:30-10:00
    return 'red'; // after 10:00
  };

  const checkLocation = () => {
    if (userLocation) {
      const toRad = (value: number) => (value * Math.PI) / 180;
      const R = 6371e3; // Earth's radius in meters
  
      const dLat = toRad(userLocation.latitude - LOCKED_LOCATION.latitude);
      const dLng = toRad(userLocation.longitude - LOCKED_LOCATION.longitude);
      const lat1 = toRad(LOCKED_LOCATION.latitude);
      const lat2 = toRad(userLocation.latitude);
  
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;
  
      if (distance <= LOCKED_LOCATION.radius) {
        setMessage("คุณทำงานที่บริษัท");
        setTimeout(() => {
          handleClockIn(true);
        }, 2000);
      } else {
        setMessage("คุณทำงานจากที่บ้าน (WFH)");
        setTimeout(() => {
          handleClockIn(false);
        }, 2000);
      }
    } else {
      setMessage("ไม่สามารถเข้าถึงตำแหน่งของคุณได้");
    }
  };

  useEffect(() => {
    const getGeolocation = async () => {
      if (!("geolocation" in navigator)) {
        setMessage("เบราว์เซอร์ไม่รองรับการเข้าถึงตำแหน่ง");
        return;
      }
      
      try {
        navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setUserLocation({ latitude, longitude });
          },
          (error) => {
            console.error("ไม่สามารถเข้าถึงตำแหน่งได้", error);
            setMessage("ไม่สามารถเข้าถึงตำแหน่งของคุณได้");
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        );
      } catch (error) {
        console.error("ไม่สามารถเข้าถึงตำแหน่งได้", error);
        setMessage("ไม่สามารถเข้าถึงตำแหน่งของคุณได้");
      }
    };

    getGeolocation();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <HeaderCheckInOut />
      <Box
        width={'100%'}
        height={'100%'}
        padding={'1rem'}
        display={'flex'}
        flexDirection={'column'}
        alignItems={'center'}
        justifyContent={'center'}
      >
        <Box
          display={'flex'}
          flexDirection={'column'}
          alignItems={'center'}
          border={'1px solid #E6F5FF'}
          borderRadius={'20px'}
          padding={'1rem'}
        >
          <Box
            px={2}
            display={'flex'}
            width={'100%'}
            flexDirection={'row'}
            justifyContent={'space-between'}
          >
            <Flex flexDirection={'column'} justifyContent={'start'}>
              <Text
                fontWeight="bold"
                color="black"
                fontSize={{ base: '18px', md: '25px' }}
              >
                {currentDay}
              </Text>
              <Text color="#6B6B6B" fontSize={{ base: '18px', md: '25px' }}>
                {currentDate}
              </Text>
            </Flex>
            <Text
              fontWeight="bold"
              color={getTimeColor()}
              fontSize={{ base: '16px', md: '25px' }}
            >
              {currentTime}
            </Text>
          </Box>
          <Box w={'100%'} h={'2px'} bg={'#E6F5FF'} mt={'1px'} />
          <Box
            className="p-4"
            mt={'1rem'}
            border={'1px solid #E6F5FF'}
            borderRadius={'15px'}
          >
            <AlertDialog
              isOpen={!!message}
              onClose={() => {
                setMessage('');
              }}
              leastDestructiveRef={cancelRef}
            >
              <AlertDialogOverlay>
                <AlertDialogContent>
                  <AlertDialogHeader fontSize="lg" fontWeight="bold">
                    Message
                  </AlertDialogHeader>
                  <AlertDialogBody>{message}</AlertDialogBody>
                  <AlertDialogFooter>
                    <Button
                      ref={cancelRef}
                      onClick={() => {
                        setMessage('');
                      }}
                      colorScheme="blue"
                    >
                      Close
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialogOverlay>
            </AlertDialog>
            <LoadScript
              googleMapsApiKey="AIzaSyAWp28KogQbbOrmjmPoBA8JsKvz3LkohEs"
              onLoad={() => setIsMapLoaded(true)}
            >
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={{
                  lat: LOCKED_LOCATION.latitude,
                  lng: LOCKED_LOCATION.longitude,
                }}
                zoom={18}
                onLoad={onMapLoad}
              >
                <Marker
                  position={{
                    lat: LOCKED_LOCATION.latitude,
                    lng: LOCKED_LOCATION.longitude,
                  }}
                />
                <Circle
                  center={{
                    lat: LOCKED_LOCATION.latitude,
                    lng: LOCKED_LOCATION.longitude,
                  }}
                  radius={LOCKED_LOCATION.radius}
                  options={{
                    strokeColor: '#FF0000',
                    fillColor: '#FF0000',
                    fillOpacity: 0.2,
                  }}
                />
                {userLocation && isMapLoaded && window.google && (
                  <>
                    <Marker
                      position={{
                        lat: userLocation.latitude,
                        lng: userLocation.longitude,
                      }}
                      icon={{
                        url: '/img/icon/person-icon-blue.png',
                        scaledSize: new window.google.maps.Size(10, 25),
                      }}
                    />
                    <Polyline
                      path={[
                        {
                          lat: LOCKED_LOCATION.latitude,
                          lng: LOCKED_LOCATION.longitude,
                        },
                        {
                          lat: userLocation.latitude,
                          lng: userLocation.longitude,
                        },
                      ]}
                      options={{
                        strokeColor: '#0000FF',
                        strokeOpacity: 0.6,
                        strokeWeight: 2,
                      }}
                    />
                  </>
                )}
              </GoogleMap>
            </LoadScript>
          </Box>
        </Box>
        <Button
          onClick={checkLocation}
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
          บันทึกเวลาเข้างาน
        </Button>
      </Box>
    </>
  );
};

export default CheckInWithLocation;