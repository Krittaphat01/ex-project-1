/* eslint-disable @typescript-eslint/no-explicit-any */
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
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import Logout from '../../Func/Logout';

const ModalLogout = ({ User }: any) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const navigate = useNavigate();

  return (
    <Box w="100%">
      <Button
        mt={5}
        borderRadius="10px"
        _active={{ opacity: 0.8 }}
        onClick={onOpen}
        cursor="pointer"
        display="flex"
        alignItems="center"
        color="black"
        boxShadow="0px 4px 4px 0px rgba(0, 0, 0.20, 0.20)"
        w="100%"
        h="3.5rem"
        justifyContent="center"
        bg={'rgba(241, 240, 241, 0.25)'}
        className="logout"
      >
        <Text as="span">ออกจากระบบ</Text>
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} isCentered={true}>
        <ModalOverlay />
        <ModalContent>
          <ModalCloseButton />
          <ModalHeader>
            <Text>ต้องการออกจากระบบหรือไม่</Text>
          </ModalHeader>
          <ModalBody>
            <Box>
              <Flex>
                กด<Text color="red">ยืนยัน </Text>เพื่อออกจากระบบ
              </Flex>
            </Box>
          </ModalBody>
          <ModalFooter columnGap="2rem">
            <Button
              _active={{ opacity: 0.8 }}
              onClick={onClose}
              borderRadius="10px"
              w="5rem"
            >
              ปิด
            </Button>
            <Button
            className='surelogout'
              _active={{ opacity: 0.8 }}
              onClick={() => Logout(User, navigate)}
              colorScheme="red"
              borderRadius="10px"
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

export default ModalLogout;
