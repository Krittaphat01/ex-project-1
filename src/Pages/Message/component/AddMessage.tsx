/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Button,
  Flex,
  FormControl,
  Grid,
  Heading,
  IconButton,
  Image,
  Input,
  Text,
  Textarea,
  VStack,
  useMediaQuery,
  useToast,
} from '@chakra-ui/react';
import { collection, doc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import moment from 'moment';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { MdCancel, MdUpload } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { db, storage } from '../../../Config/config-db';
import { MessageValue } from '../../../Types/Type';
import { getAuth } from 'firebase/auth'; // import auth
import { v4 as uuidv4 } from 'uuid'; // สำหรับสร้าง UUID

const AddMessage = () => {
  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<MessageValue>();
  const [addImg, setAddImg] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const [cImage, setCImage] = useState<any>();
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const auth = getAuth(); // ใช้งาน firebase auth
  const currentUser = auth.currentUser; // ดึงข้อมูลผู้ใช้ปัจจุบัน
  const [showMainButton, setShowMainButton] = useState(true);


  const handleClick = () => {
    setShowMainButton(false);
  };

  const onSubmit = async (data: MessageValue) => {
    if (!currentUser) {
      toast({
        title: 'กรุณาเข้าสู่ระบบก่อน',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
      return;
    }

    setIsLoading(true);

    try {
      // สร้างชื่อไฟล์ใหม่ด้วย UUID หรือ Timestamp
      const uniqueFileName = `${Date.now()}_${uuidv4()}_${cImage.name}`;
  
      // อัปโหลดรูปภาพไปยัง Firebase Storage ด้วยชื่อไฟล์ใหม่
      const imageSnap = await uploadBytes(
        ref(storage, `ImagesMessage/${uniqueFileName}`),
        cImage
      );
      const imageUrl = await getDownloadURL(imageSnap.ref);

      const newMessageData: MessageValue = {
        section: data.section,
        title: data.title,
        detail: data.detail,
        refImg: imageUrl,
        createdAt: new Date(),
        create: Date.now(),
        status: true,
        isRead: false,
        uid: currentUser.uid,
      };

      // บันทึกข้อมูลเพียงครั้งเดียวในคอลเลกชัน NewsMessage
      await setDoc(doc(collection(db, 'NewsMessage')), newMessageData);

      toast({
        title: 'เพิ่มประชาสัมพันธ์สำเร็จ',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });

      navigate('/newsmessage');
      reset();
    } catch (error) {
      console.error('Error adding document: ', error);
      toast({
        title: 'เพิ่มไม่สำเร็จ',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const uploadFile = (e: any) => {
    const files = e.target.files;
    setCImage(files[0]);

    const temp = addImg;
    const promises: Promise<any>[] = [];

    for (let i = 0; i < files.length; i++) {
      const reader = new FileReader();
      const promise = new Promise((resolve) => {
        reader.onload = (e: any) => {
          resolve(e.target.result);
        };
      });
      reader.readAsDataURL(files[i]);
      promises.push(promise);
    }

    Promise.all(promises).then((results) => {
      setAddImg([...temp, ...results]);
    });
  };

  const removeFile = (index: number) => {
    setAddImg(addImg.filter((i) => i !== addImg[index]));
  };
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
              เพิ่มประชาสัมพันธ์
            </Text>
          </Flex>
        </Box>
      )}
      {isLargeScreen && (
        <Box>
          <Heading
            fontFamily={'inherit'}
            fontSize={{ base: '20px', md: '26px', lg: '32px' }}
            textAlign="center"
            bg="#1A1D1F"
            color="white"
            h="6rem"
            display={'flex'}
            justifyContent={'center'}
            alignItems={'center'}
          >
            <Text onClick={() => navigate('/newsmessage')} cursor="pointer">
              เพิ่มประชาสัมพันธ์
            </Text>
          </Heading>
        </Box>
      )}
      <form>
        <Box
          p="2rem"
          pb={['5rem', '5rem', '5rem', '5rem', '5rem', '5rem']}
          pt={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem']}
          justifyContent="center"
          display="flex"
        >
          <Box
            w={['100%', '100%', '80%', '50%', '50%', '50%']}
            justifyContent="center"
          >
            <Controller
              name="createdAt"
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControl pt="0.5rem">
                  <Flex p="1" mt="1rem">
                    <Text>วันที่เพิ่มประชาสัมพันธ์</Text>
                  </Flex>
                  <Input
                    mt="1rem"
                    type="date"
                    borderRadius="10px"
                    h="3rem"
                    
                    value={value ? moment(value).format('YYYY-MM-DD') : ''}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </FormControl>
              )}
            />
            <Controller
              name="section"
              control={control}
              defaultValue=""
              rules={{ required: true }}
              render={({ field: { name, value, onChange, onBlur } }) => (
                <FormControl isInvalid={Boolean(errors[name])}>
                  <Flex p="1" mt="1rem">
                    <Text>หัวข้อประชาสัมพันธ์</Text>
                    <Text color="#1A1D1F">*</Text>
                  </Flex>
                  <Input
                    className="sectionhead"
                    mt="1rem"
                    borderRadius="10px"
                    h="3rem"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </FormControl>
              )}
            />
            <Controller
              name="title"
              control={control}
              defaultValue=""
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControl pt="0.5rem">
                  <Flex p="1" mt="1rem">
                    <Text>หัวข้อย่อย</Text>
                  </Flex>
                  <Input
                    className="sectionheadlong"
                    mt="1rem"
                    borderRadius="10px"
                    h="3rem"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </FormControl>
              )}
            />
            <Controller
              name="detail"
              control={control}
              defaultValue=""
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControl pt="0.5rem">
                  <Flex p="1" mt="1rem">
                    <Text>รายละเอียดประชาสัมพันธ์</Text>
                  </Flex>
                  <Textarea
                    className="sections"
                    mt="1rem"
                    borderRadius="10px"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    maxH="20rem"
                    whiteSpace="pre-line"
                  />
                </FormControl>
              )}
            />
            <Box pt="2rem" mt="1rem">
              <Grid w="100%">
                {addImg.map((i, index) => {
                  return (
                    <Flex
                      alignItems="center"
                      justifyContent="center"
                      position="relative"
                      w="100%"
                      key={index}
                    >
                      <Box
                        alignItems="center"
                        justifyContent="center"
                        position="relative"
                        h="169px"
                        w={['100%', '100%', '80%', '80%', '80%', '80%']}
                        border="1px dashed gray"
                        borderRadius="10px"
                      >
                        <IconButton
                          aria-label="Remove Image"
                          icon={<MdCancel />} 
                          position="absolute"
                          top="0.5rem"
                          right="0.5rem"
                          size="sm"
                          bg={'#1A1D1F'}
                          colorScheme="red"
                          onClick={() => {
                            removeFile(index); 
                          }}
                        />
                        <Flex
                          justify="center"
                          h="165px"
                          mt="0.1rem"
                          mb="0.1rem"
                        >
                          <Image src={i} maxH="100%" maxW="100%" />
                        </Flex>
                      </Box>
                    </Flex>
                  );
                })}
                {addImg.length === 0 ? (
                  <Box>
                    <label htmlFor="imgInput">
                      <Flex justify="center">
                        <VStack
                          textAlign={'center'}
                          border="1px dashed gray"
                          justifyContent={'center'}
                          p={4}
                          h="169px"
                          w={['100%', '100%', '100%', '100%', '100%', '100%']}
                          borderRadius="10px"
                          cursor={'pointer'}
                          userSelect={'none'}
                          bg="#FAFCFE"
                          _hover={{ opacity: '0.8' }}
                        >
                          <Flex color="#1A1D1F" fontSize="2rem">
                            <MdUpload />
                          </Flex>
                          <Text color="#1A1D1F">คลิกเพื่ออัพโหลดไฟล์</Text>
                          <Text color="#8F9BBA" fontSize="0.7rem">
                            PNG, JPG are allowed
                          </Text>
                        </VStack>
                      </Flex>
                    </label>
                    <Input
                      id="imgInput"
                      type="file"
                      accept="image/*"
                      onChange={uploadFile}
                      display={'none'}
                      bg="white"
                      color="gray.600"
                    />
                  </Box>
                ) : (
                  <Box></Box>
                )}
              </Grid>
            </Box>

            <Flex mt="1.5rem" justify="center" w="100%">
              {showMainButton ? (
                <Button
                  _active={{ opacity: 0.8 }}
                  h="3.5rem"
                  color="#1A1D1F"
                  bg="#1A1D1F"
                  _hover={{ opacity: '0.8' }}
                  w="100%"
                  borderRadius="10px"
                  
                  mt="1rem"
                  onClick={handleClick}
                  className="save"
                >
                  <Text color="#FFFFFF">บันทึก</Text>
                </Button>
              ) : (
                <VStack spacing="1rem" w="100%">
                  <Button
                    onClick={handleSubmit(onSubmit)}
                    _active={{ opacity: 0.8 }}
                    h="3.5rem"
                    type="submit"
                    color="#1A1D1F" 
                    bg="#1A1D1F" 
                    _hover={{ opacity: '0.8' }}
                    w="100%"
                    borderRadius="10px"
                    border="2px solid #1A1D1F" 
                    isLoading={isLoading}
                    mt="1rem"
                    className="saveadd"
                  >
                    <Text color="#FFFFFF">ส่งข้อมูล</Text>
                  </Button>
                  <Button
                    onClick={() => navigate('/newsmessage')}
                    _active={{ opacity: 0.8 }}
                    h="3.5rem"
                    color="#1A1D1F" 
                    bg="red" 
                    _hover={{ opacity: '0.8' }}
                    w="100%"
                    borderRadius="10px"
                    border="2px solid #1A1D1F" 
                    isLoading={isLoading}
                    mt="1rem"
                  >
                    <Text color="#FFFFFF">ยกเลิก</Text>
                  </Button>
                </VStack>
              )}
            </Flex>
          </Box>
        </Box>
      </form>
    </Box>
  );
};

export default AddMessage;
