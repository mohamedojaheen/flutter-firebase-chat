const functions = require("firebase-functions/v1");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendChatNotification = functions.firestore
    .document("chats/{chatId}/messages/{messageId}")
    .onCreate(async (snapshot, context) => {
      const message = snapshot.data();
      const receiverId = message.receiverId;
      const senderId = message.senderId;

      // 1. Get Receiver's FCM Token
      const receiverDoc = await admin.firestore()
          .collection("users")
          .doc(receiverId)
          .get();

      if (!receiverDoc.exists) {
        console.log("No receiver found");
        return null;
      }

      const token = receiverDoc.data().fcmToken;
      if (!token) {
        console.log("No token found for receiver");
        return null;
      }

      // 2. Get Sender's Name
      const senderDoc = await admin.firestore()
          .collection("users")
          .doc(senderId)
          .get();

      const senderName = senderDoc.exists ?
        senderDoc.data().name : "New Message";

      // 3. Build the message. Data values must be strings.
      const notification = {
        token,
        notification: {
          title: senderName,
          body: String(message.text),
        },
        data: {
          senderId: String(senderId),
          chatId: String(context.params.chatId),
        },
        android: {
          priority: "high",
          notification: {
            channelId: "high_importance_channel",
            sound: "default",
            clickAction: "FLUTTER_NOTIFICATION_CLICK",
          },
        },
        apns: {payload: {aps: {sound: "default"}}},
      };

      // 4. Send it with the FCM HTTP v1 API
      try {
        return await admin.messaging().send(notification);
      } catch (error) {
        console.error("Error sending notification:", error);
        // Forget tokens that no longer belong to a device.
        if (error.code === "messaging/registration-token-not-registered") {
          await receiverDoc.ref.update({
            fcmToken: admin.firestore.FieldValue.delete(),
          });
        }
        return null;
      }
    });