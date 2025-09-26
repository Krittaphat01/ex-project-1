/* eslint-disable @typescript-eslint/no-explicit-any */
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../Config/config-db";
import { Employee } from "../Types/Type";
import { deleteUser, onAuthStateChanged, signOut } from "firebase/auth";

export const getUserDetail = async (
  uid: any,
  navigate: any,
  User: any,
  toast: any,
  fromLogin?: boolean
) => {
  if (uid !== "") {
    const userDoc = doc(db, "Profile", uid);
    await getDoc(userDoc).then((u) => {
      if (u.exists()) {
        User.setUser(uid, u.data() as Employee);
        onAuthStateChanged(auth, (e) => {
          if (e) {
            if (fromLogin) {
              toast({
                title: "Login สำเร็จ",
                status: "success",
                duration: 2000,
                position: "top",
                isClosable: true,
              });
              navigate("/");
            }
          }
        });
      } else {
        User.clearUser();
        deleteUser(auth.currentUser!);
        signOut(auth);
        toast({
          title: "Login ไม่สำเร็จ",
          description: "Email หรือ รหัสผ่านไม่ถูกต้อง",
          status: "error",
          duration: 3000,
          position: "top",
          isClosable: true,
        });
        navigate("/login");
      }
    });
  } else {
    navigate("/login");
  }
};
