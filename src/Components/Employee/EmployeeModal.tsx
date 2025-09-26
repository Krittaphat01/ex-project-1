import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
  VStack,
  Box,
  Text,
  Avatar,
  Heading,
  Divider,
  IconButton,
  Flex,
} from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import { Employee } from "../../Types/Type";

type EmployeeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
};

const Card = ({ label, value }: { label: string; value?: string }) => (
  <Box
    w="100%"
    bg="white"
    borderRadius="xl"
    px={4}
    py={3}
    boxShadow="md"  // เพิ่มแสงเงาที่จะมาแทนเส้นรอบ ๆ
  >
    <Flex justify="space-between" align="center" wrap="wrap">
      <Text fontWeight="semibold" fontSize="sm" color="gray.600">
        {label}
      </Text>
      <Text fontSize="md" color="gray.800" textAlign="right" maxW="60%">
        {value || "-"}
      </Text>
    </Flex>
  </Box>
);

const EmployeeModal = ({ isOpen, onClose, employee }: EmployeeModalProps) => {
  if (!employee) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="0" overflow="hidden" maxW="100%" width="100%">
        <Box
          bg="red.400"
          py={6}
          position="relative"
          textAlign="center"
          borderBottomLeftRadius="2xl"
          borderBottomRightRadius="2xl"
        >
          <IconButton
            aria-label="Back"
            icon={<ArrowBackIcon />}
            onClick={onClose}
            position="absolute"
            top="10px"
            left="10px"
            colorScheme="whiteAlpha"
            variant="ghost"
            fontSize="lg"
          />
          <Avatar
            size="xl"
            name={`${employee.fname} ${employee.lname}`}
            src={employee.profileImage}
            mb={3}
            bg="white"
          />
        </Box>

        <ModalBody bg="gray.50" pt={6} pb={8}>
          <VStack spacing={3} align="stretch">
            <Box
              bg="gray.100"
              borderRadius="xl"
              boxShadow="lg"
              p={4}
              mb={4}
              w="100%"  // ให้ความยาวของ Box เท่ากับ Card
              maxW="100%"  // กำหนดความกว้างสูงสุด
              mx="auto"
            >
              <Heading fontSize="lg" textAlign="center" mb={2}>
                Contact Information
              </Heading>
            </Box>

            <Divider borderColor="gray.300" />

            <Card label="รหัสพนักงาน :" value={employee.eid} />
            <Card label="ตำแหน่ง :" value={employee.position} />
            <Card label="ชื่อ - นามสกุล :" value={`${employee.fname} ${employee.lname}`} />
            <Card label="ชื่อเล่น :" value={employee.nickname} />
            <Card label="วัน/เดือน/ปีเกิด :" value={employee.dob} />
            <Card label="เบอร์มือถือ :" value={employee.phone} />
            <Card label="Email :" value={employee.email} />
            <Card label="LINE ID :" value={employee.line} />
            <Card label="ที่อยู่ปัจจุบัน :" value={employee.address} />
            <Card label="ชื่อผู้ติดต่อกรณีฉุกเฉิน :" value={employee.emailContact} />
            <Card label="เบอร์โทรผู้ติดต่อกรณีฉุกเฉิน :" value={employee.ssid} />
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default EmployeeModal;
