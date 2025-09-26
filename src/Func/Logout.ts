/* eslint-disable @typescript-eslint/no-explicit-any */
import { signOut } from "firebase/auth";
import { auth } from "../Config/config-db";

export default function Logout(User: any, navigate: any) {
  User.clearUser();
  signOut(auth);
  navigate("/login");
}
