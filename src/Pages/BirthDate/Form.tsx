/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Button,
  Container,
  Flex,
  Image,
  FormControl,
  FormLabel,
  HStack,
  Heading,
  IconButton,
  Spinner,
  Text,
  Textarea,
  useMediaQuery,
  useToast,
} from '@chakra-ui/react';
import { addDoc, collection } from 'firebase/firestore';
import { Controller, useForm } from 'react-hook-form';
import { db } from '../../Config/config-db';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Form({ userDetail }: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const toast = useToast();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const recieperDetail = location.state.item;

  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');

  // functions //
  const getWord = () => {
    setIsFetching(false);
  };
  const submitForm = (data: any) => {
    setIsLoading(true);
    addDoc(collection(db, 'Notification'), {
      word: data?.word ?? '',
      createdAt: new Date(),
      senderName: userDetail?.nickname ?? '',
      senderId: userDetail?.uid ?? '',
      reciepName: recieperDetail?.nickname ?? '',
      reciepId: recieperDetail?.uid ?? '',
      isRead: true,
    })
      .then(() => {
        toast({
          title: 'เสร็จสิ้น',
          description: 'ส่งข้อความสำเร็จ',
          position: 'top',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        navigate('/newsmessage');
      })
      .catch((e) => {
        toast({
          title: 'เกิดข้อผิดพลาด',
          description: `${e}`,
          position: 'top',
          status: 'error',
          duration: 4000,
          isClosable: true,
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  // useEffect //
  useEffect(() => {
    getWord();
  }, []);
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
          h="5rem"
        >
          <Flex justify="center">
            <Text fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}>
              ฟอร์มอวยพรวันเกิด
            </Text>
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
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
        >
          <HStack
            spacing="0.5rem"
            onClick={() => navigate('/listDob')}
            cursor="pointer"
            w="fit-content"
            _hover={{ color: '#ddd' }}
          >
            <Text>ฟอร์มอวยพรวันเกิด</Text>
          </HStack>
        </Heading>
      )}
      <Container p={5} pb="5rem">
        <form onSubmit={handleSubmit(submitForm)}>
          {!isFetching ? (
            <Controller
              name="word"
              control={control}
              defaultValue={''}
              rules={{ required: true }}
              render={({ field: { value, name, onChange } }) => (
                <FormControl isInvalid={Boolean(errors[name])}>
                  <FormLabel>
                    <Flex>
                      <Text mr={2}>เขียนอวยพรวันเกิดให้กับ</Text>

                      <Text>{recieperDetail.nickname}</Text>
                      <Text color="#1A1D1F" ml="0.5">
                        *
                      </Text>
                    </Flex>
                  </FormLabel>
                  <Textarea
                    className="wordhbd"
                    h="12rem"
                    whiteSpace="pre-line"
                    value={value}
                    borderRadius={'10px'}
                    onChange={onChange}
                  />
                </FormControl>
              )}
            />
          ) : (
            <Flex justifyContent={'center'}>
              <Text>กำลังโหลด...</Text>
              <Spinner />
            </Flex>
          )}
          <HStack justifyContent={'center'} mt={5} gap="1rem">
            <Button
              borderRadius={'10px'}
              colorScheme="gray"
              _hover={{ opacity: 1 }}
              // onClick={() => navigate("/")}
              onClick={() => navigate('/listDob')}
              w="100%"
            >
              ยกเลิก
            </Button>
            <Button
              borderRadius={'10px'}
              bg="#1A1D1F"
              _hover={{ opacity: 1 }}
              color={'#fff'}
              type="submit"
              isLoading={isLoading}
              w="100%"
              className="btn-submit"
            >
              บันทึก
            </Button>
          </HStack>
        </form>
      </Container>
    </Box>
  );
}

export default Form;
