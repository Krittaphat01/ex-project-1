/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { db, auth } from '../../Config/config-db'; // Ensure auth is imported
import { doc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';

function FormTwo({ formOneData, goToPrevious, isLoading }: any) {
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm();
  const [show, setShow] = useState(false);
  const toast = useToast();

  const createUser = async (formData: any) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.account,
        formData.password,
      );
      console.log(userCredential);

      const uid = userCredential.user.uid;

      const combinedData = {
        ...formOneData,
        uid,
        email: formData.account,
        createdAt: new Date(),
      };

      await setDoc(doc(db, 'Profile', uid), combinedData);

      // Display success message
      toast({
        title: 'Account created.',
        description: 'User account has been successfully created and saved.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      // Redirect or do something after successful creation
    } catch (error) {
      console.error('Error creating user: ', error);
      toast({
        title: 'An error occurred.',
        description: 'Unable to create user account.',
        status: 'error',
        duration: 5000,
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
            defaultValue={''}
            rules={{ required: true }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>Email</Text>
                    <Text color={'red'}>*</Text>
                  </Flex>
                </FormLabel>
                <Input
                  h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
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
            name={'password'}
            control={control}
            defaultValue={''}
            rules={{
              required: true,
              minLength: {
                value: 6,
                message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว',
              },
            }}
            render={({ field: { name, value, onChange } }) => (
              <FormControl isInvalid={Boolean(errors[name])}>
                <FormLabel>
                  <Flex>
                    <Text>Password</Text>
                    <Text color={'red'}>*</Text>
                  </Flex>
                </FormLabel>

                <InputGroup>
                  <InputRightElement
                    cursor={'pointer'}
                    onClick={() => setShow(!show)}
                  >
                    {show ? <ViewIcon /> : <ViewOffIcon />}
                  </InputRightElement>
                  <Input
                    h={['3rem', '3rem', '2.5rem', '2.5rem', '2.5rem', '2.5rem']}
                    type={show ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    borderRadius={'10px'}
                  />
                </InputGroup>
              </FormControl>
            )}
          />
        </GridItem>
      </Grid>
      <HStack my={5} justifyContent={'center'} w="100%">
        <Button
          _active={{ opacity: 0.8 }}
          borderRadius={'10px'}
          bg={'gray.100'}
          _hover={{ opacity: 0.8 }}
          onClick={() => goToPrevious()}
          w="100%"
          mr="1rem"
          h="3.5rem"
        >
          หน้าก่อน
        </Button>
        <Button
          _active={{ opacity: 0.8 }}
          h="3.5rem"
          type="submit"
          borderRadius={'10px'}
          color={'#fff'}
          bg="gray"
          _hover={{ opacity: 0.8 }}
          w="100%"
          isLoading={isLoading}
        >
          สร้าง
        </Button>
      </HStack>
    </form>
  );
}

export default FormTwo;
