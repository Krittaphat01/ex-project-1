import { Box } from "@chakra-ui/react"
const ProfileBar: React.FC = () => {
  return (
    <Box
      h="2rem"
      borderRadius="50%"
      overflow="hidden"
      w="2rem"
      border="1px solid #0005"
      display="flex"
      justifyContent="center"
      alignItems="center"
      mb="0.75rem"
    ></Box>
  )
}

export default ProfileBar
