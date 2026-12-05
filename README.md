# GymBud

A simple fitness workout scheduler built with React Native, Expo, and Supabase.

## Installation & Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/ValentinHristov1990/gym-bud.git
   cd gym-bud
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Start the app:

   ```bash
   npx expo start
   ```

   ## Configuration & API Keys

- **Google Maps & Supabase:** The app uses Supabase for authentication and workout storage, and Google Maps (`react-native-maps`) for location picking and map display.
- **Key placement:** Client configuration and API keys (such as the Android Google Maps API key in `app.json` and `android/app/src/main/AndroidManifest.xml`) are configured directly in the project's configuration/code for local and APK builds.

## Build Artifact (APK)

- **Download APK:** [GymBud Latest Release (APK)](https://github.com/ValentinHristov1990/gym-bud/releases/latest)

---

## Functional Guide

### 1. Project Overview

- **Application Name:** GymBud
- **Application Category / Topic:** Fitness
- **Main Purpose:** GymBud helps users schedule and track their workouts with dates, times, focus notes, and map locations. It keeps upcoming and completed workouts organized in one place and lets users navigate directly to their gym.

---

### 2. User Access & Permissions

#### Guest (Not Authenticated)

- **Available screens or actions:** Can only view `LoginScreen` and `RegisterScreen` to sign in or create an account.

#### Authenticated User

- **Main sections / tabs:**
  - `WorkoutsTab` — View upcoming and completed workouts.
  - `CreateWorkout` — Create a new workout.
  - `MapTab` — View the map, pick a location, or open external navigation.
- **Details screens:**
  - `WorkoutDetailsScreen` — View full workout info and start navigation.
  - `EditWorkoutScreen` — Edit an existing workout.
- **Create / Edit / Delete actions:**
  - **Create:** Add new workouts on `CreateWorkoutScreen`.
  - **Edit:** Update workout info on `EditWorkoutScreen`, assign a location from the map, or mark workouts as completed/incomplete.
  - **Delete:** Delete workouts from `WorkoutDetailsScreen` or from completed workout cards.

---

### 3. Authentication & Session Handling

#### Authentication Flow

1. **When the app starts:** `AuthProvider` checks for an existing session while `RootNavigator` shows `LoadingScreen`.
2. **How authentication status is checked:** `AuthContext` listens to Supabase auth state (`getSession` and `onAuthStateChange`).
3. **What happens on successful login or registration:** `session` is set and `RootNavigator` automatically switches to `MainTabs`.
4. **What happens on logout:** `supabase.auth.signOut()` clears the session and redirects the user back to `LoginScreen`.

#### Session Persistence

- **How is the user session stored?** Stored locally on the device using `AsyncStorage` via Supabase client config.
- **How is automatic login handled after app restart?** Supabase restores the saved session from `AsyncStorage` on startup and logs the user in automatically.

---

### 4. Navigation Structure

#### Root Navigation Logic

- `RootNavigator` renders only `Login` and `Register` when `session` is null, and only `MainTabs` when `session` exists.

#### Main Navigation

- `TabsNavigator` has **3 bottom tabs**: `WorkoutsTab`, `CreateWorkout`, and `MapTab`.

#### Nested Navigation

- `WorkoutsTab` contains a Stack Navigator (`WorkoutsNavigator`) with `Workouts`, `WorkoutDetails`, and `EditWorkout`.

---

### 5. List → Details Flow

#### List / Overview Screen (`WorkoutScreen`)

- **What type of data is displayed?** User workouts fetched from Supabase, sorted by date/time and split into **Upcoming** and **Completed** lists.
- **How does the user interact with the list?** Users can tap a card to open details, pull to refresh, expand lists (`View More`), complete/undo workouts, or delete completed ones.

#### Details Screen (`WorkoutDetailsScreen`)

- **How is navigation triggered?** Tapping any workout card navigates to `WorkoutDetails`.
- **What data is received via route parameters?** Receives the `workout` object (`id`, `title`, `schedule`, `focus`, `location`, `completed`) via `route.params.workout`.

---

### 6. Data Source & Backend

#### Backend Type

- **Real backend:** Supabase (PostgreSQL database + Supabase Auth).

#### Data Operations (CRUD)

- **Read (GET):** `fetchWorkouts()` loads all workouts for the logged-in user on `WorkoutScreen` and on pull-to-refresh.
- **Create (POST):** `createWorkout()` saves a new workout from `CreateWorkoutScreen` to Supabase.
- **Update / Delete (Mutation):**
  - **Update:** `updateWorkout()` edits workout fields or attaches a picked map location; `setWorkoutCompleted()` toggles completion status.
  - **Delete:** `deleteWorkout()` removes a workout from Supabase.
  - **UI update:** Local state updates immediately with animations after each action.

---

### 7. Forms & Validation

#### Forms Used

- `LoginScreen` (Login form)
- `RegisterScreen` (Registration form)
- `CreateWorkoutScreen` (Create workout form)
- `EditWorkoutScreen` (Edit workout form)

#### Validation Rules

- **`title` (multiple rules):** Required + minimum 2 characters + maximum 60 characters + duplicate workout name warning.
- **`schedule`:** Required (user must pick both date and time).
- **`focus` (multiple rules):** Required + minimum 3 characters.
- **`password` & `confirmPassword` (multiple rules):** Required + minimum 6 characters + passwords must match.

---

### 8. Native Device Features

#### Used Native Feature(s)

- **Location / Maps** (`expo-location` and `react-native-maps`).

#### Usage Description

- **Where is it used?** `MapScreen` (`MapTab`), `LocationField` (in Create/Edit forms), and `WorkoutDetailsScreen`.
- **What functionality does it provide?** Shows the user's current GPS location, lets users drop a pin on the map to save workout coordinates, and opens turn-by-turn directions in Google Maps or Waze.

---

### 9. Typical User Flow

1. User registers or logs in to their account.
2. User opens **Add Workout**, fills in title, date/time, notes, and picks a gym location on the map.
3. User views the new workout in the **Upcoming** list and opens **Details** to launch navigation.
4. After training, user marks the workout as **Completed** (or edits/deletes it).

---

### 10. Error & Edge Case Handling

- **Authentication errors:** Invalid login, weak password, or mismatched passwords show clear `Alert` messages.
- **Network or data errors:** Failed data fetches show an error box with a **Retry** button; failed saves/updates/deletes show an `Alert`.
- **Empty or missing data states:** Displays empty-state messages when no workouts exist (`"No upcoming workouts."` / `"No completed workouts yet."`) and works smoothly even if location permission is denied.
