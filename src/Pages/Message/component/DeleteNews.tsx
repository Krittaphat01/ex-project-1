import {
  Box,
  Button,
  Flex,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../../Config/config-db';
import { useNavigate } from 'react-router-dom';

interface IDoc {
  docId: string;
}

const DeleteNews = ({ docId }: IDoc) => {
  const toast = useToast();
  const navigate = useNavigate();

  // functions //
  const deleteNew = async () => {
    await deleteDoc(doc(db, 'NewsMessage', docId))
      .then(() => {
        onClose();
        toast({
          title: 'เสร็จสิ้น',
          description: 'ลบประชาสัมพันธ์เรียบร้อยแล้ว',
          status: 'success',
          duration: 3000,
          position: 'top',
          isClosable: true,
        });
        navigate('/newsmessage');
      })
      .catch((e) => {
        onClose();
        toast({
          title: 'เกิดข้อผิดพลาด',
          description: `${e}`,
          status: 'error',
          duration: 4000,
          position: 'top',
          isClosable: true,
        });
      });
  };
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <Box>
      <Box
        onClick={onOpen}
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        color="#aaa"
        cursor={'pointer'}
      >
        <Text border={'1px'} p={2} borderRadius={'10px'}>
          ลบประชาสัมพันธ์
        </Text>
      </Box>
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent borderRadius={'10px'}>
          <ModalCloseButton color={'#fff'} bg={'none'} />
          <ModalHeader
            bg="FF3E17"
            color={'#fff'}
            borderTopRadius={'10px'}
            textAlign="center"
          >
            <Text>ลบประชาสัมพันธ์</Text>
          </ModalHeader>
          <ModalBody>
            <Flex>
              กด<Text color="red">ยืนยัน</Text>เพื่อลบประชาสัมพันธ์
            </Flex>
          </ModalBody>
          <ModalFooter columnGap="1rem">
            <Button
              onClick={() => onClose()}
              borderRadius={'10px'}
              _hover={{ opacity: 1 }}
              colorScheme="gray"
              w="5rem"
            >
              ปิด
            </Button>
            <Button
              borderRadius={'10px'}
              _hover={{ opacity: 1 }}
              bg={'red.500'}
              color={'#fff'}
              onClick={() => deleteNew()}
              w="5rem"
            >
              ยืนยัน
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default DeleteNews;
