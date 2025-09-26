const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({ origin: true });
const { FieldValue } = require('firebase-admin/firestore');

admin.initializeApp();

exports.createUser = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      if (req.method !== 'POST') {
        return res.status(405).json({ data: { success: false, message: 'Method Not Allowed' } });
      }

      const { formOneData, formTwoData } = req.body.data;
      if (!formOneData || !formTwoData || !formTwoData.email || !formTwoData.password) {
        return res.status(400).json({ data: { success: false, message: 'Missing required fields: formOneData or formTwoData.' } });
      }

      console.log('Creating user with email:', formTwoData.email);

      const userRecord = await admin.auth().createUser({
        email: formTwoData.email,
        password: formTwoData.password,
      });

      const userData = {
        uid: userRecord.uid,
        ...formOneData,
        createdAt: FieldValue.serverTimestamp(), 
      };

      await admin.firestore().collection('Profile').doc(userRecord.uid).set(userData);

      console.log('Successfully created new user:', userData);

      // ส่งการตอบกลับสำเร็จพร้อมฟิลด์ data
      res.status(200).json({
        data: {
          success: true,
          message: 'User created successfully',
          uid: userRecord.uid,
          email: userRecord.email,
        }
      });
      
      
    } catch (error) {
      console.error('Error creating user:', error.message);

      // ส่งการตอบกลับข้อผิดพลาดพร้อมฟิลด์ data
      return res.status(500).json({ data: { success: false, message: error.message } });
    }
  });
});

exports.delUser = functions.https.onCall(async (data, context) => {
  const uid = data.uid;

  try {
    // ลบผู้ใช้จาก Firebase Authentication (รวมถึง email และ password)
    await admin.auth().deleteUser(uid);
    return { message: 'User successfully deleted' };
  } catch (error) {
    return { error: `Error deleting user: ${error.message}` };
  }
});


