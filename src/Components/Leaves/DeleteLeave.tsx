import {
  Box,
  Button,
  Heading,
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
import { deleteDoc, doc } from 'firebase/firestore';
import { useState } from 'react';
import { AiFillDelete } from 'react-icons/ai';
import { db } from '../../Config/config-db';
import { Leave } from '../../Types/Type';

interface DeleteProps {
  leave: Leave;
  id: string;
  reload: () => void;
}

const DeleteLeave: React.FC<DeleteProps> = (props) => {
  const [isLoading, setIsLoading] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const confirmedDelete = async () => {
    setIsLoading(true);
    const leaveDoc = doc(db, 'Document', props.id);
    await deleteDoc(leaveDoc)
      .then(() => {
        toast({
          title: 'ลบการแจ้งลาสำเร็จ',
          status: 'success',
          duration: 3000,
          position: 'top',
        });
        props.reload();
        onClose();
      })
      .catch(() => {
        toast({
          title: 'ลบการแจ้งลาไม่สำเร็จ',
          description: 'กรุณาลองใหม่อีกครั้ง',
          status: 'success',
          duration: 3000,
          position: 'top',
        });
      });
    setIsLoading(false);
  };

  return (
    <>
      <Box
        display="flex"
        onClick={onOpen}
        w="100%"
        alignItems={'center'}
        color="red"
      >
        <Text mr="0.25rem">
          <AiFillDelete />
        </Text>
        <Text>ลบ</Text>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <Heading fontFamily={'inherit'} textAlign={'center'}>
              ลบการแจ้งลา
            </Heading>
          </ModalHeader>
          <ModalBody>
            <Text>ยืนยันการลบการแจ้งลา ?</Text>
          </ModalBody>
          <ModalFooter columnGap={'1rem'}>
            <Button _active={{ opacity: 0.8 }} onClick={onClose}>
              ยกเลิก
            </Button>
            <Button
              _active={{ opacity: 0.8 }}
              colorScheme="red"
              isLoading={isLoading}
              onClick={confirmedDelete}
            >
              ยืนยัน
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default DeleteLeave;
