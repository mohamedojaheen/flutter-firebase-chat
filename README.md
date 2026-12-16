# Flutter Firebase Chat

**A real-time one-to-one messenger for Android with presence, typing indicators, read receipts and push notifications.**

[![Tests](https://github.com/mohamedojaheen/flutter-firebase-chat/actions/workflows/ci.yml/badge.svg)](https://github.com/mohamedojaheen/flutter-firebase-chat/actions/workflows/ci.yml) ![Flutter](https://img.shields.io/badge/Flutter-02569B?logo=flutter&logoColor=white) ![Dart](https://img.shields.io/badge/Dart-0175C2?logo=dart&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white) ![Cloud Functions](https://img.shields.io/badge/Cloud%20Functions-4285F4?logo=googlecloud&logoColor=white)

## Features

- Email and password sign-up and sign-in
- Contact list with each person's online state
- Real-time messages
- "Typing..." indicator
- Read receipts
- Online status and last seen
- Push notifications, shown in the foreground too
- True-black theme for OLED screens

## Architecture

```mermaid
flowchart LR
    A[Flutter app] --> B[Firebase Auth]
    A <--> C[(Cloud Firestore<br/>profiles, messages)]
    A <--> D[(Realtime Database<br/>presence, typing)]
    C -- new message --> E[Cloud Function]
    E --> F[Firebase Cloud Messaging]
    F --> A
```

Two databases on purpose: Firestore for data that must persist and be queried, the Realtime Database for fast, short-lived signals.

## Data model

| Location | Fields |
|---|---|
| `users/{uid}` | `name`, `email`, `createdAt`, `status`, `fcmToken` |
| `chats/{room}/messages/{id}` | `text`, `senderId`, `receiverId`, `timestamp`, `read` |
| `typing/{room}/{uid}` | `isTyping` |
| `status/{uid}` | `isOnline`, `lastSeen` |

## Project structure

```
lib/
  main.dart                         App start, theme, routing
  screens/auth_screen.dart          Sign in and register
  screens/home_screen.dart          Contacts and presence
  screens/chat_screen.dart          Messages, typing, receipts
  services/notification_service.dart
functions/index.js                  Sends a notification for each new message
```

Main packages: `firebase_auth`, `cloud_firestore`, `firebase_database`, `firebase_messaging`, `flutter_local_notifications`, `provider`, `intl`.

## Run it

```bash
git clone https://github.com/mohamedojaheen/flutter-firebase-chat.git
cd flutter-firebase-chat
flutter pub get
dart pub global activate flutterfire_cli
flutterfire configure
flutter run
```

In the Firebase console enable **Email/Password** sign-in, **Firestore** and the **Realtime Database**. For notifications:

```bash
cd functions && npm install && firebase deploy --only functions
```

No Firebase keys are committed; `flutterfire configure` creates your own.

## Notifications

`functions/index.js` sends through the FCM HTTP v1 API with `messaging().send()`, on the app's high-importance channel, and deletes device tokens that are no longer registered. It replaces `sendToDevice`, which Firebase has retired.

## Tests

`node --test functions/test/*.test.js` runs the function against in-memory stand-ins: the message it builds, a receiver without a token, and removal of a dead token. It has not been run against a live Firebase project.

## Before real use

- Write security rules so users can read only their own conversations. Test mode leaves everything open.
- Messages are not end-to-end encrypted.
