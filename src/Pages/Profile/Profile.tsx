/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-extra-boolean-cast */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Button,
  Center,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  HStack,
  Heading,
  IconButton,
  Image,
  Input,
  SimpleGrid,
  Spinner,
  Text,
  Textarea,
  VStack,
  useToast,
} from '@chakra-ui/react';

import { useDisclosure, useBreakpointValue } from '@chakra-ui/react';
import { signInWithEmailAndPassword, updatePassword } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import moment from 'moment';
import { useContext, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AiOutlineCamera } from 'react-icons/ai';
import { useNavigate } from 'react-router-dom';
import { auth, db, storage } from '../../Config/config-db';
import { UserContext } from '../../Context/UserContext';
import { Employee, Leave, UserContextType } from '../../Types/Type';
// import css from "./../CSS/ToDashboard/ToDashboard.module.css";
import ModalLogout from './ModalLogout';
const Profile: React.FC = () => {
  const User = useContext(UserContext);
  const detail = User?.userDetail;
  // const profileImageSize = 150;
  const [isUpdateProfile, setIsUpdateProfile] = useState(false);
  const navigate = useNavigate();

  const { onClose } = useDisclosure();

  const handleEmployee = () => {
    onClose();
    navigate('/employeeList');
  };
  const handleLeave = () => {
    onClose();
    navigate('/leaveReport');
  };
  const handleMessage = () => {
    onClose();
    navigate('/addmessage');
  };

  const handleEditNews = () => {
    onClose();
    navigate('/editnews');
  };

  const handleBirthDate = () => {
    onClose();
    navigate('/listDob');
  };
  const handleProfileuser = () => {
    onClose(); // Close any modal or dropdown
    navigate('/profile-user'); // Navigate to the profileuser route
  };
  const personalReport = () => {
    onClose(); // Close any modal or dropdown
    navigate('/personalReport'); // Navigate to the profileuser route
  };
  const searchEmployee = () => {
    onClose(); // Close any modal or dropdown
    navigate('/employee-search'); // Navigate to the profileuser route
  };
  const imageSrc = useBreakpointValue({
    base: '/img/kubright.png', // Image for mobile
    md: '/img/logolucasstg.png', // Image for desktop
  });
  const imageSize = useBreakpointValue({
    base: 5, // Size for mobile (10x10)
    md: 50, // Size for larger screens (50x50)
  });
  return (
    <Box>
      {!!detail ? (
        <Box p="0rem">
          <Heading
            p="3rem"
            w="100%"
            bg="#1A1D1F"
            color="#fff"
            fontFamily={'inherit'}
            fontSize={{ base: '20px', md: '26px', lg: '32px' }}

          >
            <Box position="absolute" top="0" left="0" p="1rem">
              <HStack
                spacing="0.5rem"
                onClick={() => navigate('/newsmessage')}
                cursor="pointer"
                w="fit-content"
                _hover={{ color: '#ddd' }}
              >
                <Text fontWeight="normal">
                  <IconButton
                    aria-label="Custom Left Chevron"
                    bg={'transparent'}
                    _hover={{ bg: 'transparent' }}
                    icon={
                      <Image
                        src={imageSrc}
                        alt="Responsive Image"
                        width={imageSize} 
                        height={imageSize} 
                      />
                    }
                  />
                </Text>
                <Text>Profile</Text>
              </HStack>
            </Box>

          </Heading>

          <Center w="100%" mt="-2rem" position="relative">
            <HStack
              w={['19.5rem', '25rem', '30rem', '30rem', '35rem', '35rem']}
              bg="#fff"
              borderRadius="15px"
              p="1rem"
              spacing={['1rem', '2rem', '2rem', '2rem', '2rem', '2rem']}
              boxShadow="0px 4px 4px 0px rgba(0, 0, 0, 0.05)"
              position="relative"
            >
              <Box position="relative" w="fit-content" m="auto">
                <Box
                  w={['5.5rem', '6rem', '7rem', '7.5rem', '7.5rem', '7.5rem']}
                  h={['5.5rem', '6rem', '7rem', '7.5rem', '7.5rem', '7.5rem']}
                  borderRadius={'50%'}
                  border="1px solid #eee"
                  display="flex"
                  justifyContent={'center'}
                  alignItems={'center'}
                  overflow={'hidden'}
                  m="auto"
                >
                  {isUpdateProfile ? (
                    <Spinner />
                  ) : (
                    <Image
                      src={detail?.profileImage ? detail.profileImage : ''}
                      fallbackSrc="/img/user-1.jpg"
                    />
                  )}
                </Box>

                <label htmlFor="profileImage">
                  <Text
                    position="absolute"
                    bottom="0"
                    right="0"
                    border="1px solid "
                    w="fit-content"
                    p={[
                      '0.3rem',
                      '0.3rem',
                      '0.35rem',
                      '0.4rem',
                      '0.4rem',
                      '0.4rem',
                    ]}
                    borderRadius={'50%'}
                    cursor="pointer"
                    _hover={{ bg: '#eee' }}
                    _active={{ bg: '#aaa' }}
                    bg="#1A1D1F"
                    color="white"
                    padding="0.5rem"
                    fontSize={['16px', '16px', '18px', '18px', '18px', '20px']}
                  >
                    <AiOutlineCamera />
                  </Text>
                </label>

                <Input
                  type="file"
                  display="none"
                  accept="image/*"
                  id="profileImage"
                  onInput={async (e) => {
                    const file = e.currentTarget.files![0];
                    if (file) {
                      await uploadBytes(
                        ref(storage, 'ImageProfile/' + file.name),
                        file,
                      ).then((snapshot) => {
                        getDownloadURL(snapshot.ref).then(async (res) => {
                          const profileUp = {
                            profileImage: res,
                          };
                          try {
                            setIsUpdateProfile(true);
                            await updateDoc(
                              doc(db, 'Profile', User.userDetail?.uid),
                              profileUp,
                            );

                            const reader = new FileReader();
                            reader.onload = async (e) => {
                              if (e.target!.result) {
                                const fileStr = e.target!.result as string;

                                const update = {
                                  ...User?.userDetail,
                                  profileImage: fileStr,
                                };
                                User?.setUser(update);
                                setIsUpdateProfile(false);
                              }
                            };
                            reader.readAsDataURL(file);
                          } catch (e) {
                            console.error(e);
                          }
                        });
                      });
                    }
                  }}
                />
              </Box>

              <Center w="100%" alignItems="start" flexDirection="column">
                <Text>{detail?.nickname ? detail?.nickname : ''}</Text>
                <Text color="#646464" mt="-0.25rem" w="full">
                  {detail?.email ? detail?.email : ''}
                </Text>
              </Center>
              {/* <Box
                position="absolute"
                bottom="1rem"
                right="1rem"
                cursor="pointer"
                display="flex"
                flexDirection="column"
                justifyContent="flex-end"
                onClick={handleProfileuser}
                p={2}
              >
                <Box color="#FE4646" fontSize="20px">
                  <IoSettings />
                </Box>
              </Box> */}
            </HStack>
          </Center>

          <Center w="100%">
            <Box
              w={['19rem', '25rem', '30rem', '30rem', '35rem', '35rem']}
              pb="2rem"
            >
              <Box mt={4}>
                <SimpleGrid columns={2} spacing={4} mt="2rem">
                  {User?.userDetail?.role === 'Admin' ? (
                    [
                      { onClick: handleMessage, imgSrc: '/img/icon/Vector.png', text: 'เพิ่มประชาสัมพันธ์' },
                      { onClick: handleEditNews, imgSrc: '/img/icon/Vector.png', text: 'จัดการข้อมูลประชาสัมพันธ์' },
                      { onClick: handleLeave, imgSrc: '/img/icon/123.png', text: 'การลาทั้งหมด' },
                      { onClick: personalReport, imgSrc: '/img/icon/Group1.png', text: 'รายงานการลาของฉัน' },
                      { onClick: handleEmployee, imgSrc: '/img/icon/Group2.png', text: 'รายชื่อพนักงาน' },
                      { onClick: handleBirthDate, imgSrc: '/img/icon/Group3.png', text: 'HBD พนักงาน' },
                      { onClick: handleProfileuser, imgSrc: '/img/icon/Group4.png', text: 'โปรไฟล์' },
                      { onClick: searchEmployee, imgSrc: '/img/icon/Group5.png', text: 'ค้นหาพนักงาน' },
                    ].map((item, index) => (
                      <Box
                        key={index}
                        textAlign="center"
                        py="1.5rem"
                        borderRadius="15px"
                        boxShadow="0px 4px 4px 0px rgba(0, 0, 0.15, 0.15)"
                        cursor="pointer"
                        onClick={item.onClick}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                      >
                        <Image
                          src={item.imgSrc}
                          boxSize="2.5rem"
                          bg={'rgba(252, 10, 24, 0.25)'}
                          color="white"
                          borderRadius="20%"
                          padding="0.5rem"
                        />
                        <Text mt="0.5rem">{item.text}</Text>
                      </Box>
                    ))
                  ) : User?.userDetail?.role === 'Manager' ? (
                    [
                      { onClick: handleLeave, imgSrc: '/img/icon/iconleave.png', text: 'การลาในแผนก' },
                      { onClick: personalReport, imgSrc: '/img/icon/iconprofiles.png', text: 'รายงานการลาของฉัน' },
                      { onClick: handleEmployee, imgSrc: '/img/icon/iconlistpro.png', text: 'รายชื่อพนักงานในแผนก' },
                      { onClick: handleBirthDate, imgSrc: '/img/icon/iconhbd.png', text: 'HBD พนักงาน' },
                      { onClick: handleProfileuser, imgSrc: '/img/icon/iconprofiles.png', text: 'โปรไฟล์' },
                    ].map((item, index) => (
                      <Box
                        key={index}
                        textAlign="center"
                        py="1.5rem"
                        borderRadius="15px"
                        boxShadow="0px 4px 4px 0px rgba(0, 0, 0, 0.05)"
                        cursor="pointer"
                        onClick={item.onClick}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                      >
                        <Image
                          src={item.imgSrc}
                          boxSize="2.5rem"
                          bg={'#1A1D1F'}
                          color="white"
                          borderRadius="20%"
                          padding="0.5rem"
                        />
                        <Text mt="0.5rem">{item.text}</Text>
                      </Box>
                    ))
                  ) : (
                    [
                      { onClick: personalReport, imgSrc: '/img/icon/Group1.png', text: 'รายงานการลาของฉัน' },
                      { onClick: handleBirthDate, imgSrc: '/img/icon/Group3.png', text: 'HBD พนักงาน' },
                      { onClick: handleProfileuser, imgSrc: '/img/icon/Group4.png', text: 'โปรไฟล์' },
                      { onClick: searchEmployee, imgSrc: '/img/icon/Group5.png', text: 'ค้นหาพนักงาน' },
                    ].map((item, index) => (
                      <Box
                        key={index}
                        textAlign="center"
                        py="1.5rem"
                        borderRadius="15px"
                        boxShadow="0px 4px 4px 0px rgba(0, 0, 0, 0.05)"
                        cursor="pointer"
                        onClick={item.onClick}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                      >
                        <Image
                          src={item.imgSrc}
                          boxSize="2.5rem"
                          bg={'rgba(252, 10, 24, 0.25)'}
                          color="white"
                          borderRadius="20%"
                          padding="0.5rem"
                        />
                        <Text mt="0.5rem">{item.text}</Text>
                      </Box>
                    ))
                  )}
                </SimpleGrid>
              </Box>

              <Center w="100%" py="1.5rem">
                <ModalLogout User={User} />
              </Center>
            </Box>
          </Center>
        </Box>
      ) : (
        <VStack
          align={'center'}
          justifyContent={'center'}
          minH={'100vh'}
          bg={'#FC0A18'}
        >
          <VStack spacing="2rem" flexDirection="column">
            <Image w="20rem" h="20rem" src="/img/Subtract.png" />
            <Box>
              <div className="loader">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            </Box>
            <Center mt="4rem" className="loader"></Center>
          </VStack>
        </VStack>
      )}
    </Box>
  );
};

