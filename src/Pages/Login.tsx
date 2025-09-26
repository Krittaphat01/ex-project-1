import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import {
  Box,
  Button,
  Center,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  GridItem,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  useToast,
} from '@chakra-ui/react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { auth } from '../Config/config-db';

type LoginFormInputs = {
  email: string;
  password: string;
};

function Login() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>();
  const [show, setShow] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const onLogin = (data: LoginFormInputs) => {
    setIsLoading(true);
    const { email, password } = data;

    if (!email.endsWith('')) {
      toast({
        title: 'ไม่มี Hotmail ในระบบ',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
      setIsLoading(false);
      return;
    }

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        toast({
          title: 'เข้าสู่ระบบสำเร็จ',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
        navigate('/newsmessage');
        setIsLoading(false);
      })
      .catch((e) => {
        let errorMessage = '';
        switch (e.code) {
          case 'auth/user-not-found':
            errorMessage = 'อีเมลไม่ถูกต้องหรือไม่มีบัญชีนี้';
            break;
          case 'auth/wrong-password':
            errorMessage = 'รหัสผ่านไม่ถูกต้อง';
            break;
          case 'auth/too-many-requests':
            errorMessage =
              'การเข้าถึงบัญชีถูกปิดใช้งานชั่วคราว เนื่องจากการพยายามเข้าสู่ระบบล้มเหลวหลายครั้ง โปรดลองอีกครั้งในภายหลัง';
            break;
          default:
            errorMessage = 'รหัสผ่านไม่ถูกต้อง';
        }
        toast({
          title: errorMessage,
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
        console.error(e);
        setIsLoading(false);
      });
  };

  const goToRegister = () => {
    navigate('/Resetpassword');
  };

  return (
    <Center w="100%" minH="100vh" bg="#fff">
      <Flex
        bg="#fff"
        w={['90%', '25rem', '30rem', '30rem', '30rem', '30rem']}
        justify="center"
        p="1rem"
        m="auto"
        alignItems="center"
        h="auto"
        flexDirection="column"
      >
        <Flex justify="center" mb="1rem">
          <Image src="/img/piclogin.png" />
        </Flex>
        <Box w="100%" mt={10}>
          <Text fontSize="22px" fontWeight="bold">
            Sign In to Lucas work
          </Text>
          <Text fontSize="12" color="gray.500" mb="1.5rem">
            Enter your email and password to sign in!
          </Text>
        </Box>
        <form onSubmit={handleSubmit(onLogin)} style={{ width: '100%' }}>
          <Grid gap={4}>
            <GridItem>
              <Controller
                name="email"
                control={control}
                defaultValue={''}
                rules={{ required: 'กรุณาใส่อีเมล' }}
                render={({ field: { name, value, onChange } }) => (
                  <FormControl isInvalid={Boolean(errors[name])}>
                    <FormLabel>Email</FormLabel>
                    <Input
                      p="0 1.5rem 0 1.5rem"
                      type="email"
                      placeholder="Username"
                      _placeholder={{
                        color: 'gray.500',
                        fontSize: '14px',
                      }}
                      h="56px"
                      value={value}
                      onChange={onChange}
                      borderRadius="26px"
                    />
                    {errors.email && (
                      <Text color="red.500" fontSize="sm">
                        {errors.email.message}
                      </Text>
                    )}
                  </FormControl>
                )}
              />
            </GridItem>
            <GridItem>
              <Controller
                name="password"
                control={control}
                defaultValue={''}
                rules={{
                  required: 'กรุณาใส่รหัสผ่าน',
                  minLength: {
                    value: 6,
                    message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว',
                  },
                }}
                render={({ field: { name, value, onChange } }) => (
                  <FormControl isInvalid={Boolean(errors[name])}>
                    <FormLabel>Password</FormLabel>
                    <InputGroup>
                      <InputRightElement
                        cursor="pointer"
                        onClick={() => setShow(!show)}
                        justifyContent={'center'}
                        fontSize={'22px'}
                        mr={'0.5rem'}
                        h="100%"
                      >
                        {show ? <ViewIcon /> : <ViewOffIcon />}
                      </InputRightElement>
                      <Input
                        h="56px"
                        p ="0 2.75rem 0 1.5rem"
                        placeholder="Password"
                        _placeholder={{
                          color: 'gray.500',
                          fontSize: '14px',
                        }}
                        type={show ? 'text' : 'password'}
                        value={value}
                        onChange={onChange}
                        borderRadius="26px"
                      />
                    </InputGroup>
                    {errors.password && (
                      <Text color="red.500" fontSize="sm">
                        {errors.password.message}
                      </Text>
                    )}
                  </FormControl>
                )}
              />
            </GridItem>
          </Grid>
          <Text
            textAlign="right"
            color="gray.500"
            fontSize="12px"
            mt="0.5rem"
            mb="3rem"
            cursor="pointer"
            onClick={goToRegister}
          >
            Forgot Password?
          </Text>
          <Button
            _active={{ opacity: 0.8 }}
            type="submit"
            bg="#121212"
            color="#fff"
            borderRadius="26px"
            _hover={{ opacity: 1 }}
            w="100%"
            h="56px"
            isLoading={isLoading}
            mb="4rem"
          >
            เข้าสู่ระบบ
          </Button>
        </form>
        <footer
          style={{ fontSize: '16px', color: 'gray.500', marginTop: '2rem' }}
        >
          Work • Life • Purpose
        </footer>
      </Flex>
    </Center>
  );
}

export default Login;
