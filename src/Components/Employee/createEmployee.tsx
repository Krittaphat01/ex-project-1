/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import {
  Box,
  Flex,
  Heading,
  Stepper,
  Step,
  StepIndicator,
  StepStatus,
  StepIcon,
  StepNumber,
  StepTitle,
  StepSeparator,
  useMediaQuery,
  useSteps,
  useToast,
} from '@chakra-ui/react';
import { doc, setDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { useNavigate } from 'react-router-dom';
import { db, functions } from '../../Config/config-db';
import FormOne from './formOne';
import FormTwo from './formTwo';

const steps = [{ title: 'ข้อมูลส่วนตัว' }, { title: 'บัญชีผู้ใช้' }];

function CreateEmployee() {
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const addUser = httpsCallable(functions, 'createUser');
  const navigate = useNavigate();
  const { activeStep, goToNext, goToPrevious } = useSteps({
    index: 0,
    count: steps.length,
  });
  const toast = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formOneData, setFormOneData] = useState<any>(null);

  const submitDataOne = (data: any) => {
    
    setFormOneData(data);
    goToNext();
  };

  const createUser = async (data: any) => {
    setIsLoading(true);
    try {
      const payload = {
        email: data.account, 
        password: data.password,
        fname: formOneData?.fname,
        lname: formOneData?.lname,
      };
  
      console.log('Sending to function:', payload); 
  
      const res: any = await addUser(payload);
  
      const uid = res.data.uid;
  
      const combinedData = {
        uid,
        status: false,
        createdAt: new Date(),
        personalInfo: {
          fname: formOneData?.fname,
          lname: formOneData?.lname,
          phone: formOneData?.phone,
          department: formOneData?.department,
          position: formOneData?.position,
        },
        accountInfo: {
          email: data.account,
          role: data.role,
        },
      };
  
      await setDoc(doc(db, 'Profile', uid), combinedData);
  
      toast({
        title: 'เสร็จสิ้น',
        description: 'สร้างผู้ใช้ใหม่เรียบร้อยแล้ว',
        status: 'success',
        duration: 3000,
        position: 'top',
        isClosable: true,
      });
  
      navigate('/employeeList');
    } catch (error: any) {
      console.error('Error creating user:');
      toast({
        title: 'เกิดข้อผิดพลาด',
        description: error.message || 'ไม่สามารถสร้างผู้ใช้ได้',
        status: 'error',
        duration: 4000,
        position: 'top',
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  
  
  console.log('CreateEmployee');
  return (
    <Box maxW={'100%'}>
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
            <Heading fontSize={['22px', '22px', '28px', '28px']}>
              เพิ่มพนักงาน
            </Heading>
          </Flex>
        </Box>
      )}
      <Flex
        w={'100%'}
        h={'100%'}
        justifyContent={[
          'center',
          'center',
          'center',
          'space-between',
          'space-between',
        ]}
        p="0.5rem"
        pt="0"
        pb="0"
      >
        <Box
          minW={['100%', '100%', '50%']}
          p="5"
          minH={'100vh'}
          border={['', '', '', '2px solid #red']}
          borderRadius="10px"
        >
          <Stepper size="md" colorScheme="red" index={activeStep}>
            {steps.map((step, index) => (
              <Step key={index}>
                <StepIndicator>
                  <StepStatus
                    complete={<StepIcon color="white" />}
                    incomplete={<StepNumber />}
                    active={<StepNumber />}
                  />
                </StepIndicator>

                <Box flexShrink="0">
                  <StepTitle>{step.title}</StepTitle>
                </Box>

                <StepSeparator />
              </Step>
            ))}
          </Stepper>

          {activeStep === 0 ? (
            <FormOne submitData={submitDataOne} data={formOneData} />
          ) : (
            <FormTwo
              formOneData={formOneData}
              goToPrevious={goToPrevious}
              createUser={createUser}
              isLoading={isLoading}
              email={formOneData?.email || ''}
              password={formOneData?.password || ''}
            />
          )}
        </Box>
        {isLargeScreen && (
          <Box
            h={'100vh'}
            minW={'50%'}
            bg="#1A1D1F"
            color={'#fff'}
            borderRadius={'10px'}
          >
            <Flex
              flexDirection={'column'}
              justifyContent={'center'}
              w={'100%'}
              h={'100%'}
              textAlign={'center'}
              bgColor={'#1A1D1F'}
            >
              <Heading>เพิ่มพนักงาน Lucas strategy</Heading>
            </Flex>
          </Box>
        )}
      </Flex>
    </Box>
  );
}

export default CreateEmployee;