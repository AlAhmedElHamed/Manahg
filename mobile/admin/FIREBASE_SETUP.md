# Firebase Cloud Messaging Setup Guide

## Overview

This guide provides instructions for completing the Firebase Cloud Messaging (FCM) setup for the CourseFunnels Admin Mobile App. The code implementation for FCM has been completed, but you need to create a Firebase project and add the configuration files to enable push notifications.

## Prerequisites

- A Google account
- Access to the [Firebase Console](https://console.firebase.google.com/)

## Setup Steps

### 1. Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard to create your project
4. Accept the Firebase terms

### 2. Register Your App with Firebase

#### For Android:

1. In the Firebase console, click the Android icon (⚙️) to launch the setup workflow
2. Enter your app's package name: `com.example.admin_app` (or your custom package name if changed)
3. Enter a nickname for your app (optional)
4. Enter your app signing certificate SHA-1 (optional for FCM, required for other Firebase services)
5. Click "Register app"
6. Download the `google-services.json` file
7. Place the file in the `android/app` directory of your Flutter project

#### For iOS:

1. In the Firebase console, click the iOS icon (⚙️) to launch the setup workflow
2. Enter your app's bundle ID (found in your Xcode project settings)
3. Enter a nickname for your app (optional)
4. Enter your App Store ID (optional)
5. Click "Register app"
6. Download the `GoogleService-Info.plist` file
7. Place the file in the `ios/Runner` directory of your Flutter project
8. Open Xcode, right-click on the Runner directory, select "Add Files to 'Runner'", and add the downloaded file

### 3. Update Android Configuration

1. Open `android/build.gradle` and ensure the Google services plugin is added:

```gradle
buildscript {
    dependencies {
        // ... other dependencies
        classpath 'com.google.gms:google-services:4.3.15'
    }
}
```

2. Open `android/app/build.gradle.kts` and add the Google services plugin at the top:

```kotlin
plugins {
    id("com.android.application")
    id("kotlin-android")
    id("com.google.gms.google-services") // Add this line
    id("dev.flutter.flutter-gradle-plugin")
}
```

### 4. Update iOS Configuration

1. Open `ios/Runner/AppDelegate.swift` and update it to initialize Firebase:

```swift
import Flutter
import UIKit
import Firebase

@main
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    FirebaseApp.configure() // Add this line
    GeneratedPluginRegistrant.register(with: self)
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}
```

2. Enable push notification capabilities in Xcode:
   - Open your project in Xcode
   - Select the Runner target
   - Go to the "Signing & Capabilities" tab
   - Click "+ Capability" and add "Push Notifications"
   - Also add "Background Modes" and check "Remote notifications"

### 5. Generate Firebase Configuration File

Run the FlutterFire CLI to generate the `firebase_options.dart` file:

```bash
dart pub global activate flutterfire_cli
flutterfire configure --project=your-firebase-project-id
```

This will replace the placeholder `firebase_options.dart` file with the actual configuration.

### 6. Test Push Notifications

1. Run your app on a physical device
2. Check the console logs to see if the FCM token is generated successfully
3. Go to the Firebase Console > Cloud Messaging > Send your first message
4. Create a new notification and send it to your app

## Troubleshooting

- If you don't receive notifications, check that you've granted notification permissions on your device
- Verify that the FCM token is being generated correctly (check the debug console)
- Make sure the app is properly registered with Firebase and the configuration files are in the correct locations
- For iOS, ensure that you've uploaded your APNs certificate to Firebase

## Additional Resources

- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [FlutterFire Documentation](https://firebase.flutter.dev/docs/messaging/overview)