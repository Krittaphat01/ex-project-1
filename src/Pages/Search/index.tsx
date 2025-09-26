import { useState, useEffect } from "react";
import { Box, Input, List, ListItem, useDisclosure, Spinner } from "@chakra-ui/react";
import EmployeeModal from "../../Components/Employee/EmployeeModal";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../Config/config-db"; // อย่าลืมเปลี่ยน path ให้ตรงกับไฟล์ config ของคุณ
import { Employee } from "../../Types/Type";

const EmployeeSearch = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();

  useEffect(() => {
    const fetchEmployees = async () => {
      const querySnapshot = await getDocs(collection(db, "Profile"));
      const fetchedEmployees: Employee[] = querySnapshot.docs.map((doc) => ({
        ...(doc.data() as Employee),
        docId: doc.id,
      }));
      setEmployees(fetchedEmployees);
      setLoading(false);
    };

    fetchEmployees();
  }, []);

  const handleSelectEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    onOpen();
  };

  const filteredEmployees = employees.filter((emp) =>
    `${emp.fname} ${emp.lname}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box p={5} maxW="400px" mx="auto">
      <Input
        placeholder="ค้นหาชื่อพนักงาน..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        mb={3}
      />

      {loading ? (
        <Spinner />
      ) : (
        searchTerm && (
          <List border="1px solid #ccc" borderRadius="md">
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((emp) => (
                <ListItem
                  key={emp.uid}
                  p={3}
                  borderBottom="1px solid #ccc"
                  cursor="pointer"
                  _hover={{ background: "gray.100" }}
                  onClick={() => handleSelectEmployee(emp)}
                >
                  {emp.fname} {emp.lname} ({emp.nickname})
                </ListItem>
              ))
            ) : (
              <ListItem p={3} textAlign="center">
                ไม่พบพนักงาน
              </ListItem>
            )}
          </List>
        )
      )}

      <EmployeeModal isOpen={isOpen} onClose={onClose} employee={selectedEmployee} />
    </Box>
  );
};

export default EmployeeSearch;
