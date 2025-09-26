/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { auth } from "../Config/config-db";
import { onAuthStateChanged } from "firebase/auth";
import { getUserDetail } from "./GetAccount";
const AuthCheck = (Auth: any, navigate: any, toast: any) => {
  return new Promise<void>((resolve, _reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await getUserDetail(user.uid, navigate, Auth, toast);
        Auth.setUser(user.uid);
      } else {
        navigate("/login");
      }
      unsubscribe();
      resolve();
    });
  });
};

export default AuthCheck;
