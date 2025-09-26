import {
  Box,
  Button,
  Flex,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Select,
  Text,
} from '@chakra-ui/react';
import moment from 'moment';
import { Employee } from '../../Types/Type';
import HeaderCheckInOut from './header';
import { useHistory } from '../../hooks/useHistory';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";

const History: React.FC<{ user: Employee }> = ({ user }) => {
  const {
    currentItems,
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
    currentPage,
    totalPages,
    paginate,
    exportXlsx,
  } = useHistory(user);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getWorkLocationStatus = (entry: any) => {
    if (!Object.prototype.hasOwnProperty.call(entry, 'isAtCompany')) {
      return '';
    }

    return entry.isAtCompany ? 'At Office' : 'WFH';
  };
  const navigate = useNavigate();

  return (
    <>
      <HeaderCheckInOut />
      <Box mt={'1rem'} p={4} bg="white" borderRadius="md" boxShadow="md">
        <Flex mb={4} alignItems="center">
          <Box
            position="absolute"
            top={['6rem', '6rem', '6rem']}
            left={['0.5rem', '1rem', '3rem']}
            zIndex={10}
          >
            <Button
              leftIcon={<ArrowBackIcon />}
              colorScheme="teal"
              variant="ghost"
              onClick={() => navigate(-1)}
              h="2.25rem" 
            >
              Back
            </Button>
          </Box>
          {(user?.role === 'Manager' || user?.role === 'Admin') && (
            <Box
              position="absolute"
              top={['6rem', '6rem', '6rem']}
              right={['0.5rem', '1rem', '3rem']}
              zIndex={10}
            >
              <Button
                onClick={exportXlsx}
                bg="#1A1D1F"
                color="white"
                borderRadius="10px"
                _hover={{ opacity: 0.8 }}
                _active={{ opacity: 0.8 }}
                gap="0.25rem"
                h="1.75rem" 
                px="1.2rem"
              >
                <PiMicrosoftExcelLogoFill />
                <Text fontSize="sm">Export</Text>
              </Button>
            </Box>
          )}

          <Select
            placeholder="All Month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            mr={2}
            borderRadius={'16px'}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
              <option key={month} value={month}>
                {moment()
                  .month(month - 1)
                  .format('MMMM')}
              </option>
            ))}
          </Select>
          <Select
            placeholder="Select Year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            borderRadius={'16px'}
          >
            {Array.from({ length: 5 }, (_, i) => moment().year() - i).map(
              (year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ),
            )}
          </Select>
        </Flex>
        <Box overflowX="auto">
          <Table variant="simple" size="sm" minWidth="1200px">
            <Thead>
              <Tr>
                <Th whiteSpace="nowrap">Created At</Th>
                <Th whiteSpace="nowrap">Employee ID</Th>
                <Th whiteSpace="nowrap">First Name</Th>
                <Th whiteSpace="nowrap">Last Name</Th>
                <Th whiteSpace="nowrap">Nick Name</Th>
                <Th whiteSpace="nowrap">Department</Th>
                <Th whiteSpace="nowrap">Work Location</Th>
                <Th whiteSpace="nowrap">Clock-In Time</Th>
                <Th whiteSpace="nowrap">Late</Th>
                <Th whiteSpace="nowrap">Late Reason</Th>
                <Th whiteSpace="nowrap">Out Location</Th>
                <Th whiteSpace="nowrap">Clock-Out Time</Th>
                <Th whiteSpace="nowrap">Early Leave Reason</Th>
              </Tr>
            </Thead>
            <Tbody>
              {currentItems.map((entry) => {
                const clockInTime = moment(entry.clockIn?.toDate());



                return (
                  <Tr key={entry.id}>
                    <Td whiteSpace="nowrap">
                      {entry.createdAt
                        ? moment(entry.createdAt.toDate()).format('DD/MM/YYYY')
                        : ''}
                    </Td>
                    <Td whiteSpace="nowrap">{entry.eid}</Td>
                    <Td whiteSpace="nowrap">{entry.fname}</Td>
                    <Td whiteSpace="nowrap">{entry.lname}</Td>
                    <Td whiteSpace="nowrap">{entry.nickname}</Td>
                    <Td whiteSpace="nowrap">{entry.department}</Td>
                    <Td whiteSpace="nowrap">{entry.withLocation ? 'At office' : 'WFH'}</Td>
                    <Td whiteSpace="nowrap">
                      {entry.clockIn ? (
                        <>
                          {clockInTime.format('DD-MM-YYYY HH:mm:ss')}
                        </>
                      ) : ''}
                    </Td>
                    <Td whiteSpace="nowrap" color="red.500">
                      {entry.lateMinutes}
                    </Td>
                    <Td maxW="160px" whiteSpace="normal" overflowWrap="break-word">
                      {entry.lateReason || ''}
                    </Td>
                    <Td whiteSpace="nowrap">{getWorkLocationStatus(entry)}</Td>
                    <Td whiteSpace="nowrap">
                      {entry.clockOut
                        ? moment(entry.clockOut.toDate()).format('DD-MM-YYYY HH:mm:ss')
                        : ''}
                    </Td>
                    <Td maxW="160px" whiteSpace="normal" overflowWrap="break-word">
                      {entry.earlyLeaveReason || ''}
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        </Box>

        <Flex mt={4} justifyContent="center" mb={['4rem', '0.5rem']}>
          {Array.from({ length: totalPages }, (_, i) => (
            <Button
              key={i}
              onClick={() => paginate(i + 1)}
              color={currentPage === i + 1 ? 'white' : 'white'}
              bg={currentPage === i + 1 ? 'red' : '#1A1D1F'}
              _hover={{
                bg: currentPage === i + 1 ? 'red' : '#1A1D1F',
              }}
              mx={1}
            >
              {i + 1}
            </Button>
          ))}
        </Flex>
      </Box>
    </>
  );
};

export default History;
