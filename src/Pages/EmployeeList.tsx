/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { SearchIcon } from '@chakra-ui/icons';
import {
  Box,
  Button,
  Card,
  Flex,
  FormControl,
  Grid,
  HStack,
  Heading,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Select,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useMediaQuery,
} from '@chakra-ui/react';
import dayjs from 'dayjs';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  where,
} from 'firebase/firestore';
import { useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AiOutlineReload } from 'react-icons/ai';
import { BsPerson, BsThreeDots } from 'react-icons/bs';
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { search } from 'ss-search';
import EmployeeDetail from '../Components/Employee/EmployeeDetail';
import { db } from '../Config/config-db';
import { UserContext } from '../Context/UserContext';
import { Employee } from '../Types/Type';
import classes from './Report/Report.module.css';

import React from 'react';

interface Props {
  userDetail: {
    role: string;
    userDetail: any;
  };
}

const EmployeeList: React.FC<Props> = (Props) => {
  const { watch, control } = useForm();
  const User = useContext(UserContext);
  const [isLoading, setIsLoading] = useState(false);
  const [searchEm, setSearchEm] = useState<Employee[]>([]);
  const [filterEm, setFilterEm] = useState<Employee[]>([]);
  const navigate = useNavigate();
  const [isSmallScreen] = useMediaQuery('(max-width: 992px)');
  const [isLargeScreen] = useMediaQuery('(min-width: 993px)');
  const isManager = User?.userDetail?.role === 'Manager';
  const isAdmin = User?.userDetail?.role === 'Admin';

  const getEmployee = () => {
    setIsLoading(true);

    // Get the current user's role and department
    const currentUserRole = User?.userDetail?.role; // Accessing the current user's role from UserContext
    const currentUserDepartment = User?.userDetail?.department; // Accessing the current user's department from UserContext

    const employeeCol = collection(db, 'Profile');
    let q;

    if (currentUserRole === 'Admin') {
      // Admin sees all employees
      q = query(employeeCol, orderBy('createdAt', 'desc'));
    } else if (
      currentUserRole === 'Manager' &&
      currentUserDepartment === 'Marketing'
    ) {
      // Manager with "marget" department sees only "marget" employees
      q = query(employeeCol, where('department', '==', 'Marketing'));
    } else if (
      currentUserRole === 'Manager' &&
      currentUserDepartment === 'Develop'
    ) {
      // Manager with "develop" department sees only "develop" employees
      q = query(employeeCol, where('department', '==', 'Develop'));
    } else {
      // Default query if needed (e.g., for other roles or departments)
      q = query(employeeCol, where('department', '==', currentUserDepartment));
    }

    onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs;
      const allUser = docs.map((doc) => ({
        docId: doc.id,
        ...doc.data(),
        createdAt: doc.data()?.createdAt?.toDate() ?? null,
      }));
      setSearchEm(allUser as Employee[]);
      setFilterEm(allUser as Employee[]);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    getEmployee();
  }, []);

  const searchValue = watch('searchValue') || '';

  const onSearch = () => {
    const searchField = [
      'eid',
      'department',
      'position',
      'fname',
      'lname',
      'nickname',
    ];
    const result = search(searchEm, searchField, searchValue) as Employee[];
    setFilterEm(result);
  };

  useEffect(() => {
    onSearch();
  }, [searchValue]);

  const bg = '#1A1D1F';
  const color = '#fff';

  const ItemsPerPageSelect = ({ itemsPerPage, onChange }: any) => {
    const handleSelectChange = (e: any) => {
      const selectedValue = parseInt(e.target.value);
      onChange(selectedValue);
    };

    return (
      <Select
        onChange={handleSelectChange}
        value={itemsPerPage}
        mt="0.5rem"
        size="sm"
        w="10rem"
        ml={{ base: '1rem', md: '1rem' }}
      >
        <option value={10}>แสดง 10 รายการ</option>
        <option value={20}>แสดง 20 รายการ</option>
        <option value={30}>แสดง 30 รายการ</option>
        <option value={40}>แสดง 40 รายการ</option>
        <option value={50}>แสดง 50 รายการ</option>
      </Select>
    );
  };

  // สร้าง State สำหรับ Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemPerPage] = useState(10); // จำนวนรายการต่อหน้า
  const totalPages = Math.ceil(filterEm?.length / itemsPerPage);

  const handleItemsPerPageChange = (newItemsPerPage: any) => {
    setItemPerPage(newItemsPerPage);
    setCurrentPage(1); // เมื่อเปลี่ยนจำนวนรายการต่อหน้าใหม่ ให้กลับไปที่หน้าที่ 1
  };

  // อัพเดตข้อมูลในหน้าปัจจุบัน
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filterEm?.slice(startIndex, endIndex);

  const startPage = Math.max(currentPage - 1, 1);
  const endPage = Math.min(currentPage + 1, totalPages);

  // สร้างปุ่ม Pagination
  const pages = [];
  if (startPage > 1) {
    pages.push(1);
    if (startPage > 2) {
      pages.push('...');
    }
  }
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push('...');
    }
    pages.push(totalPages);
  }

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
              รายชื่อพนักงาน
            </Text>
          </Flex>
        </Box>
      )}
      {isLargeScreen && (
        <Heading
          p="1rem"
          w="100%"
          h="6rem"
          bg="#1A1D1F"
          color="#fff"
          fontFamily={'inherit'}
          fontSize={{ base: '20px', md: '26px', lg: '32px' }}
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
        >
          <HStack
            spacing="0.5rem"
            onClick={() => navigate('/newsmessage')}
            cursor="pointer"
            w="fit-content"
            _hover={{ color: '#ddd' }}
          >
            <Text>รายชื่อพนักงาน</Text>
          </HStack>
        </Heading>
      )}
      <Box
        p="1rem"
        pb={['5rem', '5rem', '5rem', '5rem', '5rem', '5rem']}
        pt={['1rem', '1rem', '1rem', '1rem', '1rem', '1rem']}
        mt={['1rem', '1rem', '2rem', '2rem', '2rem', '2rem']}
      >
        <Box border="1px solid #D9D9D9" borderRadius="8px" py="1rem" px="1rem">
          <Flex
            justify={['flex-end', 'space-between']}
            flexDir={['column', 'row']}
            alignItems={'center'}
          >
            <Flex p={['1rem', '1rem', '0', '0', '0', '0']} pt="0" pb="0.25rem">
              <Controller
                name="searchValue"
                control={control}
                defaultValue={''}
                render={({ field }) => (
                  <FormControl>
                    <InputGroup w="100%">
                      <InputLeftElement
                        mt={['0.25rem', '0.25rem', '0', '0', '0', '0']}
                      >
                        <SearchIcon />
                      </InputLeftElement>
                      <Input
                        className="searchValue"
                        h={[
                          '3rem',
                          '3rem',
                          '2.5rem',
                          '2.5rem',
                          '2.5rem',
                          '2.5rem',
                        ]}
                        placeholder="ค้นหาพนักงาน"
                        borderRadius="10px"
                        {...field}
                      />
                    </InputGroup>
                  </FormControl>
                )}
              />
            </Flex>

            <Flex
              p="1rem"
              pt="0"
              pb="0"
              mt={{ base: '0.5rem', sm: '1rem', md: '0' }}
              justify={{ base: 'space-between' }}
            >
              <Button
                _active={{ opacity: 0.8 }}
                onClick={getEmployee}
                borderRadius="10px"
                bg={'#fff'}
                border="2px solid #1A1D1F"
                color={'#1A1D1F'}
                _hover={{ opacity: 0.8 }}
                mr="0.5rem"
                h="3rem"
              >
                <AiOutlineReload />
              </Button>
              {User?.userDetail?.role === 'Admin' && (
                <Button
                  _active={{ opacity: 0.8 }}
                  onClick={() => navigate('/employeeList/addEmployee')}
                  borderRadius="10px"
                  bg={'#fff'}
                  border="2px solid #1A1D1F"
                  color={'#1A1D1F'}
                  _hover={{ opacity: 0.8 }}
                  h="3rem"
                  className="addEmployee"
                >
                  เพิ่มพนักงาน
                </Button>
              )}
            </Flex>
          </Flex>
        </Box>

        <Box mt="1rem" overflow="auto" className={classes.mainTable}>
          {isSmallScreen && (
            <Box p="1rem">
              <Grid
                templateColumns={['repeat(1,1fr)', 'repeat(2,1fr)']}
                gap="1rem"
              >
                {isLoading ? (
                  <Flex
                    justify="center"
                    ml={['0rem', '0rem', '21rem', '22rem', '22rem', '22rem']}
                  >
                    <Spinner />
                  </Flex>
                ) : filterEm?.length === 0 ? (
                  <Flex
                    w="100%"
                    justify="center"
                    ml={['0rem', '0rem', '10rem', '15rem', '15rem', '15rem']}
                  >
                    <Text>ไม่มีข้อมูลพนักงาน</Text>
                  </Flex>
                ) : (
                  filterEm
                    .sort((a, b) => {
                      if (a?.eid || b?.eid) return 0;{
                        return b?.eid?.localeCompare(a?.eid);
                      }
                    })
                    .map((em, index) => {
                      return (
                        <Card
                          key={index}
                          p="1rem"
                          boxShadow="rgba(0, 0, 0, 0.16) 0px 1px 5px"
                          borderRadius="15px"
                          onClick={() => console.log(em)}
                          color={em?.status ? '#ccc' : '#000'}
                        >
                          <Flex justifyContent={'flex-end'}>
                            <Text
                              color={'#fff'}
                              px={2}
                              borderRadius={'10px'}
                              bg={!em?.status ? '#01B574' : '#1A1D1F'}
                            >
                              {em?.status ? 'Non-Active' : 'Active'}
                            </Text>
                          </Flex>
                          <Box m="auto" w="fit-content">
                            <Box
                              border="1px solid lightgray"
                              display="flex"
                              w="40"
                              h="150"
                              m="auto"
                              mb="1rem"
                              justifyContent="center"
                              alignItems="center"
                              overflow="hidden"
                              borderRadius="50%"
                            >
                              <Image
                                src={em?.profileImage}
                                fallbackSrc="/img/user-1.jpg"
                              />
                            </Box>
                          </Box>
                          <Flex justify="center">
                            {em?.eid === User?.userDetail?.eid && (
                              <Text fontWeight={'bold'}>( ตัวเอง )</Text>
                            )}
                          </Flex>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">รหัสพนักงาน</Text>
                            <Text>:</Text>
                            <Text>{em?.eid}</Text>
                          </HStack>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">ชื่อ - นามสกุล</Text>
                            <Text>:</Text>
                            <Text>
                              {em?.fname} {em?.lname}
                            </Text>
                          </HStack>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">ชื่อเล่น</Text>
                            <Text>:</Text>
                            <Text>{em?.nickname}</Text>
                          </HStack>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">แผนก</Text>
                            <Text>:</Text>
                            <Text>{em?.department}</Text>
                          </HStack>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">ตำแหน่ง</Text>
                            <Text>:</Text>
                            <Text>{em?.position}</Text>
                          </HStack>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">หมายเลขโทรศัพท์</Text>
                            <Text>:</Text>
                            <Link href={`tel:${em?.phone}`}>
                              <Text>{em?.phone || '-'}</Text>
                            </Link>
                          </HStack>
                          <HStack alignItems={'flex-start'}>
                            <Text minW="7.25rem">วันที่สร้าง</Text>
                            <Text>:</Text>
                            <Text>
                              {dayjs(em?.createdAt).format('DD/MM/YYYY')}
                            </Text>
                          </HStack>
                          <Flex pt="1rem" justify="center">
                            <Button
                              _active={{ opacity: 0.8 }}
                              mr="0.5rem"
                              w="100%"
                              border="1px solid white"
                              bg="#1A1D1F"
                              noOfLines={1}
                              borderRadius="10px"
                              h="3rem"
                            >
                              <EmployeeDetail
                                color="#FFFFFF"
                                data={em}
                                reload={getEmployee}
                              />
                            </Button>
                          </Flex>
                        </Card>
                      );
                    })
                )}
              </Grid>
            </Box>
          )}
          {isLargeScreen && (
            <Table>
              <Thead>
                <Tr bg={bg}>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="center"
                    w="5rem"
                  >
                    ลำดับ
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="center"
                    w="10rem"
                    minW="9rem"
                  >
                    รหัสพนักงาน
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="center"
                    w="10rem"
                    minW="9rem"
                  >
                    สถานะ
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="left"
                    w="10rem"
                    minW="10rem"
                  >
                    ชื่อ - นามสกุล
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="left"
                    w="6rem"
                    minW="7rem"
                  >
                    ชื่อเล่น
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="left"
                    w="10rem"
                    minW="6rem"
                  >
                    แผนก
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="left"
                    w="10rem"
                    minW="6rem"
                  >
                    ตำแหน่ง
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="center"
                    w="11rem"
                    minW="11rem"
                  >
                    หมายเลขโทรศัพท์
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="left"
                    w="13rem"
                    minW="8rem"
                  >
                    วันที่สร้าง
                  </Th>
                  <Th
                    color={color}
                    fontWeight={'normal'}
                    fontSize={'16px'}
                    fontFamily={'inherit'}
                    textAlign="center"
                    w="8rem"
                    minW="5rem"
                  >
                    จัดการ
                  </Th>
                </Tr>
              </Thead>

              <Tbody>
                {isLoading ? (
                  <Tr>
                    <Td colSpan={9} textAlign="center">
                      <Spinner />
                    </Td>
                  </Tr>
                ) : filterEm?.length === 0 ? (
                  <Tr>
                    <Td colSpan={9} textAlign="center">
                      ไม่มีข้อมูลพนักงาน
                    </Td>
                  </Tr>
                ) : (
                  currentItems
                    .sort((a, b) => {
                      return b.eid.localeCompare(a.eid);
                    })
                    .map((em, index) => {
                      const count = currentItems.length;
                      const itemIndex = startIndex + (count - index);
                      return (
                        <Tr key={index} _hover={{ bg: '#0001' }}>
                          <Td textAlign="center">{itemIndex}</Td>
                          <Td textAlign="center">{em?.eid}</Td>
                          <Td textAlign="center">
                            <Text
                              color={'#fff'}
                              h={'2rem'}
                              borderRadius={'9px'}
                              bg={!em?.status ? '#01B574' : '#1A1D1F'}
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                            >
                              {em?.status ? 'Non-Active' : 'Active'}
                            </Text>
                          </Td>

                          <Td textAlign="left">
                            <Text>
                              {em?.fname} {em?.lname}
                            </Text>
                            {em?.eid === User?.userDetail?.eid && (
                              <Text fontWeight={'bold'}>(ตัวเอง)</Text>
                            )}
                          </Td>
                          <Td textAlign="left">{em?.nickname}</Td>
                          <Td textAlign="left">{em?.department}</Td>
                          <Td textAlign="left">{em?.position}</Td>
                          <Td textAlign="center">{em?.phone || '-'}</Td>
                          <Td textAlign="left">
                            {dayjs(em?.createdAt).format('DD/MM/YYYY')}
                          </Td>
                          <Td className="manages">
                            <ManageMenu
                              data={em}
                              reload={getEmployee}
                              disable={em?.eid === User?.userDetail?.eid}
                            />
                          </Td>
                        </Tr>
                      );
                    })
                )}
              </Tbody>
            </Table>
          )}
        </Box>
        {isLargeScreen && (
          <Box>
            <Flex flexDir={['column', 'row', 'row', 'row', 'row', 'row']}>
              <Box>
                <Button
                  _active={{ opacity: 0.8 }}
                  onClick={() => {
                    if (currentPage > 1) {
                      setCurrentPage(currentPage - 1);
                    }
                  }}
                  disabled={currentPage === 1}
                  mt="2"
                  mr="1"
                  bg="none"
                  borderRadius="50%"
                  size="sm"
                >
                  {currentPage > 1 ? <FaAngleLeft /> : null}
                </Button>
                {pages.map((page: any, index) => (
                  <Button
                    _active={{ opacity: 0.8 }}
                    key={index}
                    onClick={() => setCurrentPage(page)}
                    disabled={page === currentPage || page === '...'}
                    mt="2"
                    mr="1"
                    borderRadius="50%"
                    bg={page === currentPage ? 'red' : '#1A1D1F'}
                    color="#fff"
                    _hover={{ opacity: 0.8 }}
                    size="sm"
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  _active={{ opacity: 0.8 }}
                  onClick={() => {
                    if (currentPage < totalPages) {
                      setCurrentPage(currentPage + 1);
                    }
                  }}
                  disabled={currentPage === totalPages}
                  mt="2"
                  bg="none"
                  borderRadius="50%"
                  size="sm"
                >
                  {currentPage < totalPages ? <FaAngleRight /> : null}
                </Button>
              </Box>
              <Flex flexDir={['row', 'row', 'row', 'row', 'row', 'row']}>
                <Text ml="1" mt="1rem" color="gray.500" fontSize="12px">
                  Page {currentPage} of {totalPages}
                </Text>
                <ItemsPerPageSelect
                  itemsPerPage={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                />
              </Flex>
            </Flex>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default EmployeeList;

interface ManageMenuProps {
  data: Employee;
  reload: () => void;
  disable: boolean;
}

const ManageMenu: React.FC<ManageMenuProps> = (props) => {
  const data = props.data;
  const bg = '#1A1D1F';
  const color = '#fff';

  return (
    <Box w="fit-content" m="auto">
      <Menu>
        <MenuButton
          as={Button}
          bg={bg}
          color={color}
          _hover={{ opacity: 0.8 }}
          _active={{ opacity: 1 }}
          borderRadius="10px"
          className="chakra-menu__menu-item"
        >
          <BsThreeDots />
        </MenuButton>
        <MenuList p="0">
          <MenuItem className="datamember">
            <EmployeeDetail
              data={data}
              leftIcon={<BsPerson />}
              color="#228B22"
              reload={props.reload}
            />
          </MenuItem>
        </MenuList>
      </Menu>
    </Box>
  );
};
