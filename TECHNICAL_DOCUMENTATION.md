# WellFed Technical Documentation

This document provides comprehensive technical documentation for the WellFed application, covering all aspects of the system architecture, components, workflows, and implementation details.

## Table of Contents

1. [Frontend](#frontend)
    - [Overview](#frontend-overview)
    - [Technology Stack](#frontend-technology-stack)
    - [Architecture](#frontend-architecture)
    - [Authentication System](#authentication-system)
    - [Authentication with Stripe](#authentication-with-stripe)
2. [Backend](#backend)
   - [Overview](#overview)
   - [Technology Stack](#technology-stack)
   - [Architecture](#architecture)
   - [API Design](#api-design)
   - [Data Access](#data-access)
   - [Security](#security)
   - [Processes](#processes)
     - [User Signup Journey](#user-signup-journey)
     - [Donation Creation Process](#donation-creation-process)
     - [Geospatial Organization Search](#geospatial-organization-search)
     - [Donation Receipt Validation Process](#donation-receipt-validation-process)
3. [Linode Server](#linode-server)

## Frontend

### Frontend Overview

The WellFed frontend is built using Next.js, a React framework that enables features such as server-side rendering and
static site generation, with TypeScript for type safety. The frontend is designed to provide a seamless and responsive
user experience while interfacing with the backend services.

### Frontend Technology Stack

#### Next.js (React Framework)

Next.js provides the foundation for the WellFed frontend:

- **Version**: 14.x
- **Key Features**:
    - Server-side rendering for improved performance and SEO
    - Static site generation for fast loading pages
    - API routes for backend functionality
    - File-based routing for simplified navigation
    - Built-in image optimization

#### TypeScript

TypeScript enhances the development experience with static typing:

- **Benefits**:
    - Type safety for reducing runtime errors
    - Better IDE support and code completion
    - Enhanced code documentation through types
    - Improved refactoring capabilities

#### State Management

- **React Context API**: Used for global state management
    - Authentication state
    - Theme (dark/light mode)
    - Subscription status

- **React Hooks**: Custom hooks for local and shared state
    - `useState` for component-level state
    - `useEffect` for side effects
    - `useContext` for accessing context data
    - Custom hooks for business logic abstraction

#### UI Components

- **CSS Modules**: Scoped styling for components
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Custom Components**: Reusable UI elements built in-house
- **Icons**: React Icons for consistent iconography

#### External Integrations

- **Firebase**: Authentication and user management
- **Stripe**: Subscription management and payment processing
- **MapBox**: Interactive maps for location-based features
- **AWS S3**: Document storage and retrieval

### Frontend Architecture

The frontend follows a component-based architecture with clear separation of concerns:

1. **Page Layer**:
    - Next.js pages defining routes
    - Layout components for consistent UI structure
    - Server-side data fetching where appropriate

2. **Component Layer**:
    - Reusable UI components
    - Feature-specific components
    - Form handlers and validation

3. **State Management Layer**:
    - Context providers for global state
    - Custom hooks for shared logic
    - Local component state

4. **Service Layer**:
    - API client functions
    - External service integrations
    - Utility functions

```
+-------------------+
|                   |
|  Pages            |
|  (Next.js Routes) |
|                   |
+-------------------+
         |
         v
+-------------------+      +-------------------+
|                   |      |                   |
|  Components       |<---->|  Context          |
|  (React)          |      |  (Global State)   |
|                   |      |                   |
+-------------------+      +-------------------+
         |
         v
+-------------------+
|                   |
|  Services         |
|  (API Clients)    |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Backend API      |
|                   |
+-------------------+
```

### Authentication System

WellFed implements a robust authentication system using Firebase Authentication with client-side caching to improve
performance and reduce API calls.

#### Authentication Components

1. **AuthContext**:
    - Central provider for authentication state
    - Manages user login, logout, and signup
    - Handles caching of authentication data
    - Provides business status information

2. **Custom Hooks**:
    - `useAuth`: Access authenticated user and authentication methods
    - `useSubscriptionStatus`: Check Stripe subscription status

3. **Guards**:
    - `SubscriptionGuard`: Protect routes requiring active subscription
    - Component-level conditional rendering based on auth state

#### Authentication Flow

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  User Credentials +----->+  Firebase Auth    +----->+  Local Cache      |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
                                     |                          |
                                     v                          v
                           +-------------------+      +-------------------+
                           |                   |      |                   |
                           |  AuthContext      |<---->+  Backend User     |
                           |  State Update     |      |  Verification     |
                           |                   |      |                   |
                           +-------------------+      +-------------------+
                                     |
                                     v
                           +-------------------+
                           |                   |
                           |  Protected Routes |
                           |  & Components     |
                           |                   |
                           +-------------------+
```

#### Caching Strategy

To reduce Firebase API calls and improve performance:

1. **Cache Storage**:
    - Authentication data stored in localStorage
    - 24-hour expiration for cached data
    - Includes user details and verification status

2. **Cache Validation**:
    - Timestamp-based expiration checks
    - Cache cleared on logout
    - Automatic refresh when expired

3. **Fallback Mechanism**:
    - Uses cached data during Firebase token re-validation
    - Prevents unnecessary logouts during intermittent connectivity issues

### Authentication with Stripe

WellFed implements a comprehensive subscription management system that integrates Firebase Authentication with Stripe
for payment processing. This system enables access control to premium features based on active subscription status.

#### Overview Diagram

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Firebase Auth    |<---->|  SubscriptionGuard+----->+  Protected        |
|  (User Identity)  |      |  Component        |      |  Content          |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
         ^                          ^                          ^
         |                          |                          |
         v                          |                          |
+-------------------+               |                          |
|                   |               |                          |
|  AuthContext      +--------------+                           |
|  (State Manager)  |                                          |
|                   |                                          |
+-------------------+                                          |
         ^                                                     |
         |                                                     |
         v                                                     |
+-------------------+      +-------------------+               |
|                   |      |                   |               |
|  useSubscription  |<---->+  Stripe Backend   |               |
|  Status Hook      |      |  API              |               |
|                   |      |                   |               |
+-------------------+      +-------------------+               |
         |                                                     |
         v                                                     |
+-------------------+                                          |
|                   |                                          |
|  Client-side      +------------------------------------------+
|  Cache            |
|                   |
+-------------------+
```

#### Key Components

1. **useSubscriptionStatus Hook**:
    - Custom React hook that checks if the user has an active subscription
    - Interacts with backend Stripe API
    - Implements client-side caching to reduce API calls
    - Provides loading, error, and subscription states
    - Exposes a manual refresh function

   ```typescript
   // Key structure of the hook
   interface SubscriptionStatusResult {
     isSubscribed: boolean;
     loading: boolean;
     error: string | null;
     refreshSubscriptionStatus: () => Promise<void>;
   }
   ```

2. **SubscriptionGuard Component**:
    - Higher-order component that protects premium content
    - Uses the useSubscriptionStatus hook to check subscription status
    - Handles loading states and redirection
    - Displays subscription prompts for non-subscribers
    - Prevents unauthorized access to premium features

   ```tsx
   // Basic implementation pattern
   <SubscriptionGuard
     title="Subscription Required"
     message="Please subscribe to access this feature"
     returnPath="/"
     returnButtonText="Back to Home"
   >
     {premiumContent}
   </SubscriptionGuard>
   ```

3. **AuthContext Integration**:
    - Manages user authentication state
    - Coordinates with subscription status
    - Provides business status information
    - Handles caching of authentication data
    - Manages login, logout, and signup workflows

#### Subscription Verification Process

The subscription verification process follows these steps:

1. **User Authentication Check**:
    - SubscriptionGuard first verifies user is logged in through AuthContext
    - If not authenticated, redirects to login page with return path
    - Stores current page URL for post-login redirect

2. **Subscription Status Check**:
    - If authenticated, useSubscriptionStatus hook checks subscription
    - Looks for cached subscription status first
    - If no cache or expired, calls backend API

3. **Backend Verification**:
    - Backend queries Stripe API to verify subscription status
    - Checks if subscription is active, past due, or canceled
    - Returns simplified status to frontend

4. **Access Control Decision**:
    - If subscribed, renders protected content
    - If not subscribed, shows subscription prompt
    - If loading, shows optional loading component
    - If error, shows optional fallback content

```
+-------------------+
|                   |
|  Component with   |
|  SubscriptionGuard|
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  User             |            |  Redirect to      |
|  authenticated?   |            |  login page       |
|                   |            |                   |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+     Check   +-------------------+
|                   +------------>+                   |
|  Subscription     |   Cache    |  Return cached    |
|  status cached?   |   Valid    |  status           |
|                   |            |                   |
+-------------------+            +-------------------+
         |
         | No Cache/Expired
         v
+-------------------+
|                   |
|  Call backend API |
|  to check status  |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Active           |            |  Show subscription|
|  subscription?    |            |  prompt           |
|                   |            |                   |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Render protected |
|  content          |
|                   |
+-------------------+
```

#### Client-side Caching Implementation

To reduce API calls and improve performance:

1. **Cache Strategy**:
    - Subscription status cached in localStorage
    - Cache includes timestamp for expiration checking
    - Default 24-hour validity period
    - Cleared on logout or manual refresh

   ```typescript
   // Simplified cache structure
   interface SubscriptionCache {
     isSubscribed: boolean;
     timestamp: number;
     expiresAt: number;
   }
   ```

2. **Cache Management**:
    - Reading: Check for existence, validate expiration
    - Writing: Store with current timestamp and expiration
    - Invalidation: Clear on logout, subscription change, or manual refresh

3. **Performance Benefits**:
    - Reduces API calls to backend
    - Improves perceived performance
    - Prevents unnecessary loading states
    - Reduces Firebase authentication quota usage

#### Loading State Management

The system implements sophisticated loading state management:

1. **Coordinated Loading States**:
    - AuthContext and useSubscriptionStatus hooks coordinate loading
    - Prevents "white flash" during authentication checks
    - Uses refs to track ongoing API calls

2. **User Experience Improvements**:
    - SubscriptionGuard accepts optional loading component
    - Default loading behavior shows nothing to prevent flicker
    - Guards only redirect after confirming authentication state

3. **Error Handling**:
    - Graceful degradation on API errors
    - Cached data used as fallback when API calls fail
    - Clear error messages for debugging

#### Integration with Route Protection

The SubscriptionGuard can be used in multiple ways:

1. **Page-Level Protection**:
    - Wrap entire page components for route-level protection
    - Used in premium feature pages like donation tracking

   ```tsx
   // Example of page-level protection
   function PremiumPage() {
     return (
       <SubscriptionGuard>
         <PremiumFeatureComponent />
       </SubscriptionGuard>
     );
   }
   ```

2. **Component-Level Protection**:
    - Protect specific UI components within pages
    - Allow mixed free/premium content on the same page

   ```tsx
   // Example of component-level protection
   function MixedPage() {
     return (
       <div>
         <FreeComponent />
         <SubscriptionGuard>
           <PremiumComponent />
         </SubscriptionGuard>
       </div>
     );
   }
   ```

3. **Feature-Level Protection**:
    - Use RequiresSubscription annotation for function-level protection
    - Implement in utility functions or hooks

   ```typescript
   // Example of function-level protection
   function @RequiresSubscription premiumFeature() {
     // Premium functionality here
   }
   ```

#### Subscription Prompt Component

The system includes a dedicated SubscriptionPrompt component:

1. **Features**:
    - Customizable title and message
    - Direct link to subscription checkout
    - Optional return button for navigation
    - Consistent styling with application theme

2. **Integration with Stripe Checkout**:
    - Creates Stripe checkout session via backend API
    - Redirects to Stripe-hosted checkout page
    - Handles return URL for post-payment flow
    - Supports coupon codes and promotion tracking

This comprehensive integration between Firebase Authentication and Stripe ensures that WellFed can offer premium
features to paying subscribers while maintaining a seamless user experience and efficient authentication process.

## Backend

### Overview

The WellFed backend is built using Java with the Spring Boot framework, managed with Gradle build system, and uses PostgreSQL as its database. This section provides a comprehensive explanation of the backend architecture and technologies.

### Technology Stack

#### Java

Java is an object-oriented, class-based programming language designed for reliability and portability. In the WellFed application:

- **Version**: Java 21 (Amazon Corretto)
- **Features Used**: 
  - Lambda expressions for functional programming patterns
  - Stream API for data processing
  - Records for immutable data transfer objects
  - Optional for null safety

#### Spring Boot

Spring Boot is an extension of the Spring framework that simplifies the development of production-ready applications.

- **Core Components**:
  - **Spring MVC**: Handles HTTP requests and responses
  - **Spring Data JPA**: Simplifies database operations
  - **Spring Security**: Manages authentication and authorization
  - **Spring AOP**: Implements cross-cutting concerns

- **Key Features**:
  - **Dependency Injection**: Components are loosely coupled through dependency injection
  - **Annotations**: Configuration is primarily annotation-based (`@RestController`, `@Service`, `@Repository`, etc.)
  - **Auto-configuration**: Spring Boot automatically configures the application based on dependencies
  - **Embedded Server**: Includes an embedded Tomcat server for standalone deployment

#### Gradle

Gradle is an advanced build automation tool that manages dependencies, compiles code, runs tests, and packages the application.

- **Build Configuration**: Defined in `build.gradle` files using Groovy or Kotlin DSL
- **Dependency Management**: Handles all third-party libraries and their versions
- **Task Automation**: Custom tasks for building, testing, and deploying
- **Multi-project Builds**: Supports modular architecture with subprojects

#### PostgreSQL Database

PostgreSQL is an advanced open-source relational database system used for data persistence.

- **Extensions**:
  - **uuid-ossp**: Provides functions for UUID generation
  - **postgis**: Adds support for geographic objects and location queries

- **Schema Design**:
  - Normalized tables with appropriate relationships
  - Use of UUIDs as primary keys
  - Spatial data types for location-based features
  - JSON/JSONB columns for flexible data storage

### Architecture

The backend follows a layered architecture pattern:

1. **Controller Layer**: Handles HTTP requests and responses
   - REST endpoints defined with `@RestController`
   - Request validation
   - Response formatting

2. **Service Layer**: Contains business logic
   - Transaction management
   - Business rules implementation
   - Integration with external services

3. **Repository Layer**: Manages data access
   - Spring Data JPA repositories
   - Custom queries
   - Database operations

4. **Domain Layer**: Defines the data model
   - Entity classes mapped to database tables
   - Value objects
   - Domain-specific logic

### API Design

The backend exposes a RESTful API with the following characteristics:

- **Resource-oriented**: Endpoints represent resources (e.g., `/api/donations`)
- **HTTP Methods**: Uses standard HTTP methods (GET, POST, PUT, DELETE)
- **Status Codes**: Appropriate HTTP status codes for different scenarios
- **Content Negotiation**: Supports JSON format
- **Authentication**: JWT-based authentication
- **Documentation**: API endpoints documented with Swagger/OpenAPI

### Data Access

Data persistence is handled through:

- **JPA/Hibernate**: ORM framework for mapping Java objects to database tables
- **Spring Data JPA**: Simplifies repository implementations
- **Connection Pooling**: HikariCP for efficient database connections
- **Migrations**: Database schema evolution managed with Flyway or Liquibase

### Security

The application implements several security measures:

- **Authentication**: JWT-based token authentication
- **Authorization**: Role-based access control
- **Password Encryption**: Bcrypt hashing for password storage
- **HTTPS**: Secure communication over TLS
- **CORS**: Configured Cross-Origin Resource Sharing
- **Input Validation**: Request validation to prevent injection attacks

### Processes

This section documents the key business processes and workflows in the WellFed application.

### User Signup Journey

This section provides a detailed walkthrough of the entire user signup process, from frontend form submission to backend user creation and authentication.

#### Overview Diagram

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Frontend Form    +----->+  Firebase Auth   +-----> +  Backend API      |
|  (Next.js)        |      |                   |      |  (Spring Boot)    |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
        |                          |                          |
        |                          |                          |
        v                          v                          v
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Form Validation  |      |  User Creation    |      |  Address          |
|  & Submission     |      |  & Email Verify   |      |  Validation       |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
                                                              |
                                                              |
                                                              v
                                               +-------------------+
                                               |                   |
                                               |  Database         |
                                               |  Storage          |
                                               |                   |
                                               +-------------------+
```

#### Step 1: User Fills Out Signup Form

**File: `frontend/src/pages/signup.tsx`**
- User enters their information in the signup form
- Form collects:
  - Display Name
  - Email
  - Password
  - Confirm Password
  - Address (Street, City, State, ZIP)
  - EIN (optional, for non-profit organizations)

#### Step 2: Form Validation and Submission

**File: `frontend/src/app/auth/components/SignupHandler.tsx`**

When the user clicks "Sign Up":
1. The `handleSubmit` function is called
2. Form validation occurs in `validateForm` function:
   - Checks if passwords match
   - Validates password strength using `validatePassword` utility

```
+-------------------+
|                   |
|  User clicks      |
|  "Sign Up"        |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Passwords match? |            |  Display Error     |
|                   |            |                    |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
| Password strength |            |  Display Error     |
| requirements met? |            |                    |
|                   |            +-------------------+
+-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Proceed to       |
|  Firebase Auth    |
|                   |
+-------------------+
```

#### Step 3: Firebase Authentication

**File: `frontend/src/app/auth/components/SignupHandler.tsx`**

1. The `createFirebaseUser` function is called
2. Uses Firebase's `createUserWithEmailAndPassword` to create a user in Firebase Auth
3. Updates the user profile with the display name
4. Shows a toast notification "Creating account..."

**File: `frontend/src/config/firebase.ts`**
- Configures Firebase with environment variables
- Sets up authentication persistence to local storage

```
+-------------------+
|                   |
|  Firebase Auth    |
|  API Call         |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  User created     |            |  Handle Error      |
|  successfully?    |            |  (email in use)    |
|                   |            |                    |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Update user      |
|  display name     |
|                   |
+-------------------+
```

#### Step 4: Backend User Creation

**File: `frontend/src/app/auth/components/SignupHandler.tsx`**

1. After Firebase user creation, `handleBackendUserCreation` function is called
2. Shows a toast notification "Validating address..."
3. Calls the `createBackendUser` API function with user data:
   - Firebase UID
   - Email
   - Display Name
   - Email Verification Status
   - Address Information (Street, City, State, ZIP)
   - EIN (if provided)

```
+-------------------+
|                   |
|  Call Backend     |
|  API              |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  POST /api/users  |
|  /create          |
|                   |
+-------------------+
```

#### Step 5: Backend Processing

**File: `backend/src/main/java/com/wellfed/backend/controllers/UserController.java`**

1. The request hits the `createUser` endpoint at `/api/users/create`
2. The controller receives the `UserCreationRequestDTO` with all user data
3. Calls `userService.createUserEntryPoint` with the extracted data

```
+-------------------+
|                   |
|  UserController   |
|  receives request |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Extract data     |
|  from request     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Call UserService |
|  createUserEntry  |
|  Point            |
|                   |
+-------------------+
```

**File: `backend/src/main/java/com/wellfed/backend/services/UserService.java`**

1. `createUserEntryPoint` calls the private `createUser` method
2. The `createUser` method performs several checks:
   - Verifies the user doesn't already exist by Firebase UID
   - Checks if the EIN is already associated with another account
3. Capitalizes address components for standardization
4. Validates and geocodes the address using `AddressValidationService`

```
+-------------------+
|                   |
|  UserService      |
|  createUser       |
|                   |
+-------------------+
         |
         v
+-------------------+     Yes     +-------------------+
|                   +------------>+                   |
|  User already     |            |  Throw Exception   |
|  exists?          |            |                    |
|                   |            +-------------------+
+-------------------+
         |
         | No
         v
+-------------------+     Yes     +-------------------+
|                   +------------>+                   |
|  EIN already      |            |  Throw Exception   |
|  in use?          |            |                    |
|                   |            +-------------------+
+-------------------+
         |
         | No
         v
+-------------------+
|                   |
|  Capitalize       |
|  address          |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Address valid?   |            |  Throw Exception   |
|                   |            |                    |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Geocode address  |
|  (convert to      |
|  coordinates)     |
|                   |
+-------------------+
```

5. Creates a new `UserEntity` with all the provided information
6. Sets the business status based on whether an EIN was provided:
   - With EIN: `NON_PROFIT_VERIFIED` (temporarily set, normally would be `NON_PROFIT_UNVERIFIED`)
   - Without EIN: `FOR_PROFIT`
7. If an EIN is provided, updates the exempt organization table if the EIN exists
8. Saves the user to the database and returns the created entity

```
+-------------------+
|                   |
|  Create User      |
|  Entity           |
|                   |
+-------------------+
         |
         v
+-------------------+     Yes     +-------------------+
|                   +------------>+                   |
|  EIN provided?    |            |  Set as           |
|                   |            |  NON_PROFIT       |
+-------------------+            +-------------------+
         |                                |
         | No                             |
         v                                v
+-------------------+            +-------------------+
|                   |            |                   |
|  Set as           |            |  Update exempt    |
|  FOR_PROFIT       |            |  org table        |
|                   |            |                   |
+-------------------+            +-------------------+
         |                                |
         |                                |
         v                                v
+-------------------+
|                   |
|  Save to          |
|  Database         |
|                   |
+-------------------+
```

#### Step 6: Email Verification

**File: `frontend/src/app/auth/components/SignupHandler.tsx`**

1. After successful backend user creation, sends email verification using Firebase
2. Sets `verificationSent` state to true
3. Shows a success toast "Successfully onboarded!"

```
+-------------------+
|                   |
|  Send Email       |
|  Verification     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Show Success     |
|  Message          |
|                   |
+-------------------+
```

#### Step 7: Error Handling

**File: `frontend/src/app/auth/components/SignupHandler.tsx`**

If any errors occur during the process:
1. Clears any existing toast notifications
2. If backend creation fails:
   - Deletes the Firebase user to maintain consistency
   - Shows appropriate error messages based on the error type:
     - 422: Address validation failed
     - 409: User already exists
     - Other: Generic error message
3. If Firebase creation fails:
   - Shows appropriate error messages:
     - "auth/email-already-in-use": Email already in use
     - Other: Generic error message

```
+-------------------+
|                   |
|  Error occurs     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Clear toast      |
|  notifications    |
|                   |
+-------------------+
         |
         v
+-------------------+     Backend   +-------------------+
|                   +-------------->+                   |
|  Error type?      |              |  Delete Firebase   |
|                   |              |  user              |
+-------------------+              +-------------------+
         |                                  |
         | Firebase                         v
         v                         +-------------------+
+-------------------+              |                   |
|                   |              |  Show specific    |
|  Show specific    |              |  error message    |
|  error message    |              |                   |
|                   |              +-------------------+
+-------------------+
```

#### Complete Flow Diagram

```
+-------------------+
|                   |
|  User fills out   |
|  signup form      |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Form validation  |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Create Firebase  |
|  user             |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Create backend   |
|  user record      |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Validate and     |
|  geocode address  |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Set business     |
|  status           |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Save user to     |
|  database         |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Send email       |
|  verification     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Show success     |
|  message          |
|                   |
+-------------------+
```

### Donation Creation Process

This section provides a detailed walkthrough of the donation creation process, from searching for an organization to recording the donation in the system.

#### Overview Diagram

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Organization     +----->+  Donation Form    +----->+  Backend API      |
|  Search           |      |  Submission       |      |  Processing       |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
        |                          |                          |
        |                          |                          |
        v                          v                          v
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  EIN or Name      |      |  Line Items       |      |  User & Org       |
|  Lookup           |      |  Entry            |      |  Verification     |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
                                                              |
                                                              |
                                                              v
                                               +-------------------+
                                               |                   |
                                               |  Donation         |
                                               |  Storage          |
                                               |                   |
                                               +-------------------+
```

#### Step 1: Organization Search

**Files:**
- `backend/src/main/java/com/wellfed/backend/controllers/DonationController.java`
- `backend/src/main/java/com/wellfed/backend/services/DonationService.java`

Users can search for organizations to donate to using two methods:

1. **EIN Lookup**:
   - User enters an Employer Identification Number (EIN)
   - Frontend calls the `/api/donate/ein-lookup` endpoint
   - `DonationController.lookupByEin()` method handles the request
   - Calls `donationService.einLookupEntryPoint(ein)`
   - Returns a list of matching organizations

2. **Organization Name and State Lookup**:
   - User enters an organization name and selects a state
   - Frontend calls the `/api/donate/organization-lookup` endpoint
   - `DonationController.lookupByStateAndName()` method handles the request
   - Calls `donationService.stateAndNameLookupEntryPoint(state, name)`
   - Returns a list of matching organizations

```
+-------------------+
|                   |
|  User searches    |
|  for organization |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |     EIN      +-------------------+
|  Search method?   +------------>+                   |
|                   |             |  Call EIN lookup  |
+-------------------+             |  endpoint         |
         |                        |                   |
         | Name+State             +-------------------+
         v                                 |
+-------------------+                      |
|                   |                      |
|  Call Name+State  |                      |
|  lookup endpoint  |                      |
|                   |                      |
+-------------------+                      |
         |                                 |
         v                                 v
+-------------------+
|                   |
|  Display matching |
|  organizations    |
|                   |
+-------------------+
```

#### Step 2: Backend Search Processing

**File: `backend/src/main/java/com/wellfed/backend/services/DonationService.java`**

1. **EIN Lookup Process**:
   - `einLookup()` method processes the EIN search
   - Validates that the EIN is not empty
   - Appends a wildcard character (%) to the EIN for partial matching
   - Calls `exemptOrgRepository.findByEinStartsWith(ein)`
   - Converts the database projections to DTOs for the frontend

2. **Name and State Lookup Process**:
   - `stateAndNameLookup()` method processes the name and state search
   - Validates that neither state nor name is empty
   - Appends a wildcard character (%) to the name for partial matching
   - Calls `exemptOrgRepository.findByStateAndNameStartsWith(state, name)`
   - Converts the database projections to DTOs for the frontend

```
+-------------------+
|                   |
|  Validate search  |
|  parameters       |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Parameters       |            |  Throw Exception   |
|  valid?           |            |                    |
|                   |            +-------------------+
+-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Append wildcard  |
|  for partial      |
|  matching         |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Query database   |
|  repository       |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Convert results  |
|  to DTOs          |
|                   |
+-------------------+
```

**File: `backend/src/main/java/com/wellfed/backend/repositories/ExemptOrgRepository.java`**

The repository uses custom SQL queries to find organizations:

1. **EIN Search Query**:
   - Uses a native SQL query with `LIKE` operator for partial matching
   - Filters to include only organizations that:
     - Are not WellFed users, OR
     - Are WellFed users AND are currently accepting donations
   - Limits results to 10 organizations

2. **Name and State Search Query**:
   - Uses a native SQL query with case-insensitive `LIKE` operator
   - Filters by state and ensures address is not null
   - Filters by NTEE codes (National Taxonomy of Exempt Entities) to include only food-related organizations
   - Applies the same WellFed user filtering as the EIN search
   - Limits results to 20 organizations

#### Step 3: Donation Form Submission

After selecting an organization, the user fills out a donation form with:
- The selected organization's EIN
- A list of donated items, each with:
  - Item name
  - Quantity
  - Unit cost
- The user's current timezone (for accurate donation timestamp)

```
+-------------------+
|                   |
|  User selects     |
|  organization     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  User adds        |
|  donation items   |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  User submits     |
|  donation form    |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Frontend calls   |
|  create-donation  |
|  API endpoint     |
|                   |
+-------------------+
```

#### Step 4: Backend Donation Processing

**File: `backend/src/main/java/com/wellfed/backend/controllers/DonationController.java`**

1. The request hits the `createDonation` endpoint at `/api/donate/create-donation`
2. The controller receives:
   - `DonationRequestDTO` with donation details
   - `Authentication` object containing the user's Firebase UID
3. Extracts the Firebase UID from the authentication object
4. Calls `donationService.createDonationEntryPoint(donationRequest, firebaseUid)`
5. Returns a success response

```
+-------------------+
|                   |
| DonationController|
| receives request  |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Extract Firebase |
|  UID from auth    |
|                   |
+-------------------+
         |
         v
+---------------------+
|                     |
| Call DonationService|
| createDonationEntry |
| Point               |
|                     |
+---------------------+
```

**File: `backend/src/main/java/com/wellfed/backend/services/DonationService.java`**

The `createDonation` method performs the following steps:

1. **User Verification**:
   - Retrieves the user entity from the database using Firebase UID
   - Throws `UserNotFoundException` if the user doesn't exist

2. **Organization Verification**:
   - Retrieves the exempt organization entity using the provided EIN
   - Throws `ExemptOrgNotFoundException` if the organization doesn't exist

3. **Donation Event Creation**:
   - Creates a new `DonationEventEntity`
   - Sets the user, donation date (with timezone), and exempt organization
   - Sets the verification status to `UNVERIFIED`
   - Saves the donation event to get its ID

4. **Donation Items Processing**:
   - Initializes a total value counter
   - For each line item in the request:
     - Creates a new `DonationItemEntity`
     - Sets the donation event reference
     - Sets the item name
     - Parses and validates quantity and unit cost
     - Calculates the item's total value and adds to the running total
   - Collects all items into a list

5. **Finalization**:
   - Sets the total value on the donation event
   - Sets the donation items list on the donation event
   - Saves the updated donation event

```
+-------------------+
|                   |
|  Find user by     |
|  Firebase UID     |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  User found?      |            |  Throw User       |
|                   |            |  Not Found        |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Find organization|
|  by EIN           |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Organization     |            |  Throw Org        |
|  found?           |            |  Not Found        |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Create donation  |
|  event entity     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Save donation    |
|  event to get ID  |
|                   |
+-------------------+
```

#### Complete Flow Diagram

```
+-------------------+
|                   |
|  User searches    |
|  for organization |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  User selects     |
|  organization     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  User adds        |
|  donation items   |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Frontend submits |
|  donation request |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Backend verifies |
|  user & org       |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Create donation  |
|  event record     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Process donation |
|  line items       |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Calculate total  |
|  donation value   |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Save donation    |
|  to database      |
|                   |
+-------------------+
```

#### Data Model

The donation process involves several key entities:

1. **DonationRequestDTO**:
   - `ein`: The organization's Employer Identification Number
   - `timeZone`: The user's current timezone
   - `lineItems`: List of items being donated

2. **DonationEventEntity**:
   - References to the donor (UserEntity) and recipient (ExemptOrgEntity)
   - Donation date and time (with timezone)
   - Verification status (UNVERIFIED, VERIFIED, REJECTED)
   - Total donation value
   - List of donation items

3. **DonationItemEntity**:
   - Reference to the parent donation event
   - Item name
   - Quantity
   - Unit cost at the time of donation

This structured approach ensures accurate tracking of donations for tax deduction purposes and nonprofit inventory management.

#### Geospatial Organization Search

This section provides a detailed explanation of how WellFed finds and displays nearby donation-accepting organizations using geospatial queries and optimizations.

##### Overview Diagram

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  User Location    +----->+  Spatial Query    +----->+  Results          |
|  Determination    |      |  Processing       |      |  Transformation   |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
        |                          |                          |
        |                          |                          |
        v                          v                          v
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Bounding Box     |      |  PostGIS          |      |  Response         |
|  Calculation      |      |  Spatial Index    |      |  Formatting       |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
                                                              |
                                                              |
                                                              v
                                               +-------------------+
                                               |                   |
                                               |  Map Display      |
                                               |                   |
                                               +-------------------+
```

##### Technical Foundation: PostGIS and Spatial Data

**PostGIS Overview**:

PostGIS is a spatial database extender for PostgreSQL that adds support for geographic objects, allowing location queries to be run in SQL. In WellFed, PostGIS enables:

- Storage of geographic coordinates (latitude/longitude) as native spatial data types
- Efficient spatial indexing for fast proximity searches
- Distance calculations that account for the Earth's curvature
- Complex spatial operations like finding points within a bounding box

**Spatial Data Representation**:

- User locations and organization addresses are stored as `Point` geometry objects
- Each point has an SRID (Spatial Reference ID) of 4326, which corresponds to the WGS84 coordinate system used by GPS
- Example in `UserEntity.java`:
  ```java
  @JsonIgnore
  private Point coordinates;
  ```

**Spatial Indexing**:

The database uses GiST (Generalized Search Tree) indexes on spatial columns, which:
- Dramatically speeds up spatial queries
- Enables efficient "within bounding box" searches
- Reduces the need to scan the entire table for proximity searches

##### Step 1: User Location Determination

**File: `backend/src/main/java/com/wellfed/backend/controllers/ClosestPointsController.java`**

The process begins with one of two endpoints:

1. **User-Based Location Search**:
   - Frontend calls the `/api/donation-locations/nearby` endpoint
   - Requires authenticated user (uses their stored location)
   - `ClosestPointsController.getNearbyLocations()` method handles the request
   - Extracts Firebase UID from authentication object
   - Calls `closestPointsService.findNearbyLocationsEntryPoint(firebaseUid)`

2. **Map-Based Location Search**:
   - Frontend calls the `/api/donation-locations/bounds` endpoint
   - Accepts map viewport parameters (north, south, east, west coordinates)
   - `ClosestPointsController.getLocationsInBounds()` method handles the request
   - Calls `closestPointsService.findLocationsInBoundsEntryPoint(north, south, east, west)`

```
+-------------------+
|                   |
|  Frontend request |
|  for locations    |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |     User-based     +-------------------+
|  Request type?    +------------------>+                   |
|                   |                   |  Extract Firebase |
+-------------------+                   |  UID from auth    |
         |                              |                   |
         | Map-based                    +-------------------+
         v                                       |
+-------------------+                            |
|                   |                            |
|  Extract map      |                            |
|  bounds parameters|                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       v
+-------------------+                  +-------------------+
|                   |                  |                   |
|  Call bounds      |                  |  Call nearby      |
|  endpoint service |                  |  endpoint service |
|                   |                  |                   |
+-------------------+                  +-------------------+
```

##### Step 2: Spatial Query Processing

**File: `backend/src/main/java/com/wellfed/backend/services/ClosestPointsService.java`**

The service layer handles the core geospatial logic:

1. **For User-Based Searches** (`findNearbyLocations` method):
   - Retrieves the user entity from the database using Firebase UID
   - Extracts the user's stored coordinates
   - Calculates a bounding box around the user's location. The bounding box is a square with a side length of 1000 meters, centered on the user's location.
   - Attempts to find organizations within this bounding box
   - If no results, falls back to finding the nearest 20 organizations by distance

2. **For Map-Based Searches** (`findLocationsInBounds` method):
   - Directly uses the provided map bounds parameters
   - Queries for all organizations within those bounds

```
+-------------------+
|                   |
|  User-based or    |
|  Map-based query  |
|                   |
+-------------------+
         |
         v
+-------------------+     Map-based     +-------------------+
|                   +------------------>+                   |
|  Query type?      |                  |  Use provided     |
|                   |                  |  map bounds       |
+-------------------+                  |                   |
         |                             +-------------------+
         | User-based                          |
         v                                     |
+-------------------+                          |
|                   |                          |
|  Find user by     |                          |
|  Firebase UID     |                          |
|                   |                          |
+-------------------+                          |
         |                                     
         v                                     
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  User found?      |            |  Throw User       |
|                   |            |  Not Found        |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Calculate        |
|  bounding box     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Query for orgs   |
|  in bounding box  |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Results found?   |            |  Find nearest     |
|                   |            |  20 orgs instead  |
+-------------------+            +-------------------+
         |                                |
         | Yes                            |
         v                                v
+-------------------+            +-------------------+
|                   |            |                   |
|  Return orgs in   |            |  Calculate new    |
|  bounding box     |            |  bounding box     |
|                   |            |                   |
+-------------------+            +-------------------+
```

##### Bounding Box Optimization

**File: `backend/src/main/java/com/wellfed/backend/services/ClosestPointsService.java`**

The bounding box approach is a critical optimization:

1. **Why Use Bounding Boxes**:
   - Spatial indexes are extremely efficient at "rectangle contains point" queries
   - Much faster than calculating distances to every point in the database
   - Allows PostGIS to use its R-tree spatial index structure

2. **Bounding Box Calculation** (`calculateUserBounds` method):
   - Converts a desired search radius in meters (1000m default) to degrees
   - Accounts for latitude-dependent longitude distortion (Earth is wider at the equator)
   - Creates a square around the user's location
   - Formula used:
     ```java
     double metersToDegreesLat = METER_DISTANCE_FROM_INPUT_COORDINATE / METERS_TO_DEGREE_CONVERSION;
     double metersToDegreesLon = METER_DISTANCE_FROM_INPUT_COORDINATE / 
                                (METERS_TO_DEGREE_CONVERSION * Math.cos(Math.toRadians(latitude)));
     ```

3. **Fallback Strategy**:
   - If no organizations are found in the bounding box, the system falls back to a K-nearest neighbors approach
   - Uses PostGIS's `ST_Distance` with the geography type to account for Earth's curvature
   - Orders results by distance and limits to 20 results
   - Then calculates a new bounding box that encompasses all results plus the user's location to display on the map

```
+-------------------+
|                   |
|  Initial bounding |
|  box (1km sides)  |
|                   |
+-------------------+
         |
         v
+-------------------+     Empty    +-------------------+
|                   +------------>+                   |
|  Results?         |            |  K-nearest         |
|                   |            |  neighbors query   |
+-------------------+            +-------------------+
         |                                |
         | Has results                    |
         v                                v
+-------------------+            +-------------------+
|                   |            |                   |
|  Return results   |            |  Calculate        |
|  with original    |            |  encompassing     |
|  bounding box     |            |  bounding box     |
|                   |            |                   |
+-------------------+            +-------------------+
```

##### Database Query Optimization

**File: `backend/src/main/java/com/wellfed/backend/repositories/ExemptOrgRepository.java`**

The repository layer contains optimized spatial queries:

1. **Bounding Box Query** (`findOrganizationsInBounds`):
   - Uses PostGIS's `&&` operator for bounding box containment test
   - `ST_MakeEnvelope` creates a bounding box from coordinates
   - Filters for valid organizations (deductibility = '1' and specific NTEE codes)
   - SQL:
     ```sql
     SELECT ... FROM exempt_organizations e
     WHERE e.coordinates IS NOT NULL
       AND e.coordinates && ST_MakeEnvelope(:west, :south, :east, :north, 4326)
       AND e.deductibility = '1'
       AND e.ntee_cd in ('B94', 'K30', ...)
     ```

2. **Nearest Organizations Query** (`findNearestOrganizations`):
   - Uses `ST_Distance` with geography type for accurate Earth distance
   - `ST_SetSRID` and `ST_MakePoint` create a point from coordinates
   - Orders results by distance and limits to 20
   - SQL:
     ```sql
     SELECT ... FROM exempt_organizations e
     WHERE e.coordinates IS NOT NULL
       AND e.deductibility = '1'
       AND e.ntee_cd in ('B94', 'K30', ...)
     ORDER BY ST_Distance(e.coordinates::geography,
                         ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography)
     LIMIT 20
     ```

##### Step 3: Results Transformation

**File: `backend/src/main/java/com/wellfed/backend/services/ClosestPointsService.java`**

After retrieving the database results:

1. **Projection to DTO Conversion** (`transformProjectionToDTO` method):
   - Converts database projections to DTOs for the frontend
   - Maps NTEE codes to human-readable organization types
   - Includes all necessary information for map display:
     - Organization name, address, and EIN
     - Coordinates (latitude/longitude)
     - Organization type
     - Donation acceptance status
     - Donation instructions and availability info

2. **Response Assembly**:
   - Creates an `ExemptOrgFrontEndResponseDTO` containing:
     - List of organization DTOs
     - Bounding box for map viewport
     - User coordinates (for user-based searches)

```
+-------------------+
|                   |
|  Database query   |
|  results          |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Convert each     |
|  projection to DTO|
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Map NTEE codes   |
|  to readable types|
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Assemble final   |
|  response with    |
|  bounding box     |
|                   |
+-------------------+
```

##### Complete Flow Diagram

```
+-------------------+
|                   |
|  User requests    |
|  nearby orgs      |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Determine user   |
|  location or map  |
|  bounds           |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Calculate        |
|  bounding box     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Query PostGIS    |
|  using spatial    |
|  index            |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Transform results|
|  to DTOs          |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Return response  |
|  with orgs and    |
|  bounding box     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Frontend renders |
|  data on MapBox   |
|                   |
+-------------------+
```

##### Frontend Map Rendering with MapBox

**File: `frontend/src/pages/donation-map.tsx`**

After the backend processes and returns the geospatial data, the frontend handles the visualization:

1. **Data Flow to Frontend**:
   - The `getNearbyDonationLocations()` function in the frontend fetches data from the backend API
   - The response includes:
     - List of organizations with coordinates and metadata
     - Bounding box for map viewport
     - User coordinates (for user-based searches)
   - This data is stored in React state variables:
     ```typescript
     const [locations, setLocations] = useState<DonationLocation[]>([]);
     const [initialBounds, setInitialBounds] = useState<BoundingBox | null>(null);
     const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
     ```

2. **MapBox Integration**:
   - The application uses MapBox, a powerful mapping platform, for rendering the interactive map
   - MapBox is loaded dynamically to improve initial page load performance:
     ```typescript
     const DonationMap = dynamic(
       () => import('../app/donate/components/DonateMapComponent').then((mod) => mod.default),
       {
         ssr: false,
         loading: () => <div>Loading map...</div>
       }
     );
     ```
   - The map component receives the location data, selected location, bounding box, and user coordinates:
     ```typescript
     <DonationMap
       locations={filteredLocations}
       selectedLocation={selectedLocation}
       setSelectedLocation={setSelectedLocation}
       setLocations={setLocations}
       initialBounds={initialBounds}
       userLocation={userLocation}
       onFlyToUser={handleFlyToUser}
     />
     ```

3. **Interactive Features**:
   - Users can filter organizations by type using the `FilterBar` component
   - The map displays markers for each organization
   - Clicking a marker or list item selects an organization and displays its details
   - Mobile-responsive design with collapsible sidebar
   - "Find Me" functionality to center the map on the user's location

4. **Two-Way Interaction**:
   - Selecting an organization on the map highlights it in the sidebar list
   - Selecting an organization in the sidebar list centers it on the map
   - Map bounds updates trigger new API requests to load organizations in the current viewport

5. **Donation Workflow Integration**:
   - Users can initiate a donation directly from the map interface
   - The "Post Donation" button links to the donation form with pre-filled organization details:
     ```typescript
     <Link
       href={selectedLocation
         ? `/post-donation?ein=${selectedLocation.ein}&name=${encodeURIComponent(selectedLocation.name)}&address=${encodeURIComponent(selectedLocation.address)}`
         : '/post-donation'
       }
       className={styles.postDonationButton}
     >
       Post Donation
     </Link>
     ```

This frontend implementation creates a seamless user experience that leverages the powerful geospatial backend to help users find and donate to nearby organizations.

##### Technical Benefits and Performance Considerations

1. **Spatial Index Efficiency**:
   - PostGIS spatial indexes reduce query time from O(n) to O(log n)
   - Bounding box queries are typically 10-100x faster than distance calculations
   - The R-tree index structure divides space into rectangles for quick filtering

2. **Two-Tier Query Strategy**:
   - First attempt: Fast bounding box query using spatial index
   - Fallback: More computationally expensive K-nearest neighbors query
   - This approach optimizes for both speed and user experience

3. **Earth Curvature Handling**:
   - Using the `geography` type instead of `geometry` accounts for Earth's curvature
   - Critical for accurate distance calculations, especially over longer distances
   - Slightly more computationally expensive but necessary for accuracy

4. **International Date Line Handling**:
   - Special logic in `calculateLoadingBoundingBox` handles the edge case of coordinates crossing the International Date Line
   - Prevents map display issues when organizations are on opposite sides of the 180° longitude line

5. **NTEE Code Filtering**:
   - Queries filter by specific National Taxonomy of Exempt Entities (NTEE) codes
   - Focuses on food-related and community service organizations
   - Improves relevance of results for the application's purpose

This geospatial search implementation demonstrates how specialized database extensions like PostGIS, combined with thoughtful query optimization, can provide fast and accurate location-based features in web applications.

#### Donation Receipt Validation Process

This section provides a detailed explanation of how WellFed handles the donation receipt validation process, from generation to verification and deletion.

##### Overview Diagram

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Donor Initiates  +----->+  Receipt          +----->+  Recipient        |
|  Validation       |      |  Generation       |      |  Verification     |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
        |                          |                          |
        |                          |                          |
        v                          v                          v
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Select Donations |      |  AWS S3 Storage   |      |  Email or In-App  |
|  & Recipient      |      |  & Email Delivery |      |  Verification     |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
                                                              |
                                                              |
                                                              v
                                               +-------------------+
                                               |                   |
                                               |  PDF Generation   |
                                               |  & Final Storage  |
                                               |                   |
                                               +-------------------+
```

##### Technical Foundation: Multi-Stage Verification System

The donation receipt validation process is built on a sophisticated multi-stage verification system that ensures the authenticity and integrity of donation records. Key components include:

1. **AWS S3 Integration**:
   - Securely stores both unsigned (HTML) and signed (PDF) receipt documents
   - Uses separate prefixes for different document states
   - Generates presigned URLs for temporary, secure access

2. **Email Service Integration**:
   - Uses Gmail API for sending verification emails
   - Supports HTML email templates with embedded verification links
   - Validates email domains with MX record checks

3. **PDF Generation**:
   - Uses PDFBox for programmatic PDF creation
   - Implements multi-page document handling with automatic pagination
   - Includes digital signatures and timestamps for verification

4. **Verification Statuses**:
   - `UNVERIFIED`: Initial state for new donations
   - `PENDING_EMAIL`: Awaiting verification via email link
   - `PENDING_NONPROFIT`: Awaiting verification from a WellFed nonprofit user
   - `VERIFIED_BY_EMAIL`: Verified by recipient via email link
   - `VERIFIED_BY_NONPROFIT`: Verified by recipient nonprofit organization
   - `SELF_VERIFIED`: Verified by the donor organization itself

##### Step 1: Donor Initiates Receipt Validation

**Files:**
- `frontend/src/app/profile/services/ValidateDonationReceiptsApi.ts`
- `backend/src/main/java/com/wellfed/backend/controllers/DonationReceiptController.java`

The process begins when a donor organization decides to validate one or more donations:

1. **Frontend Selection**:
   - Donor selects one or more donations from their donation history
   - Specifies recipient information (email and/or EIN)
   - Optionally adds donation instructions and CC email addresses
   - Submits the validation request

2. **API Request**:
   - Frontend calls the appropriate endpoint based on validation type:
     - `/donation-receipts/bulk-validate` for standard validation
     - `/donation-receipts/self-verify` for self-verification
   - The request includes:
     ```typescript
     interface ValidateDonationReceiptsRequest {
         donations: DonationHistory[];
         recipientEmail: string;
         donorEmail: string;
         recipientEin: string;
         timezone: string;
         donationInstructions?: string;
     }
     ```

3. **Backend Controller**:
   - `DonationReceiptController` receives the request
   - Extracts Firebase UID from authentication token
   - Routes to appropriate service method based on validation type:
     - `donationReceiptService.generateAndSendBulkReceiptsEntryPoint()` for standard validation
     - `donationReceiptService.generateAndConfirmBulkReceiptsManuallyEntryPoint()` for self-verification

```
+-------------------+
|                   |
|  Donor selects    |
|  donations to     |
|  validate         |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |     Self-verify    +-------------------+
|  Validation type? +------------------>+                   |
|                   |                   |  Call self-verify |
+-------------------+                   |  endpoint         |
         |                              |                   |
         | Standard                     +-------------------+
         v                                       |
+-------------------+                            |
|                   |                            |
|  Provide recipient|                            |
|  information      |                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       v
+-------------------+                  +-------------------+
|                   |                  |                   |
|  Call bulk        |                  |  Process as       |
|  validate endpoint|                  |  self-verified    |
|                   |                  |                   |
+-------------------+                  +-------------------+
```

##### Step 2: Receipt Generation and Storage

**File: `backend/src/main/java/com/wellfed/backend/services/DonationReceiptService.java`**

The service layer handles receipt generation and storage:

1. **User and Donation Verification**:
   - Verifies the donor user exists
   - Retrieves all donation entities by their external IDs
   - For standard validation:
     - Attempts to find recipient user by EIN or email
   - For self-verification:
     - Skips recipient lookup

2. **HTML Receipt Generation**:
   - For standard validation only:
     - Generates a unique receipt token (UUID) for each donation
     - Creates HTML receipt form using Thymeleaf template engine
     - Uploads HTML to AWS S3 with path: `{unsignedReceiptsPrefix}/{token}.html`
     - Updates donation entity with receipt form URL and token
     - Sets verification status to `PENDING_EMAIL` or `PENDING_NONPROFIT`

3. **PDF Receipt Generation**:
   - For self-verification only:
     - Generates a unique receipt token (UUID) for each donation
     - Creates PDF receipt directly using `PdfGenerationService`
     - Includes self-verification signature with timestamp
     - Uploads PDF to AWS S3 with path: `{signedReceiptsPrefix}/{token}.pdf`
     - Updates donation entity with signed receipt URL
     - Sets verification status to `SELF_VERIFIED`

```
+-------------------+
|                   |
|  Verify donor     |
|  and retrieve     |
|  donations        |
|                   |
+-------------------+
         |
         v
+-------------------+     Self-verify    +-------------------+
|                   +------------------>+                   |
|  Validation type? |                   |  Generate PDF     |
|                   |                   |  with signature   |
+-------------------+                   |                   |
         |                              +-------------------+
         | Standard                              |
         v                                       |
+-------------------+                            |
|                   |                            |
|  Find recipient   |                            |
|  user (if exists) |                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       |
+-------------------+                            |
|                   |                            |
|  Generate HTML    |                            |
|  receipt form     |                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       v
+-------------------+                  +-------------------+
|                   |                  |                   |
|  Generate final   |                  |  Store final PDF  |
|  PDF with         |                  |  in S3            |
|  signature        |                  |                   |
|                   |                  |                   |
+-------------------+                  +-------------------+
         |                                       |
         v                                       v
+-------------------+                  +-------------------+
|                   |                  |                   |
|  Store final PDF  |                  |  Update donation  |
|  in S3            |                  |  status to        |
|                   |                  |  SELF_VERIFIED    |
+-------------------+                  |                   |
         |                             +-------------------+
         v
+-------------------+
|                   |
|  Update donation  |
|  status to        |
|  VERIFIED         |
|                   |
+-------------------+
```

##### Step 3: Email Notification (Standard Validation Only)

**Files:**
- `backend/src/main/java/com/wellfed/backend/services/DonationReceiptService.java`
- `backend/src/main/java/com/wellfed/backend/services/EmailService.java`

For standard validation, the system sends an email notification to the recipient:

1. **Email Preparation**:
   - Generates presigned URLs for each receipt form (valid for 7 days)
   - Creates HTML email content using Thymeleaf template
   - Includes:
     - List of donations with links to verification forms
     - Donor organization information
     - Optional donation instructions

2. **Email Validation and Sending**:
   - Validates recipient email format and domain (MX record check)
   - Validates CC email addresses if provided
   - Sends email using Gmail API through service account
   - Email appears from WellFed's no-reply address

3. **Dual Notification System**:
   - Per the request of non-profits, even when a recipient is a WellFed user (in-app notification):
     ```java
     // If sending to a user in-app, send a verification email as well
     sendVerificationEmail(donations, recipientUser.getEmail(), request.getDonorEmail(), 
                          request.getDonationInstructions(), recipientUser.getNonProfitCcEmails());
     ```
   - This ensures that organization staff who may not regularly check the WellFed platform still receive notification
   - The email includes the same verification links that appear in-app
   - CC emails from the nonprofit's profile are automatically included

```
+-------------------+
|                   |
|  Generate         |
|  presigned URLs   |
|  for receipts     |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Create HTML      |
|  email content    |
|  with Thymeleaf   |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Email validation |            |  Throw validation |
|  successful?      |            |  exception        |
|                   |            |                   |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+     WellFed User   +-------------------+
|                   +------------------->+                   |
|  Recipient type?  |                    |  Send both in-app |
|                   |                    |  AND email        |
+-------------------+                    |  notification     |
         |                               +-------------------+
         | Email-only
         v
+-------------------+
|                   |
|  Send email via   |
|  Gmail API        |
|                   |
+-------------------+
```

##### Step 4: Recipient Verification (Standard Validation Only)

**Files:**
- `backend/src/main/java/com/wellfed/backend/controllers/DonationReceiptController.java`
- `backend/src/main/java/com/wellfed/backend/services/DonationReceiptService.java`

When the recipient receives the verification email:

1. **Verification Form Access**:
   - Recipient clicks the verification link in the email
   - Link opens the HTML receipt form stored in S3
   - Form displays donation details and verification instructions

2. **Verification Submission**:
   - Recipient reviews donation information
   - Adds digital signature (typed name)
   - Accepts terms and conditions
   - Submits the form

3. **Backend Processing**:
   - Form submits to `/donation-receipts/ext-confirm` endpoint
   - `DonationReceiptController.confirmReceipt()` handles the request
   - Calls `donationReceiptService.handleReceiptSubmissionEntryPoint()`
   - Validates:
     - Receipt token exists and is valid
     - Token hasn't expired (7-day limit)
     - Receipt hasn't already been validated
     - Terms have been accepted

4. **Double Validation Prevention**:
   - The system explicitly checks if a receipt has already been validated:
     ```java
     // Don't re-validate a receipt that's already been validated
     if (donation.getSignedReceiptUrl() != null) {
         throw new CustomIllegalArgumentException("This receipt has already been validated!");
     }
     ```
   - This prevents duplicate validations in cases where a user might have both in-app and email access
   - Ensures the integrity of the verification timestamp and signature

5. **PDF Generation and Finalization**:
   - Generates PDF receipt with signature and timestamp
   - Uploads PDF to S3 with path: `{signedReceiptsPrefix}/{token}.pdf`
   - Updates donation status to `VERIFIED_BY_EMAIL` or `VERIFIED_BY_NONPROFIT`
   - Updates donation entity with signed receipt URL

```
+-------------------+
|                   |
|  Recipient clicks |
|  verification link|
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Reviews donation |
|  information      |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Adds signature   |
|  and accepts terms|
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Submits          |
|  verification form|
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  Validation       |            |  Return error     |
|  successful?      |            |  response         |
|                   |            |                   |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  Generate signed  |
|  PDF receipt      |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Upload to S3 and |
|  update donation  |
|  status           |
|                   |
+-------------------+
```

##### Step 5: PDF Generation and Structure

**Files:**
- `backend/src/main/java/com/wellfed/backend/services/PdfGenerationService.java`
- `backend/src/main/java/com/wellfed/backend/services/PdfPageState.java`

The PDF generation process creates a professional, legally-compliant donation receipt:

1. **PDF Document Creation**:
   - Uses Apache PDFBox library
   - Implements custom `PdfPageState` class to manage pagination
   - Loads custom fonts for different text elements

2. **Content Sections**:
   - Title and donation date
   - Donor organization details
   - Recipient organization details
   - Donated items table with quantities and values
   - Total donation value
   - Food Donation Agreement (legal terms)
   - Disclaimer about donation values
   - Signature section with verification timestamp

3. **Advanced Features**:
   - Automatic pagination for long receipts
   - Text wrapping for paragraphs
   - Tabular data formatting
   - Digital signature rendering
   - Timestamp information

```
+-------------------+
|                   |
|  Initialize PDF   |
|  document         |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Add title and    |
|  donation date    |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Add donor and    |
|  recipient details|
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Add donated items|
|  table            |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Add legal        |
|  agreement and    |
|  disclaimers      |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Add signature    |
|  and timestamps   |
|                   |
+-------------------+
```

##### Step 6: Receipt Management and Deletion

**Files:**
- `frontend/src/app/profile/services/DeleteDonationReceiptsApi.ts`
- `backend/src/main/java/com/wellfed/backend/controllers/DonationReceiptController.java`
- `backend/src/main/java/com/wellfed/backend/services/DonationReceiptService.java`

Donors can manage and delete pending receipts:

1. **Receipt Listing**:
   - Donors can view all pending receipts
   - Backend provides paginated lists via:
     - `getPendingReceiptsEntryPoint()` for pending receipts
     - `getCompletedReceiptsEntryPoint()` for completed receipts

2. **Receipt Deletion**:
   - Only pending receipts (unverified or pending verification) can be deleted
   - Frontend calls `/donation-receipts/bulk-delete` endpoint
   - `DonationReceiptController.bulkDeleteReceipts()` handles the request
   - Calls `donationReceiptService.bulkDeleteReceiptsEntryPoint()`

3. **Deletion Process**:
   - Verifies all receipts requested to delete actually exist
   - For each receipt with an HTML form:
     - Downloads the original HTML content
     - Modifies it to add a "DELETED" watermark and disable interactive elements
     - Uploads the modified version back to S3 with the same key
   - Deletes all donation records from the database

```
+-------------------+
|                   |
|  Donor selects    |
|  receipts to      |
|  delete           |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Call bulk delete |
|  endpoint         |
|                   |
+-------------------+
         |
         v
+-------------------+     No      +-------------------+
|                   +------------>+                   |
|  All receipts     |            |  Return error     |
|  deletable?       |            |  response         |
|                   |            |                   |
+-------------------+            +-------------------+
         |
         | Yes
         v
+-------------------+
|                   |
|  For each receipt |
|  with HTML form   |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Download, modify |
|  and re-upload    |
|  with watermark   |
|                   |
+-------------------+
         |
         v
+-------------------+
|                   |
|  Delete donation  |
|  records from     |
|  database         |
|                   |
+-------------------+
```

##### AWS S3 Integration

**File: `backend/src/main/java/com/wellfed/backend/services/AWSService.java`**

The AWS S3 integration provides secure storage and access to receipt documents:

1. **Storage Organization**:
   - Uses separate prefixes for different document states:
     - `unsignedReceiptsPrefix` for HTML verification forms
     - `signedReceiptsPrefix` for finalized PDF receipts

2. **Key Operations**:
   - `uploadToS3()`: Uploads content with appropriate content type
   - `downloadFromS3()`: Retrieves content for modification
   - `deleteFromS3()`: Removes objects during rollback or cleanup
   - `generatePresignedUrl()`: Creates temporary access URLs with configurable expiration

3. **Error Handling and Rollback**:
   - Implements transaction-based approach
   - Tracks successful uploads for potential rollback
   - Deletes S3 objects if database transaction fails

##### Complete Flow Diagram

```
+-------------------+
|                   |
|  Donor initiates  |
|  receipt          |
|  validation       |
|                   |
+-------------------+
         |
         v
+-------------------+     Self-verify    +-------------------+
|                   +------------------>+                   |
|  Validation type? |                   |  Generate PDF     |
|                   |                   |  with signature   |
+-------------------+                   |                   |
         |                              +-------------------+
         | Standard                              |
         v                                       |
+-------------------+                            |
|                   |                            |
|  Generate HTML    |                            |
|  receipt form     |                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       |
+-------------------+                            |
|                   |                            |
|  Send email with  |                            |
|  verification link|                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       |
+-------------------+                            |
|                   |                            |
|  Recipient views  |                            |
|  and verifies     |                            |
|  receipt          |                            |
|                   |                            |
+-------------------+                            |
         |                                       |
         v                                       v
+-------------------+                  +-------------------+
|                   |                  |                   |
|  Generate final   |                  |  Store final PDF  |
|  PDF with         |                  |  in S3            |
|  signature        |                  |                   |
|                   |                  |                   |
+-------------------+                  +-------------------+
         |                                       |
         v                                       v
+-------------------+                  +-------------------+
|                   |                  |                   |
|  Store final PDF  |                  |  Update donation  |
|  in S3            |                  |  status to        |
|                   |                  |  SELF_VERIFIED    |
+-------------------+                  |                   |
         |                             +-------------------+
         v
+-------------------+
|                   |
|  Update donation  |
|  status to        |
|  VERIFIED         |
|                   |
+-------------------+
```

##### Technical Benefits and Security Considerations

1. **Multi-Stage Verification**:
   - Provides flexibility for different verification workflows
   - Supports both email-based and in-app verification
   - Self-verification option for internal donations or retroactive validation

2. **Retroactive Validation with Self-Verification**:
   - Added specifically to support organizations needing to validate historical donations
   - Allows donors to retroactively generate valid receipts for tax and compliance purposes
   - Particularly useful during onboarding when organizations may have existing donations to document
   - Maintains the same legal language and timestamp tracking as standard verification
   - Example use case: A food bank joins WellFed and needs to generate receipts for donations received earlier in the tax year

3. **Document Security**:
   - HTML forms accessible only via time-limited presigned URLs
   - PDF receipts stored with separate access controls
   - Watermarking of deleted receipts prevents misuse

4. **Legal Compliance**:
   - Includes required legal language for food donations
   - Captures digital signatures with timestamps
   - Maintains audit trail of verification process

5. **Transactional Integrity**:
   - Uses database transactions to ensure consistency
   - Implements S3 rollback for failed operations
   - Prevents partial or incomplete receipt states

6. **Email Security**:
   - Validates email domains with MX record checks
   - Uses service account for secure email sending
   - Supports CC recipients for organizational transparency

This comprehensive receipt validation system ensures that donations are properly documented, verified, and stored, providing both donors and recipients with legally valid proof of donation for tax and compliance purposes.

*[This is a placeholder. The documentation will be expanded with detailed information about all facets of the application.]*

## Linode Server

### Overview

WellFed is hosted on Linode, a cloud hosting provider that offers virtual private servers (VPS). This section explains the server infrastructure, deployment process, and CI/CD pipeline.

### Why Linode?

Linode was selected as the hosting platform for WellFed for several key reasons:

1. **High Performance**:
   - Linode provides SSD storage and high-performance CPU options
   - Dedicated resources ensure consistent application performance
   - Low-latency network with multiple global data centers

2. **Predictable Billing**:
   - Flat monthly fee structure with no surprise charges
   - No per-request or bandwidth overage fees
   - Cost-effective for applications with steady traffic patterns
   - Easier budgeting for nonprofit organizations

3. **Developer-Friendly**:
   - Full root access and complete control over the server environment
   - Support for custom deployment scripts and automation
   - Extensive API for programmatic infrastructure management

4. **Scalability**:
   - Easy vertical scaling (upgrading to larger plans)
   - Ability to add additional nodes as application needs grow
   - Simple backup and restoration processes

### Server Configuration

The WellFed application runs on a Linode VPS with the following configuration:

- **Operating System**: Ubuntu 22.04 LTS
- **CPU**: 2 dedicated vCPUs
- **Memory**: 4GB RAM
- **Storage**: 80GB SSD
- **Network**: 40Gbps inbound, 4Gbps outbound
- **Firewall**: UFW (Uncomplicated Firewall) with restricted ports
- **Web Server**: Nginx as reverse proxy
- **SSL**: Let's Encrypt certificates with auto-renewal

### Deployment Architecture

The application follows a modern deployment architecture:

1. **Frontend**:
   - Next.js application running in production mode
   - Served via Node.js process managed by PM2
   - Static assets cached by Nginx

2. **Backend**:
   - Spring Boot application packaged as a JAR
   - Running on OpenJDK 21
   - Managed by systemd for automatic restarts

3. **Database**:
   - PostgreSQL with PostGIS extension
   - Running on the same server (can be separated for higher loads)
   - Regular automated backups

4. **Reverse Proxy**:
   - Nginx handles all incoming requests
   - Routes API requests to the backend
   - Routes all other requests to the frontend
   - Manages SSL termination

```
+-------------------+
|                   |
|  Client Browser   |
|                   |
+-------------------+
         |
         | HTTPS
         v
+-------------------+
|                   |
|  Nginx            |
|  (Reverse Proxy)  |
|                   |
+-------------------+
         |
         |
         +------------------------+
         |                        |
         v                        v
+-------------------+    +-------------------+
|                   |    |                   |
|  Next.js Frontend |    |  Spring Backend   |
|  (PM2 managed)    |    |  (systemd managed)|
|                   |    |                   |
+-------------------+    +-------------------+
                                  |
                                  v
                        +-------------------+
                        |                   |
                        |  PostgreSQL       |
                        |  with PostGIS     |
                        |                   |
                        +-------------------+
```

### CI/CD Pipeline

WellFed implements a streamlined Continuous Integration/Continuous Deployment (CI/CD) pipeline to ensure reliable and efficient deployments. The process is automated through a shell script (`CI_CD_Full.sh`) that handles building and deploying both frontend and backend components.

#### CI/CD Process Flow

```
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Local Build      +----->+  SSH Connection   +----->+  Deploy Frontend  |
|  & Testing        |      |  Establishment    |      |  to Server        |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
                                                                |
                                                                |
                                                                v
+-------------------+      +-------------------+      +-------------------+
|                   |      |                   |      |                   |
|  Deploy Backend   |<-----+  Backend Build    |<-----+  Install Frontend |
|  to Server        |      |  with Gradle      |      |  Dependencies     |
|                   |      |                   |      |                   |
+-------------------+      +-------------------+      +-------------------+
        |
        |
        v
+-------------------+
|                   |
|  Restart Services |
|  on Server        |
|                   |
+-------------------+
```

#### CI/CD Script Breakdown

The deployment process is managed by a comprehensive shell script that handles all aspects of building and deploying the application:

1. **SSH Connection Setup**:
   ```shell
   print_section "Opening SSH Connection"
   ssh -Nf wf-maxm
   ```
   - Opens a persistent SSH connection to the server
   - Uses SSH config alias `wf-maxm` for connection details

2. **Frontend Build**:
   ```shell
   print_section "Building Frontend"
   cd /Users/maxm/Desktop/WellFed_Parent_Folder/WellFed/frontend && \
   npm run build:prod
   ```
   - Navigates to the frontend directory
   - Runs the production build script defined in package.json

3. **Frontend Deployment**:
   ```shell
   print_section "Deploying Frontend to Server"
   rsync -avzh -c --progress .next next.config.js package.json package-lock.json public wf-maxm:wellfed/frontend
   ```
   - Uses rsync for efficient file transfer
   - Transfers only the necessary files for production
   - Includes built files, configuration, and public assets

4. **Frontend Dependencies Installation**:
   ```shell
   print_section "Installing Frontend Dependencies on Server"
   ssh wf-maxm "cd wellfed/frontend && npm install --omit=dev && npm install dotenv"
   ```
   - Installs only production dependencies on the server
   - Explicitly installs dotenv for environment variable management

5. **Backend Build**:
   ```shell
   print_section "Building Backend"
   cd /Users/maxm/Desktop/WellFed_Parent_Folder/WellFed/backend && \
   ./gradlew clean build
   ```
   - Navigates to the backend directory
   - Uses Gradle wrapper to clean and build the project
   - Creates an executable JAR file

6. **Backend Deployment**:
   ```shell
   print_section "Deploying Backend to Server"
   rsync -avzh -c --progress build/libs/backend-0.0.1-SNAPSHOT.jar wf-maxm:wellfed/backend/wellfed-backend.jar
   ```
   - Transfers the built JAR file to the server
   - Renames it to a standardized name for easier service management

7. **Service Restart**:
   ```shell
   print_section "Restarting Frontend and Backend on Server"
   ssh -t wf-maxm "/usr/local/bin/start-wellfed-application.sh"
   ```
   - Executes a server-side script to restart all services
   - Ensures the new code is running with proper environment

8. **Cleanup and Reporting**:
   ```shell
   print_section "Closing SSH Connection"
   ssh -O exit wf-maxm
   
   # Calculate and display total execution time
   elapsed_time=$((end_time - start_time))
   echo -e "\n${GREEN}--------------------------------------------------"
   echo -e "Deployment Completed Successfully in ${elapsed_time} seconds"
   echo -e "--------------------------------------------------${RESET}\n"
   ```
   - Closes the SSH connection
   - Reports the total deployment time

### Monitoring and Maintenance

The Linode server includes several monitoring and maintenance systems:

1. **Application Monitoring**:
   - PM2 provides real-time monitoring for the frontend
   - Spring Boot Actuator endpoints for backend health checks
   - Nginx access and error logs for request monitoring

2. **System Monitoring**:
   - Linode's built-in monitoring for CPU, memory, and disk usage
   - Custom monitoring scripts for application-specific metrics

3. **Backup Strategy**:
   - Daily database backups stored on separate storage
   - Weekly Linode snapshots for full system recovery
   - Backup rotation policy to manage storage efficiently

4. **Security Updates**:
   - Automated security patches for the operating system
   - Regular dependency updates for frontend and backend libraries
   - SSL certificate auto-renewal through Let's Encrypt

This infrastructure provides a robust, cost-effective hosting solution for the WellFed application, with predictable monthly costs and the performance needed to support the application's requirements.