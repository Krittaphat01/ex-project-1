/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/rules-of-hooks */
import {
  useDisclosure,
  Text,
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
  useToast,
} from '@chakra-ui/react';
// import { httpsCallable } from 'firebase/functions';
import { useRef, useState } from 'react';
import { db, functions } from '../../Config/config-db';
import { Employee } from '../../Types/Type';
import { doc, updateDoc } from 'firebase/firestore';

interface IAlert {
  data: Employee;
  reload: () => void;
}

function disableAlert({ data, reload }: IAlert) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [isDis, setIsDis] = useState(false);
  const toast = useToast();
  // const disalbledUser = httpsCallable(functions, 'disabledUser');
  // functions //

  const disUser = async () => {
    setIsDis(true);
    try {
      const status = !data.status;
      const uid = data.uid;
      // await disabledUser({ uid, status });
      await updateDoc(doc(db, 'Profile', uid), { status });

      toast({
        title: 'บันทึกการเปลี่ยนแปลงสำเร็จ',
        position: 'top',
        description: `${status ? 'Activated' : 'Deactivated'} ${data.email}`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      reload();
    } catch (error) {
      console.error('FirebaseError:', error);

      toast({
        title: 'ผิดพลาด',
        position: 'top',
        description: `An error occurred: ${(error as Error).message || 'Unknown error'}`,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsDis(false);
      onClose();
    }
  };

  return (
    <>
      <Text
        border={'1px'}
        color={'#aaa'}
        w={'40%'}
        onClick={onOpen}
        p={2}
        borderRadius={'10px'}
        textAlign={'center'}
        cursor="pointer"
        h="3rem"
        className="status"
      >
        {!data.status ? 'Non-Active' : 'Active'}
      </Text>
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent borderRadius={'11px'}>
            <AlertDialogHeader
              color={'#fff'}
              borderTopRadius={'10px'}
              bg="FF3E17"
              fontWeight="bold"
              textAlign="center"
            >
              {!data.status ? 'ปิด' : 'เปิด'}การใช้งานบัญชี
            </AlertDialogHeader>

            <AlertDialogBody>
              ต้องการ{!data.status ? 'ปิด' : 'เปิด'}ใช้งานบัญชีนี้หรือไม่
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button
                borderRadius={'10px'}
                _hover={{ opacity: 1 }}
                // bg={"none"}
                colorScheme="gray"
                ref={cancelRef}
                onClick={onClose}
                w="5rem"
              >
                ยกเลิก
              </Button>
              <Button
                borderRadius={'10px'}
                _hover={{ opacity: 1 }}
                bg={!data.status ? 'red.500' : 'red'}
                color={'#fff'}
                onClick={() => disUser()}
                ml={3}
                isLoading={isDis}
                w="5rem"
                className="statussubmit"
              >
                ยืนยัน
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
}

export default disableAlert;
