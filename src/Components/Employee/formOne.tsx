/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Button,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  GridItem,
  HStack,
  Input,
  Select,
  Text,
} from '@chakra-ui/react';

import {
  collection,
  getDocs,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import moment from 'moment';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { db } from '../../Config/config-db';

interface FormData {
  department: string;
  dob: string;
  fname: string;
  line: string;
  lname: string;
  nickname: string;
  phone: string;
  position: string;
  role: string;
  ssid: string;
  eid: string;
  createdAt: Timestamp;
  status: boolean;
}

interface FormOneProps {
  submitData: (data: FormData) => void;
  data?: FormData;
}

function FormOne({ submitData, data }: FormOneProps) {
  const navigate = useNavigate();
  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormData>();

  useEffect(() => {
    if (data) {
      setValue('department', data.department);
      setValue('dob', data.dob);
      setValue('fname', data.fname);
      setValue('line', data.line);
      setValue('lname', data.lname);
      setValue('nickname', data.nickname);
      setValue('phone', data.phone);
      setValue('position', data.position);
      setValue('role', data.role);
      setValue('ssid', data.ssid);
      setValue('eid', data.eid);
    }
  }, [data, setValue]);
  const onSubmit = (formData: FormData) => {
    // ส่งข้อมูล formData ไปยังฟังก์ชัน submitData
    submitData(formData);
  };
  console.log(data);

  const checkIfEidExists = async (eid: string) => {
    try {
      const q = query(
        collection(db, 'Profile'), // Assuming 'employees' is the collection where employee data is stored
        where('eid', '==', eid),
      );
      const querySnapshot = await getDocs(q);

      // If the query returns any documents, the eid already exists
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking for existing eid:', error);
      return false; // If an error occurs, assume the eid doesn't exist to avoid blocking valid entries
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="employee-form">
      <Grid
        pt="1rem"
        templateColumns={{ md: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }}
        gap={3}
      >
        <GridItem>
          <Controller
            name="fname"
            defaultValue={''}
            control={control}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl
                isInvalid={Boolean(errors[name])}
                className="form-control fname"
                isRequired
              >
                <FormLabel>
                  ชื่อพนักงาน
                </FormLabel>
                <Input
                  className="input-fname"
                  value={value}
                  onChange={onChange}
                  borderRadius={'10px'}
                />
              </FormControl>
            )}
          />
        </GridItem>
        <GridItem>
          <Controller
            name="lname"
            defaultValue={''}
            control={control}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl
                isInvalid={Boolean(errors[name])}
                className="form-control lname"
                isRequired
              >
                <FormLabel>
                  นามสกุล 
                </FormLabel>
                <Input
                  className="input-lname"
                  value={value}
                  onChange={onChange}
                  borderRadius={'10px'}
                />
              </FormControl>
            )}
          />
        </GridItem>
        <GridItem>
          <Controller
            name="nickname"
            defaultValue={''}
            control={control}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl
                isInvalid={Boolean(errors[name])}
                className="form-control nickname"
                isRequired
              >
                <FormLabel>
                  ชื่อเล่น 
                </FormLabel>
                <Input
                  className="input-nickname"
                  value={value}
                  onChange={onChange}
                  borderRadius={'10px'}
                />
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>
      <Grid
        templateColumns={{ md: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }}
        gap={3}
        pt="0.5rem"
      >
        <GridItem>
          <Controller
            name="role"
            defaultValue={''}
            control={control}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl
                isInvalid={Boolean(errors[name])}
                className="form-control role"
                isRequired
              >
                <FormLabel>
                  Role 
                </FormLabel>
                <Select
                  placeholder="Select a role" // Add a placeholder here
                  className="select-role"
                  onChange={onChange}
                  value={value}
                  borderRadius={'10px'}
                >
                  <option value={'Admin'}>Admin</option>
                  <option value={'Manager'}>Manager</option>
                  <option value={'Employee'}>Employee</option>
                </Select>
              </FormControl>
            )}
          />
        </GridItem>

        <GridItem>
          <Controller
            name="department"
            defaultValue={''}
            control={control}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl
                isInvalid={Boolean(errors[name])}
                className="form-control department"
                isRequired
              >
                <FormLabel>
                  แผนก 
                </FormLabel>
                <Select
                  placeholder="Select a department" // Add a placeholder here
                  className="select-department"
                  onChange={onChange}
                  value={value}
                  borderRadius={'10px'}
                >
                  <option value={'Administration'}>Administration</option>
                  <option value={'Develop'}>Develop</option>
                  <option value={'Marketing'}>Marketing</option>
                </Select>
              </FormControl>
            )}
          />
        </GridItem>

        <GridItem>
          <Controller
            name="position"
            defaultValue={''}
            control={control}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl
                isInvalid={Boolean(errors[name])}
                className="form-control position"
                isRequired
              >
                <FormLabel>
                  ตำแหน่ง 
                </FormLabel>
                <Input
                  className="input-position"
                  value={value}
                  onChange={onChange}
                  borderRadius="10px"
                />
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>
      <Grid
        templateColumns={{ md: 'repeat(1,1fr)', lg: 'repeat(2,1fr)' }}
        gap={3}
        pt="0.5rem"
      >
        <GridItem>
          <Controller
            name="eid"
            defaultValue={''}
            control={control}
            rules={{
              required: true,
              validate: async (value) => {
                // Call function to check if eid exists in the database
                const eidExists = await checkIfEidExists(value);
                if (eidExists) {
                  return 'รหัสพนักงานนี้มีอยู่ในระบบแล้ว'; // Employee ID already exists in the system
                }
                return true; // Validation passed
              },
            }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl  isInvalid={Boolean(errors[name])}  isRequired>
                <FormLabel >
                   รหัสพนักงาน
                </FormLabel>
                <Input
                  h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
                  value={value}
                  onChange={onChange}
                  borderRadius="10px"
                  className="input-eid"
                />
                {errors[name] && (
                  <Text color="red.500">{errors[name].message}</Text>
                )}
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>
      <Grid
        templateColumns={{ md: 'repeat(1,1fr)', lg: 'repeat(2,1fr)' }}
        gap={3}
        pt="0.5rem"
      >
        <GridItem>
          <Controller
            name="dob"
            defaultValue={''}
            control={control}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>วันเกิด </Text>
                  </Flex>
                </FormLabel>
                <Input
                  h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
                  type="date"
                  value={value}
                  onChange={onChange}
                  max={moment().format('YYYY-MM-DD')}
                  borderRadius="10px"
                />
              </FormControl>
            )}
          />
        </GridItem>
        <GridItem>
          <Controller
            name="ssid"
            defaultValue={''}
            control={control}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>หมายเลขบัตรประชาชน </Text>
                  </Flex>
                </FormLabel>
                <Input
                  h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
                  value={value}
                  onChange={onChange}
                  borderRadius="10px"
                />
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>

      <Grid
        templateColumns={{
          base: 'repeat(1,1fd)',
          md: 'repeat(2,1fr)',
        }}
        gap={3}
        pt="0.5rem"
      >
        <GridItem>
          <Controller
            name="phone"
            defaultValue={''}
            control={control}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>เบอร์โทร </Text>
                  </Flex>
                </FormLabel>
                <Input
                  h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
                  value={value}
                  onChange={onChange}
                  borderRadius="10px"
                />
              </FormControl>
            )}
          />
        </GridItem>
        <GridItem>
          <Controller
            name="line"
            defaultValue={''}
            control={control}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>Line </Text>
                  </Flex>
                </FormLabel>
                <Input
                  h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
                  value={value}
                  onChange={onChange}
                  borderRadius="10px"
                />
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>
      <HStack my={5} justifyContent={'center'} w="100%">
        <Button
          _active={{ opacity: 0.8 }}
          w="100%"
          borderRadius="10px"
          bg={'gray.100'}
          _hover={{ opacity: 0.8 }}
          onClick={() => navigate('/employeeList')}
          mr="1rem"
          h="3.5rem"
        >
          ยกเลิก
        </Button>
        <Button
          _active={{ opacity: 0.8 }}
          type="submit"
          borderRadius="10px"
          color={'#fff'}
          bg="#1A1D1F"
          _hover={{ opacity: 0.8 }}
          w="100%"
          h="3.5rem"
        >
          ถัดไป
        </Button>
      </HStack>
    </form>
  );
}

export default FormOne;
