# Affiliate Mobile App - High-Level Plan

## Purpose
To provide affiliates with the tools to track their referrals, earnings, and access marketing materials on the go.

## Target Audience
Marketing affiliates and partners.

## Technology Stack
- **Framework**: Flutter
- **Justification**: Flutter is chosen for its cross-platform capabilities, allowing for a single codebase for both iOS and Android, which speeds up development and reduces maintenance costs. Its rich widget library and high performance make it ideal for building a responsive and modern UI.

## Key Features
- **Affiliate Dashboard**: A comprehensive overview of performance metrics, including real-time tracking of clicks, impressions, sign-ups, and generated commissions. Visual charts and graphs will provide quick insights into trends.
- **Link Generator**: A powerful tool for creating, managing, and customizing unique tracking links. Affiliates can generate links for specific products or campaigns and add custom parameters for detailed tracking.
- **Payout Information**: A secure section for managing financial information. Affiliates can view their complete payment history, see estimated dates for upcoming payouts, and securely manage their bank account or other payment methods.
- **Marketing Assets**: A centralized library of promotional materials. This includes a variety of assets such as banners in different sizes, pre-written email copy, social media posts, and product logos, all easily shareable from the app.
- **Performance Reports**: In-depth analytics and reporting tools. Affiliates can generate detailed reports based on date ranges, campaigns, or specific tracking links to analyze their performance and optimize their marketing strategies.

## Technical Requirements
- **Authentication**: JWT-based authentication for affiliates.
- **API Communication**: Secure REST API with HTTPS.
- **State Management**: Provider or BLoC for state management.
- **Offline Support**: Basic caching of marketing assets and dashboard data for offline viewing. Full offline functionality is not a priority for the initial release.
- **Push Notifications**: Firebase Cloud Messaging (FCM) for commission alerts and news.

## Tasks and Subtasks
- **Epic: Project Setup**
    - Initialize Flutter project.
    - Set up CI/CD pipeline.
- **Epic: Authentication**
    - Implement login screen UI for affiliates.
    - Integrate with authentication API endpoint.
    - Implement session management.
- **Epic: Affiliate Dashboard**
    - Develop UI for the main dashboard.
    - Implement API integration for fetching and displaying affiliate stats.
    - Implement UI for viewing earnings and payout history.