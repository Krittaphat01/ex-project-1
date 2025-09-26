import { Box, Flex, Text } from '@chakra-ui/react';

const Hearder = () => {
  return (
    <Box
      bg="#1A1D1F"
      top="0"
      color="white"
      position="fixed"
      w="100%"
      h="7rem"
      zIndex="1"
    >
      <Flex justify="center" mt="2rem">
        <Text fontSize={['22px', '22px', '28px', '28px', '28px', '28px']}>
          ภาพรวม
        </Text>
      </Flex>
    </Box>
  );
};

export default Hearder;
