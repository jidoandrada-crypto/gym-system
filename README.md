# Gym Management System

A full-stack gym management application for membership plans, camera monitoring, maintenance tracking, and financial records.

## Features

- Admin login
- Plan management
- Camera location overview
- Maintenance schedules
- Equipment guides
- Fault reporting procedures
- Member records
- Check-in records
- Payment records
- Expense records
- Responsive gym-themed interface

## Demo Account

```text
Username: admin
Password: password
```

### Demo staff accounts

Sign in as the demo admin and choose **Manage Accounts** to create Manager or Maintenance accounts. Accounts are stored in the browser that created them.

- **Manager:** Plan Management, Camera, Maintenance Guide, and only Members/Check-ins in Records.
- **Maintenance:** Plan Management, Maintenance Guide, and only Members/Check-ins in Records.
- Neither staff role sees the plan edit control, Payments, or Expenses.
- Admins can reset passwords for the admin, manager, and maintenance accounts from Manage Accounts.
- Admins can edit plan prices. Admins and managers can add a member from a selected plan, including a payment method; the member and demo payment appear in Records.
- Records opens directly to Members with one tab bar. Admins can cancel a membership from Payments; the member is removed from Members/Check-ins, while the payment and method remain with status `CANCELLED`.

Accounts, plan price edits, added member/payment records, and membership cancellations are saved in that browser only. These are frontend demo features, not secure authentication or backend authorization; the API does not enforce roles or receive these changes. Data does not sync between browsers or devices, and demo payments do not charge a real account. Do not use real or reused passwords.

## Project Structure

```text
gym-system/
├── backend/       # Spring Boot REST API
├── frontend/      # React + TypeScript + Vite interface
├── cloudflare/    # Cloudflare deployment configuration
└── .github/       # GitHub configuration
```

## Frontend Setup

### Requirements

- Node.js 18 or newer
- npm

### Run locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production build

```bash
cd frontend
npm run build
```

The generated files will be available in `frontend/dist`.

## Backend Setup

### Requirements

- Java 17 or newer
- Maven

### Run locally

```bash
cd backend
mvn spring-boot:run
```

The backend uses the Spring Boot application in `src/main/java/com/gym/GymApplication.java`.
Demo data is held in memory and resets when the backend restarts. The payment endpoint records a demo transaction only; it does not charge a real card or GCash account.

The React app reads plans, members, and payments from the API. By default it expects the API at `http://localhost:8080/api`; set `VITE_API_BASE_URL` when the API is hosted elsewhere. To allow a different frontend origin, set `GYM_FRONTEND_ORIGIN` for the backend.

### Object-oriented design in the backend

The source files for each required OOP concept are:

| Requirement | Where it is implemented |
| --- | --- |
| **Inheritance** | [User.java](backend/src/main/java/com/gym/users/User.java) is the base class for [Member.java](backend/src/main/java/com/gym/users/Member.java) and [Trainer.java](backend/src/main/java/com/gym/users/Trainer.java). [MembershipPlan.java](backend/src/main/java/com/gym/plans/MembershipPlan.java) is the base class for [MonthlyPlan.java](backend/src/main/java/com/gym/plans/MonthlyPlan.java), [QuarterlyPlan.java](backend/src/main/java/com/gym/plans/QuarterlyPlan.java), and [AnnualPlan.java](backend/src/main/java/com/gym/plans/AnnualPlan.java). |
| **Encapsulation** | [Member.java](backend/src/main/java/com/gym/users/Member.java) keeps its plan ID private and validates changes through its setter. [WorkoutSession.java](backend/src/main/java/com/gym/bookings/WorkoutSession.java) keeps session data private and validates it through getters/setters. [BillingDto.java](backend/src/main/java/com/gym/billing/BillingDto.java) uses private fields with public getters and setters. `User` and `MembershipPlan` also keep their shared state private. |
| **Polymorphism** | [PaymentMethod.java](backend/src/main/java/com/gym/billing/PaymentMethod.java) defines the common payment operation. [CardPayment.java](backend/src/main/java/com/gym/billing/CardPayment.java), [GCashPayment.java](backend/src/main/java/com/gym/billing/GCashPayment.java), and [CashPayment.java](backend/src/main/java/com/gym/billing/CashPayment.java) implement it; [PaymentProcessor.java](backend/src/main/java/com/gym/billing/PaymentProcessor.java) selects the implementation. Plan subclasses also provide their own duration and type. |
| **Abstraction** | [User.java](backend/src/main/java/com/gym/users/User.java) and [MembershipPlan.java](backend/src/main/java/com/gym/plans/MembershipPlan.java) are abstract base classes. [PaymentMethod.java](backend/src/main/java/com/gym/billing/PaymentMethod.java), [PlanRepository.java](backend/src/main/java/com/gym/plans/PlanRepository.java), and [BookingRepository.java](backend/src/main/java/com/gym/bookings/BookingRepository.java) are interfaces. Their demo storage implementations are [InMemoryPlanRepository.java](backend/src/main/java/com/gym/plans/InMemoryPlanRepository.java) and [InMemoryBookingRepository.java](backend/src/main/java/com/gym/bookings/InMemoryBookingRepository.java). |

### How the OOP code connects to the API

- `GET /api/plans` is handled by [PlanController.java](backend/src/main/java/com/gym/plans/PlanController.java), which calls [PlanService.java](backend/src/main/java/com/gym/plans/PlanService.java) and the `PlanRepository` abstraction.
- `GET /api/members` is handled by [UserController.java](backend/src/main/java/com/gym/users/UserController.java), which maps members from [UserRepository.java](backend/src/main/java/com/gym/users/UserRepository.java). The repository also stores trainers for booking validation.
- `GET /api/payments` and `POST /api/payments` are handled by [BillingController.java](backend/src/main/java/com/gym/billing/BillingController.java) and [BillingService.java](backend/src/main/java/com/gym/billing/BillingService.java), which use `PaymentProcessor` and the `PaymentMethod` implementations.
- `GET /api/bookings` and `POST /api/bookings` are handled by [BookingController.java](backend/src/main/java/com/gym/bookings/BookingController.java) and [BookingService.java](backend/src/main/java/com/gym/bookings/BookingService.java), which use the `BookingRepository` abstraction and [WorkoutSession.java](backend/src/main/java/com/gym/bookings/WorkoutSession.java).

### API endpoints

- `GET /api/plans` — membership plans shown by Plan Management.
- `GET /api/members` — members shown in Gym Records.
- `GET /api/payments` — payment records shown in Gym Records.
- `POST /api/payments` — record a demo payment with JSON such as `{"memberId":"M1001","paymentMethod":"GCASH"}`. Supported methods: `CASH`, `CARD`, and `GCASH`.
- `GET /api/bookings` — list workout-session bookings.
- `POST /api/bookings` — book a session with JSON such as `{"memberId":"M1001","trainerId":"T2001","startsAt":"2027-01-01T10:00:00Z","durationMinutes":45}`.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- CSS

### Backend

- Java
- Spring Boot
- Maven
- Docker

## Deployment

Deployment folders are included for:

- **GitHub:** `.github/`
- **Cloudflare:** `cloudflare/`

## License

This project is for development and educational use.