export default Profile;

interface EditDetail {
  UserContext: UserContextType;
  detail: Employee;
  isEdit: (state: boolean) => any;
}

type LeaveWithId = {
  id: string;
  data: Leave;
};

const PersonEditForm: React.FC<EditDetail> = (props) => {
  const { handleSubmit, control, reset } = useForm();
  const detail = props.detail;
  const User = props.UserContext;
  const [isUpdating, setIsUpdating] = useState(false);
  const toast = useToast();

  const onSubmit = async (d: any) => {
    setIsUpdating(true);
    const input = { ...d };
    for (const key in input) {
      if (input[key] === '') {
        delete input[key];
      }
    }
    const update: Employee = {
      ...detail,
      ...input,
      updatedAt: new Date(),
    };
    const userDoc = doc(db, 'Profile', User?.userDetail?.uid);
    await setDoc(userDoc, update)
      .then(() => {
        User?.setUser(update);
        if (
          detail.fname !== input.fname ||
          detail.lname !== input.lname ||
          detail.nickname !== input.nickname
        ) {
          updateLeaves(update.fname, update.lname, update.nickname);
        }
        toast({
          title: 'อัพเดทสำเร็จ',
          status: 'success',
          duration: 1500,
          position: 'top',
        });
      })
      .catch(() => {
        toast({
          title: 'อัพเดทไม่สำเร็จ',
          status: 'error',
          duration: 1500,
          position: 'top',
        });
      });
    props.isEdit(false);
    setIsUpdating(false);
  };

  const updateLeaves = async (fname: string, lname: string, nname: string) => {
    const leaveCol = collection(db, 'Document');
    const q = query(leaveCol, where('eid', '==', User?.userDetail?.eid));
    const allLeave: LeaveWithId[] = [];
    await getDocs(q).then((all) => {
      all.docs.forEach((i) => {
        const lwid: LeaveWithId = { id: i.id, data: i.data() as Leave };
        allLeave.push(lwid);
      });
    });

    allLeave.forEach((i) => {
      i.data.name = fname + ' ' + lname;
      i.data.nickname = nname;
    });

    allLeave.map(async (i) => {
      await setDoc(doc(db, 'Document', i.id), i.data);
    });
  };

  return (
    <Box>
      <form onSubmit={handleSubmit(onSubmit)}>
        <HStack flexDir={['column', 'row']}>
          <Controller
            name="fname"
            control={control}
            defaultValue={detail.fname}
            render={({ field }) => (
              <FormControl>
                <FormLabel>ชื่อ</FormLabel>
                <Input h="3rem" type="text" {...field} borderRadius="10px" />
              </FormControl>
            )}
          />
          <Controller
            name="lname"
            control={control}
            defaultValue={detail.lname}
            render={({ field }) => (
              <FormControl>
                <FormLabel>นามสกุล</FormLabel>
                <Input h="3rem" type="text" {...field} borderRadius="10px" />
              </FormControl>
            )}
          />
          <Controller
            name="nickname"
            control={control}
            defaultValue={detail.nickname}
            render={({ field }) => (
              <FormControl>
                <FormLabel>ชื่อเล่น</FormLabel>
                <Input h="3rem" type="text" {...field} borderRadius="10px" />
              </FormControl>
            )}
          />
        </HStack>

        <Controller
          name="dob"
          control={control}
          defaultValue={
            detail.dob ? moment(detail.dob).format('YYYY-MM-DD') : ''
          }
          render={({ field }) => (
            <FormControl pt="0.5rem">
              <FormLabel>วันเกิด</FormLabel>
              <Input h="3rem" type="date" {...field} borderRadius="10px" />
            </FormControl>
          )}
        />
        <Controller
          name="ssid"
          control={control}
          defaultValue={detail.ssid || ''}
          render={({ field }) => (
            <FormControl isRequired={Boolean(detail.ssid)} pt="0.5rem">
              <FormLabel>หมายเลขบัตรประจำตัวประชาชน</FormLabel>
              <Input
                h="3rem"
                type="text"
                {...field}
                maxLength={13}
                minLength={13}
                borderRadius="10px"
              />
            </FormControl>
          )}
        />
        <Flex w="100%" m="auto" my="1rem" justify="center">
          <Button
            _active={{ opacity: 0.8 }}
            w="100%"
            onClick={() => {
              reset();
              props.isEdit(false);
            }}
            mr="1rem"
            colorScheme="gray"
            borderRadius="10px"
          >
            ยกเลิก
          </Button>
          <Button
            type="submit"
            isLoading={isUpdating}
            w="100%"
            color="#fff"
            bg="#1A1D1F"
            _hover={{
              opacity: 0.8,
              color: '#fff',
              bg: 'red',
            }}
            _active={{
              opacity: 0.8,
              color: '#fff',
              bg: 'red',
            }}
            borderRadius="10px"
          >
            บันทึก
          </Button>
        </Flex>
      </form>
    </Box>
  );
};
const WorkEditForm: React.FC<EditDetail> = (props) => {
  const { handleSubmit, control } = useForm();
  const detail = props.detail;
  // const User = props.UserContext;

  const [isUpdating, setIsUpdating] = useState(false);

  const onSubmit = () => {
    setIsUpdating(true);
    setIsUpdating(false);
  };

  return (
    <Box>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="department"
          defaultValue={detail.department}
          control={control}
          render={({ field }) => (
            <FormControl>
              <FormLabel>แผนก</FormLabel>
              <Input h="3rem" type="text" {...field} borderRadius="10px" />
            </FormControl>
          )}
        />
        <Controller
          name="position"
          defaultValue={detail.position}
          control={control}
          render={({ field }) => (
            <FormControl>
              <FormLabel>ตำแหน่ง</FormLabel>
              <Input h="3rem" type="text" {...field} borderRadius="10px" />
            </FormControl>
          )}
        />
        <Flex w="fit-content" m="auto" my="1rem">
          <Button
            _active={{ opacity: 0.8 }}
            w="5rem"
            mr="68px"
            colorScheme="red"
            onClick={() => {
              props.isEdit(false);
            }}
            borderRadius="10px"
          >
            ยกเลิก
          </Button>
          <Button
            _active={{ opacity: 0.8 }}
            type="submit"
            w="5rem"
            colorScheme="green"
            isLoading={isUpdating}
            borderRadius="10px"
          >
            เปลี่ยน
          </Button>
        </Flex>
      </form>
    </Box>
  );
};

