/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Button,
  HStack,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { httpsCallable } from 'firebase/functions';
import { useState } from 'react';
import { AiOutlineUserDelete } from 'react-icons/ai';
import { functions } from '../../Config/config-db';
import { Employee } from '../../Types/Type';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../Config/config-db';

interface DeleteProps {
  data: Employee;
  reload: () => void;
}

const DeleteEmployee: React.FC<DeleteProps> = (props) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isDeleting, setIsDeleting] = useState(false);
  const toast = useToast();

  // Function to handle the deletion process
  const handleDelete = async () => {
    setIsDeleting(true); // Set loading state

    try {
      // ลบข้อมูลพนักงานจาก Firestore โดยใช้ document ID
      const employeeDocRef = doc(db, 'Profile', props.data.uid);
      await deleteDoc(employeeDocRef);

      // เรียกใช้ Cloud Function เพื่อลบผู้ใช้จาก Authentication
      const delUser = httpsCallable(functions, 'delUser');
      await delUser({ uid: props.data.uid });

      // แสดงข้อความแจ้งเตือนสำเร็จ
      toast({
        title: 'ลบพนักงานสำเร็จ',
        description: 'ข้อมูลพนักงานและบัญชีผู้ใช้ถูกลบเรียบร้อยแล้ว',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      props.reload(); // Reload the data to reflect changes
      onClose(); // ปิด Modal
    } catch (error) {
      // แสดงข้อความแจ้งเตือนเมื่อเกิดข้อผิดพลาด
      toast({
        title: 'เกิดข้อผิดพลาด',
        description: 'ไม่สามารถลบพนักงานได้ กรุณาลองใหม่อีกครั้ง',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false); // Reset loading state
    }
  };
  return (
    <>
      <Box
        display="flex"
        onClick={onOpen}
        w="40%"
        alignItems={'center'}
        color="#aaa"
        p={2}
        borderRadius={'10px'}
        border={'1px'}
        my={3}
        cursor="pointer"
        h="3rem"
      >
        <HStack justify="center" w="100%">
          <Text>
            <AiOutlineUserDelete />
          </Text>
          <Text>ลบพนักงาน</Text>
        </HStack>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent borderRadius="10px">
          <ModalHeader bg="#1A1D1F" borderTopRadius="9px">
            <Text fontWeight="bold" textAlign="center" color="#fff">
              ยืนยันการลบพนักงานหรือไม่ ?
            </Text>
          </ModalHeader>
          <ModalBody>
            <Text>การลบพนักงาน จะลบข้อมูลต่อไปนี้</Text>
            <Text textIndent={'1rem'}>- ลบข้อมูลทุกอย่างที่เกี่ยวข้อง</Text>
            <Text>
              หากลบแล้วจะ{' '}
              <Text as="span" fontWeight={'bold'} color="red">
                ไม่สามารถกู้คืนกลับได้
              </Text>{' '}
              ยืนยันการลบหรือไม่?
            </Text>
          </ModalBody>
          <ModalFooter columnGap={'0.75rem'}>
            <Button
              _active={{ opacity: 0.8 }}
              onClick={onClose}
              borderRadius="10px"
              w="5rem"
            >
              ยกเลิก
            </Button>
            <Button
              _active={{ opacity: 0.8 }}
              onClick={handleDelete}
              colorScheme="red"
              isLoading={isDeleting}
              borderRadius="10px"
              w="5rem"
            >
              ยืนยัน
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default DeleteEmployee;
