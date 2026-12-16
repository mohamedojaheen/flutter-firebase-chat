# Flutter Firebase Chat

**A real-time one-to-one messaging app with presence, typing indicators and read receipts.**

![Flutter](https://img.shields.io/badge/Flutter-02569B?logo=flutter&logoColor=white) ![Dart](https://img.shields.io/badge/Dart-0175C2?logo=dart&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white)

## Features

- Email and password sign-up and sign-in
- Real-time messaging on Cloud Firestore
- Online status and last seen, using the Realtime Database
- "Typing..." indicator
- Read receipts
- Push notifications through a Cloud Function
- True-black dark theme

## Architecture

```mermaid
flowchart LR
    A[Flutter app] --> B[Firebase Auth]
    A --> C[(Cloud Firestore<br/>users and messages)]
    A --> D[(Realtime Database<br/>presence and typing)]
    C --> E[Cloud Function]
    E --> F[Push notification]
    F --> A
```

## Run it

```bash
git clone https://github.com/mohamedojaheen/flutter-firebase-chat.git
cd flutter-firebase-chat
flutter pub get
dart pub global activate flutterfire_cli
flutterfire configure        # creates your own Firebase config
flutter run
```

In the Firebase console, enable Email/Password authentication, Firestore and the Realtime Database, and write security rules that limit each user to their own chats before using it with real people.

## Download

[Android APK, v1.0.0](https://github.com/mohamedojaheen/flutter-firebase-chat/releases/tag/v1.0.0)
