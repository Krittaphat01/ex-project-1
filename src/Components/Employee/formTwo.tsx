/* eslint-disable @typescript-eslint/no-explicit-any */
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import {
  Button,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  GridItem,
  HStack,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  useToast,
} from '@chakra-ui/react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {  functions, db } from '../../Config/config-db'; 
import { setDoc, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';

type FormTwoProps = {
  formOneData: any;
  goToPrevious: VoidFunction;
  createUser: (data: any) => Promise<void>;
  isLoading: boolean;
  email: string;
  password: string;
};
function FormTwo({ formOneData, goToPrevious, isLoading }: FormTwoProps) {
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm();
  const [show, setShow] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const createUser = async (formData: any) => {
    try {
      const userData = {
        formOneData,
        formTwoData: {
          email: formData.account,
          password: formData.password,
        },
      };
  
      const createUserCallable = httpsCallable(functions, 'createUser');
      const result = await createUserCallable(userData);
  
      const data = result.data as {
        success: boolean;
        message?: string;
        uid?: string;
        email?: string;
      };
  
      if (data.success && data.uid && data.email) {
        // ตัวอย่างส่งเข้า Firestore
        await setDoc(doc(db, 'Users', data.uid), {
          email: data.email,
          uid: data.uid,
          createdAt: new Date(),
          ...formOneData // หรือข้อมูลอื่นๆ
        });
  
        toast({
          title: 'User created successfully!',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
  
        navigate('/newsmessage');
      } else {
        throw new Error(data.message || 'Failed to create user');
      }
    } catch (error: any) {
      toast({
        title: 'Failed to create user',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };
  

  return (
    <form onSubmit={handleSubmit(createUser)}>
      <Grid
        templateColumns={{ md: 'repeat(1,1fr)', lg: 'repeat(2,1fr)' }}
        gap={3}
        pt="1rem"
      >
        <GridItem>
          <Controller
            name={'account'}
            control={control}
            defaultValue=""
            rules={{ required: 'Email is required' }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>Email</Text>
                    <Text color="red">*</Text>
                  </Flex>
                </FormLabel>
                <Input
                  className="email"
                  h="2.5rem"
                  value={value}
                  onChange={onChange}
                  borderRadius="10px"
                />
                {errors[name] && (
                  <Text color="red.500">
                    {errors[name]?.message?.toString()}
                  </Text>
                )}
              </FormControl>
            )}
          />
        </GridItem>
        <GridItem>
          <Controller
            name={'password'}
            control={control}
            defaultValue=""
            rules={{
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters long',
              },
            }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>Password</Text>
                    <Text color="red">*</Text>
                  </Flex>
                </FormLabel>
                <InputGroup>
                  <InputRightElement
                    cursor="pointer"
                    onClick={() => setShow(!show)}
                  >
                    {show ? <ViewIcon /> : <ViewOffIcon />}
                  </InputRightElement>
                  <Input
                    className="password"
                    h="2.5rem"
                    type={show ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    borderRadius="10px"
                  />
                </InputGroup>
                {errors[name] && (
                  <Text color="red.500">
                    {errors[name]?.message?.toString()}
                  </Text>
                )}
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>
      <HStack my={5} justifyContent="center" w="100%">
        <Button
          _active={{ opacity: 0.8 }}
          borderRadius="10px"
          bg="gray.100"
          _hover={{ opacity: 0.8 }}
          onClick={goToPrevious}
          w="100%"
          mr="1rem"
          h="3.5rem"
        >
          ย้อนกลับ
        </Button>
        <Button
          _active={{ opacity: 0.8 }}
          h="3.5rem"
          type="submit"
          borderRadius="10px"
          color="#fff"
          bg="#1A1D1F"
          _hover={{ opacity: 0.8 }}
          w="100%"
          isLoading={isLoading}
          className="createAccount"
        >
          สร้างบัญชี
        </Button>
      </HStack>
    </form>
  );
}

export default FormTwo;