/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import classes from './App.module.css';

import { Box } from '@chakra-ui/react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useContext, useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import CreateEmployee from './Components/Employee/createEmployee';
import Timeclock from './Pages/CheckInOut';
import FormAddLeave from './Components/Leaves/FormAddLeave';
import { auth, db } from './Config/config-db';
import { UserContext } from './Context/UserContext';
import MainLayout from './Layout/MainLayout';
import Form from './Pages/BirthDate/Form';
import List from './Pages/BirthDate/List';
import Dashboard from './Pages/Dashboard/Dashboard';
import EmployeeList from './Pages/EmployeeList';
import Login from './Pages/Login';
import NewsMessage from './Pages/Message/NewsMessage';
import AddMessage from './Pages/Message/component/AddMessage';
import DetailNews from './Pages/Message/component/DetailNews';
import Profile from './Pages/Profile/Profile';
import Report from './Pages/Report/Report';
import { Employee } from './Types/Type';
import Profileuser from './Pages/Profile/Profilesuser';
import Resetpassword from './Pages/Resetpassword';
import EditNewsPage from './Pages/Message/edit_news_message/edit_news_page';
import DetailEditNews from './Pages/Message/edit_news_message/edit_detail_new';
import History from './Pages/CheckInOut/history';
import CheckInWithLocation from './Pages/CheckInOut/locationCheckIn';
import CheckOutWithLocation from './Pages/CheckInOut/CheckOutWithLocation';
import Successfully from './Pages/CheckInOut/clockInSuccessfully';
import ClockOutSuccessfully from './Pages/CheckInOut/clockOutSuccessfully';
import EmployeeSearch from './Pages/Search/index';
import EmployeeDetail from './Pages/Search/EmployeeDetaill';

interface AppProps {
  reload: () => void;
}

const App: React.FC<AppProps> = (props) => {
  const User = useContext(UserContext);
  const navigate = useNavigate();
  const [userDetail, setUSerDetail] = useState<any>(null);
  const [isFetching, setIsFetching] = useState<boolean>(false);

  // === functions ===
  const checkLogin = () => {
    setIsFetching(true);
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate('/login');
      } else {
        const getUserProfile = (
          await getDoc(doc(db, 'Profile', user.uid))
        ).data();

        User.setUser({ ...getUserProfile, uid: user?.uid } as Employee);
        setUSerDetail({ ...getUserProfile, uid: user?.uid });

        setIsFetching(false);
        if (
          getUserProfile?.role === 'Manager' ||
          getUserProfile?.role === 'Admin'
        ) {
          navigate('/newsmessage');
        }
      }
    });
  };
  //====== useEffect =====
  useEffect(() => {
    checkLogin();
  }, []);

  return (
    <Box
      h={'100dvh'}
      w={'100vw'}
      position="relative"
      className={classes.mainBox}
      overflowX={'hidden'}
    >
      <Routes>
        {!userDetail && !isFetching ? (
          <Route path="/login" element={<Login />} />
        ) : (
          <>
            <Route path="/login" element={<Login />} />

            <Route path="/resetpassword" element={<Resetpassword />} />
            <Route
              path="/dashboard"
              element={
                <MainLayout userDetail={userDetail}>
                  <Dashboard checkLogin={checkLogin} userDetail={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/formLeave"
              element={
                <MainLayout userDetail={userDetail}>
                  <FormAddLeave user={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/timeclock"
              element={
                <MainLayout userDetail={userDetail}>
                  <Timeclock user={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/timeclock/history"
              element={
                <MainLayout userDetail={userDetail}>
                  <History user={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/timeclock/withlocation"
              element={
                <MainLayout userDetail={userDetail}>
                  <CheckInWithLocation user={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/timeclock/withlocationout"
              element={
                <MainLayout userDetail={userDetail}>
                  <CheckOutWithLocation user={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/timeclock/withlocation/successfully"
              element={
                <MainLayout userDetail={userDetail}>
                  <Successfully />
                </MainLayout>
              }
            />
            <Route
              path="/timeclock/withlocationout/checkoutsuccessfully"
              element={
                <MainLayout userDetail={userDetail}>
                  <ClockOutSuccessfully />
                </MainLayout>
              }
            />


            <Route
              path="/leaveReport"
              element={
                <MainLayout userDetail={userDetail}>
                  <Report
                    userDetail={userDetail}
                    callType="all"
                    reload={props.reload}
                  />
                </MainLayout>
              }
            />
            <Route
              path="/personalReport"
              element={
                <MainLayout userDetail={userDetail}>
                  <Report
                    userDetail={userDetail}
                    callType="personal"
                    reload={props.reload}
                  />
                </MainLayout>
              }
            />
            <Route
              path="/employee-search"
              element={
                <MainLayout userDetail={userDetail}>
                  <EmployeeSearch />
                </MainLayout>
              }
            />

            <Route
              path="/employee-detail"
              element={
                <MainLayout userDetail={userDetail}>
                  <EmployeeDetail />
                </MainLayout>
              }
            />
            <Route
              path="/profile"
              element={
                <MainLayout userDetail={userDetail}>
                  <Profile />
                </MainLayout>
              }
            />

            <Route path="/profile-user" element={<Profileuser />} />
            <Route path="/create-employee" element={<CreateEmployee />} />

            <Route
              path="/employeeList"
              element={
                <MainLayout userDetail={userDetail}>
                  <EmployeeList
                    userDetail={{
                      role: '',
                      userDetail: undefined,
                    }}
                  />
                </MainLayout>
              }
            />
            <Route
              path="/listDob"
              element={
                <MainLayout userDetail={userDetail}>
                  <List />
                </MainLayout>
              }
            />
            <Route
              path="/dobForm"
              element={
                <MainLayout userDetail={userDetail}>
                  <Form userDetail={userDetail} />
                </MainLayout>
              }
            />
            <Route
              path="/employeeList/addEmployee"
              element={<CreateEmployee />}
            />
            <Route
              path="/newsmessage"
              element={
                <MainLayout userDetail={userDetail}>
                  <NewsMessage />
                </MainLayout>
              }
            />
            <Route
              path="/addmessage"
              element={
                <MainLayout userDetail={userDetail}>
                  <AddMessage />
                </MainLayout>
              }
            />
            <Route
              path="/newsmessage/:detailnews"
              element={
                <MainLayout userDetail={userDetail}>
                  <DetailNews />
                </MainLayout>
              }
            />
            <Route
              path="/editnews"
              element={
                <MainLayout userDetail={userDetail}>
                  <EditNewsPage />
                </MainLayout>
              }
            />
            <Route
              path="/editnews/:detailnews"
              element={
                <MainLayout userDetail={userDetail}>
                  <DetailEditNews />
                </MainLayout>
              }
            />
          </>
        )}
      </Routes>
    </Box>
  );
};

export default App;