const ContactEditForm: React.FC<EditDetail> = (props) => {
  const toast = useToast();

  const detail = props.detail;
  const User = props.UserContext;
  const { handleSubmit, control, reset } = useForm();
  const [isLoading, setIsLoading] = useState(false);

  type Contact = {
    phone: string;
    line: string;
    address: string;
    emailContact: string;
  };

  const onSubmit = async (d: any) => {
    const input: Contact = d as Contact;
    const profileDoc = doc(db, 'Profile', User?.userDetail?.uid);

    const update: Employee = {
      ...detail,
      ...input,
      updatedAt: new Date().toString(),
    };

    setIsLoading(true);
    await setDoc(profileDoc, update)
      .then(() => {
        User?.setUser(update);
        toast({
          title: 'อัพเดทสำเร็จ',
          status: 'success',
          duration: 1500,
          position: 'top',
          isClosable: true,
        });
        props.isEdit(false);
      })
      .catch(() => {
        toast({
          title: 'อัพเดทไม่สำเร็จ',
          status: 'error',
          duration: 1500,
          position: 'top',
          isClosable: true,
        });
      });
    setIsLoading(false);
  };

  return (
    <Box>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="address"
          defaultValue={detail.address || ''}
          control={control}
          render={({ field }) => (
            <FormControl>
              <FormLabel>ที่อยู่</FormLabel>
              <Textarea {...field} borderRadius="10px" maxH="30rem" />
            </FormControl>
          )}
        />
        <HStack
          flexDir={['column', 'column', 'row', 'row', 'row', 'row']}
          pt="0.5rem"
        >
          <Controller
            name="phone"
            defaultValue={detail.phone || ''}
            control={control}
            render={({ field }) => (
              <FormControl>
                <FormLabel>เบอร์โทร</FormLabel>
                <Input h="3rem" type="phone" {...field} borderRadius="10px" />
              </FormControl>
            )}
          />
          <Controller
            name="line"
            defaultValue={detail.line || ''}
            control={control}
            render={({ field }) => (
              <FormControl>
                <FormLabel>Line</FormLabel>
                <Input h="3rem" type="text" {...field} borderRadius="10px" />
              </FormControl>
            )}
          />
          <Controller
            name="emailContact"
            defaultValue={detail.emailContact || ''}
            control={control}
            render={({ field }) => (
              <FormControl>
                <FormLabel>Email (สำหรับติดต่อ)</FormLabel>
                <Input h="3rem" type="text" {...field} borderRadius="10px" />
              </FormControl>
            )}
          />
        </HStack>
        <Flex w="100%" m="auto" my="1rem" justify="center">
          <Button
            _active={{ opacity: 0.8 }}
            w="100%"
            onClick={() => {
              reset();
              props.isEdit(false);
            }}
            mr="1rem"
            colorScheme="gray"
            borderRadius="10px"
          >
            ยกเลิก
          </Button>
          <Button
            _hover={{
              opacity: 0.8,
              color: '#fff',
              bg: 'red',
            }}
            _active={{
              opacity: 0.8,
              color: '#fff',
              bg: 'red',
            }}
            type="submit"
            w="100%"
            color="#fff"
            bg="#1A1D1F"
            isLoading={isLoading}
            borderRadius="10px"
          >
            บันทึก
          </Button>
        </Flex>
      </form>
    </Box>
  );
};

