/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Button,
  Center,
  Flex,
  FormControl,
  HStack,
  Image,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Stack,
  Text,
  useDisclosure,
  useMediaQuery,
  useToast,
} from '@chakra-ui/react';
import { Employee } from '../../Types/Type';
import moment from 'moment';
import { AiOutlineUser } from 'react-icons/ai';
import DeleteEmployee from './DeleteEmployee';
import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../../Context/UserContext';
import { EditIcon } from '@chakra-ui/icons';
import { Controller, useForm } from 'react-hook-form';
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../../Config/config-db';
import DisableAlert from './disableAlert';

interface EmpDetailProps {
  data: Employee;
  text?: string;
  eid?: string;
  leftIcon?: any;
  rightIcon?: any;
  color?: string;
  reload: () => void;
}

const EmployeeDetail: React.FC<EmpDetailProps> = (props) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');

  const [isEdit, setIsEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { handleSubmit, control, setValue } = useForm();
  const User = useContext(UserContext);
  const data = props.data;
  const toast = useToast();

  // functions //

  const editData = async (datas: any) => {
    setIsLoading(true);

    // Check if the eid already exists
    const checkDuplicateEid = async (eid: string) => {
      const eidQuery = query(
        collection(db, 'Profile'),
        where('eid', '==', eid),
      );
      const querySnapshot = await getDocs(eidQuery);
      return !querySnapshot.empty;
    };

    const eidExists = await checkDuplicateEid(datas.eid);

    if (eidExists && datas.eid !== data.eid) {
      toast({
        title: 'ไม่สามารถบันทึกข้อมูล',
        description: 'หมายเลขพนักงานนี้มีอยู่แล้ว',
        status: 'error',
        duration: 4000,
        position: 'top',
        isClosable: true,
      });
      setIsLoading(false);
      return;
    }

    if (data.docId) {
      await updateDoc(doc(db, 'Profile', data.docId), datas)
        .then(() => {
          toast({
            title: 'เสร็จสิ้น',
            description: 'บันทึกข้อมูลสำเร็จ',
            status: 'success',
            duration: 3000,
            position: 'top',
            isClosable: true,
          });
        })
        .catch((e) => {
          toast({
            title: 'เกิดข้อผิดพลาด',
            description: `${e}`,
            status: 'error',
            duration: 4000,
            position: 'top',
            isClosable: true,
          });
        })
        .finally(() => {
          props.reload();
          setIsEdit(false);
          setIsLoading(false);
        });
    }
  };

  // useEffect //

  useEffect(() => {
    if (data) {
      setValue('department', data.department);
      setValue('eid', data.eid);
      setValue('fname', data.fname);
      setValue('lname', data.lname);
      setValue('nickname', data.nickname);
      setValue('position', data.position);
      setValue('address', data.address);
      setValue('phone', data.phone);
      setValue('emailContact', data.emailContact);
      setValue('line', data.line);
      setValue('dob', data.dob);
    }
  }, [data]);

  return (
    <>
      <Box
        display="flex"
        onClick={onOpen}
        w="100%"
        alignItems={'center'}
        justifyContent={[
          'center',
          'center',
          'center',
          'flex-start',
          'flex-start',
          'flex-start',
        ]}
        color={
          props.color
            ? props.color
            : ['red', 'red', 'red', '#000', '#000', '#000']
        }
      >
        {isLargeScreen && <Text mr="0.5rem">{props.leftIcon}</Text>}
        {isSmallScreen && (
          <Text mr="0.25rem">
            <AiOutlineUser />
          </Text>
        )}
        <Text>{props.text ? props.text : 'ข้อมูลพนักงาน'}</Text>
      </Box>
      <Modal isOpen={isOpen} onClose={onClose} size="full">
        <ModalOverlay />
        <ModalContent color={data.status ? '#ccc' : '#000'}>
          <ModalCloseButton color="#fff" />
          <ModalHeader textAlign="center" bg="#1A1D1F" color="#fff">
            ข้อมูลพนักงาน
          </ModalHeader>
          <ModalBody overflow="auto">
            <Flex justifyContent={'flex-end'}>
              <Text
                color={'#fff'}
                bg={!data.status ? '#01B574' : '#1A1D1F'}
                p={1}
                borderRadius={'10px'}
                fontWeight={'bold'}
              >
                {!data.status ? 'Active' : 'Non-Active'}
              </Text>
            </Flex>
            <Box m="auto" w="fit-content">
              <Box
                border="1px solid lightgray"
                display="flex"
                w="40"
                h="150"
                m="auto"
                mb="1rem"
                justifyContent="center"
                alignItems="center"
                overflow="hidden"
                borderRadius="50%"
              >
                <Image
                  src={props.data?.profileImage}
                  fallbackSrc="/img/user-1.jpg"
                />
              </Box>
            </Box>
            {!isEdit ? (
              <Center>
                <Stack mb="1rem">
                  <HStack alignItems={'center'} justifyContent={'flex-end'}>
                    <Text w={'9rem'}></Text>
                    <Flex
                      w={'4rem'}
                      onClick={() => setIsEdit(true)}
                      cursor={'pointer'}
                      alignItems={'center'}
                      className="edit"
                    >
                      <EditIcon />
                      <Text mx={1}>แก้ไข</Text>
                    </Flex>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">หมายเลขพนักงาน</Text>
                    <Text>:</Text>
                    <Text w="10rem">{props.data?.eid}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">ชื่อ - นามสกุล</Text>
                    <Text>:</Text>
                    <Text w="10rem">
                      {props.data?.fname} {props.data?.lname}
                    </Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">ชื่อเล่น</Text>
                    <Text w="10rem">: {props.data?.nickname}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">แผนก</Text>
                    <Text w="10rem">: {props.data?.department}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">ตำแหน่ง</Text>
                    <Text w="10rem">: {props.data?.position}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text whiteSpace="pre-line" w="9rem">
                      ที่อยู่
                    </Text>
                    <Text w="10rem">: {props.data?.address || '-'}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">หมายเลขโทรศัพท์</Text>
                    <Text>:</Text>
                    <Link href={`tel:${props.data?.phone}`}>
                      <Text w="10rem" color="red" opacity="0.7">
                        {props.data?.phone || '-'}
                      </Text>
                    </Link>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">Email</Text>
                    <Text w="10rem">: {props.data?.emailContact || '-'}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">LineID</Text>
                    <Text w="10rem">: {props.data?.line || '-'}</Text>
                  </HStack>
                  <HStack alignItems={'flex-start'}>
                    <Text w="9rem">วันเกิด</Text>
                    <Text w="10rem">
                      : {props.data?.dob ? DoBdateFormat(props.data.dob) : '-'}
                    </Text>
                  </HStack>
                </Stack>
              </Center>
            ) : (
              <Center>
                <form onSubmit={handleSubmit(editData)}>
                  <Stack mb="1rem">
                    <HStack alignItems={'center'}>
                      <Text w="9rem">หมายเลขพนักงาน</Text>
                      <Text>:</Text>
                      <Controller
                        name="eid"
                        control={control}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="ssid"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">ชื่อ*</Text>
                      <Text>:</Text>
                      <Controller
                        name="fname"
                        control={control}
                        rules={{ required: true }}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="name"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">นามสกุล*</Text>
                      <Text>:</Text>
                      <Controller
                        name="lname"
                        control={control}
                        rules={{ required: true }}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="lname"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">ชื่อเล่น*</Text>
                      <Text>:</Text>
                      <Controller
                        name="nickname"
                        control={control}
                        rules={{ required: true }}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="nickname"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">แผนก*</Text>
                      <Text>:</Text>
                      <Controller
                        name="department"
                        control={control}
                        rules={{ required: true }}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Select
                              value={value}
                              onChange={onChange}
                              className="department"
                            >
                              <option value="Develop">Develop</option>
                              <option value="Marketing">Marketing</option>
                            </Select>
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">ตำแหน่ง*</Text>
                      <Text>:</Text>
                      <Controller
                        name="position"
                        control={control}
                        rules={{ required: true }}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="position"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text whiteSpace="pre-line" w="9rem">
                        ที่อยู่
                      </Text>
                      <Text>:</Text>
                      <Controller
                        name="address"
                        control={control}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="address"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">หมายเลขโทรศัพท์</Text>
                      <Text>:</Text>
                      <Controller
                        name="phone"
                        control={control}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="phone"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">Email Contact</Text>
                      <Text>:</Text>
                      <Controller
                        name="emailContact"
                        control={control}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="emailcontact"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">LineID</Text>
                      <Text>:</Text>
                      <Controller
                        name="line"
                        control={control}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              value={value}
                              onChange={onChange}
                              className="lineid"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack alignItems={'center'}>
                      <Text w="9rem">วันเกิด</Text>
                      <Text>:</Text>
                      <Controller
                        name="dob"
                        control={control}
                        defaultValue={''}
                        render={({ field: { value, onChange } }) => (
                          <FormControl w={'10rem'}>
                            <Input
                              type="date"
                              value={value}
                              onChange={onChange}
                              className="dob"
                            />
                          </FormControl>
                        )}
                      />
                    </HStack>
                    <HStack justifyContent={'center'} w="100%" pt="1rem">
                      <Button
                        borderRadius="10px"
                        colorScheme="gray"
                        _hover={{ opacity: 1 }}
                        onClick={() => setIsEdit(false)}
                        w="100%"
                      >
                        ยกเลิก
                      </Button>
                      <Button
                        borderRadius="10px"
                        bg="#1A1D1F"
                        color="#fff"
                        type="submit"
                        _hover={{ opacity: 1 }}
                        isLoading={isLoading}
                        w="100%"
                        className="submitmember"
                      >
                        บันทึก
                      </Button>
                    </HStack>
                  </Stack>
                </form>
              </Center>
            )}
          </ModalBody>
          {!isEdit && (
            <ModalFooter>
              <Flex
                flexDirection={'column'}
                alignItems={'center'}
                justifyContent={'center'}
                w={'100%'}
              >
                {props.data.eid !== User.userDetail.eid && (
                  <DisableAlert data={data} reload={props.reload} />
                )}
                {props.data.eid !== User.userDetail.eid && (
                  <DeleteEmployee data={data} reload={props.reload} />
                )}
              </Flex>
            </ModalFooter>
          )}
        </ModalContent>
      </Modal>
    </>
  );
};

export default EmployeeDetail;

const DoBdateFormat = (date: string) => {
  return moment(new Date(date)).format('DD/MM/YYYY');
};
