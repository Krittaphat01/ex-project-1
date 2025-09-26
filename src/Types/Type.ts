import { Firestore } from "firebase/firestore";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Employee = {
  createdAt: string;
  department: string;
  eid: string;
  email: string;
  fname: string;
  lname: string;
  nickname: string;
  position: string;
  role: "Employee" | "Manager"  | "Admin";
  uid: string;
  status: boolean;
  ssid?: string;
  profileImage?: string;
  dob?: string;
  docId?: string;
  phone?: string;
  line?: string;
  address?: string;
  emailContact?: string;
  updatedAt?: string;
};

// department: "develop";
// dob: "2016-06-14";
// fname: "Hic consequat Earum";
// line: "Numquam itaque dolor";
// lname: "Voluptatem ea amet";
// nickname: "Quam distinctio Et ";
// phone: "Aut nulla voluptate ";
// position: "Enim anim corrupti ";
// role: "Employee";
// ssid: "Voluptatem ullamco i";

export type Leave = {
  id(db: Firestore, arg1: string, id: any): unknown;
  leaveTimeInMinutes(leaveTimeInMinutes: any): number;
  eid: string;
  name: string;
  nickname: string;
  department: string;
  leaveSendDate: any;
  leaveType: string;
  leaveTypeOther?: string;
  leaveTime: string;
  leaveDateStart: any;
  leaveDateEnd: any;
  leaveCount: any;
  reason: string;
  status: string;
  approver?: string;
  updatedAt?: string;
  archive: false | boolean;
  approveAt?: string;
};

export interface UserContextType {
  userDetail: Employee;
  setUser: (_userDetail: Employee | null) => void;
  clearUser: () => void;
}

export type MessageValue = {
  section: string;
  title: string;
  detail: string;
  refImg: string;
  createdAt: Date;
  create: number;
  status: boolean;
  isRead?: boolean;
  uid?: string;
};