type PwPart = { oldp: string; newp1: string; newp2: string };

const PwChangeForm: React.FC<{ isEdit: (state: boolean) => any }> = (props) => {
  const { handleSubmit, control, watch, reset } = useForm();
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  const onSubmit = async (d: any) => {
    const input: PwPart = d as PwPart;
    setIsLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
    await signInWithEmailAndPassword(auth, auth.currentUser?.email!, input.oldp)
      .then(async () => {
        const user = auth.currentUser;
        await updatePassword(user!, input.newp1)
          .then(() => {
            toast({
              title: 'เปลี่ยนรหัสสำเร็จ',
              status: 'success',
              position: 'top',
              duration: 3000,
            });
            props.isEdit(false);
          })
          .catch(() => {
            toast({
              title: 'เปลี่ยนรหัสล้มเหลว',
              description:
                'กรุณา log in เข้าสู่ระบบใหม่อีกครั้งก่อนทำการเปลี่ยนรหัสผ่าน',
              status: 'error',
              position: 'top',
              duration: 3000,
            });
          });
      })
      .catch(() => {
        toast({
          title: 'รหัสผ่านเดิมไม่ถูกต้อง',
          status: 'error',
          position: 'top',
          duration: 3000,
        });
      });
    setIsLoading(false);
  };

  const npw1 = watch('newp1') || '';
  const npw2 = watch('newp2') || '';

  return (
    <Box>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="oldp"
          defaultValue={''}
          control={control}
          render={({ field }) => (
            <FormControl isRequired pt="1rem">
              <FormLabel>รหัสผ่านเก่า</FormLabel>
              <Input
                h="3rem"
                type={visible ? 'text' : 'password'}
                {...field}
                borderRadius="10px"
              />
            </FormControl>
          )}
        />
        <Controller
          name="newp1"
          defaultValue={''}
          control={control}
          render={({ field }) => (
            <FormControl isRequired pt="0.5rem">
              <FormLabel>รหัสผ่านใหม่</FormLabel>
              <Input
                h="3rem"
                type={visible ? 'text' : 'password'}
                {...field}
                minLength={6}
                borderRadius="10px"
              />
            </FormControl>
          )}
        />
        <Controller
          name="newp2"
          defaultValue={''}
          control={control}
          render={({ field }) => (
            <FormControl isRequired pt="0.5rem">
              <FormLabel>ยืนยันรหัสผ่านใหม่</FormLabel>
              <Input
                h="3rem"
                type={visible ? 'text' : 'password'}
                {...field}
                minLength={6}
                borderRadius="10px"
              />
            </FormControl>
          )}
        />
        {npw1 !== npw2 && <Text color="red">รหัสผ่านใหม่ไม่ตรงกัน</Text>}

        <Checkbox
          defaultChecked={false}
          onChange={(e) => setVisible(e.currentTarget.checked)}
          children={<Text>แสดงรหัสผ่าน</Text>}
        />
        <Flex w="100%" m="auto" my="1rem" justify="center">
          <Button
            _active={{ opacity: 0.8 }}
            w="100%"
            onClick={() => {
              reset();
              props.isEdit(false);
            }}
            mr="1rem"
            colorScheme="gray"
            borderRadius="10px"
          >
            ยกเลิก
          </Button>
          <Button
            _active={{
              opacity: 0.8,
              color: '#fff',
              bg: 'red',
            }}
            _hover={{
              opacity: 0.8,
              color: '#fff',
              bg: 'red',
            }}
            type="submit"
            w="100%"
            bg="#1A1D1F"
            isDisabled={npw1 !== npw2 || npw1 === '' || npw2 === ''}
            isLoading={isLoading}
            borderRadius="10px"
            color="#fff"
          >
            เปลี่ยน
          </Button>
        </Flex>
      </form>
    </Box>
  );
};