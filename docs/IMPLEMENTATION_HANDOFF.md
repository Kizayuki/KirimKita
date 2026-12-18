# KirimKita — UI MVP Implementation Handoff

## What is implemented

The application remains one Android-first Expo app with role-specific mobile interfaces. This implementation is intentionally local/mock-data only; no Supabase client, database, server, or external authentication was added.

### Customer
- Local demo login and customer registration.
- Customer dashboard with shipment totals and recent activity.
- Shipment creation form with sender/recipient details, active city and service selection, package dimensions, pickup slot selection, volumetric-weight calculation, billed-weight calculation, and tariff estimate.
- Shipment tracking by tracking number, shipment history, status timeline, and delivery-proof preview.
- Customer shipment history and eligible pre-pickup cancellation with a required reason.
- Address book create/read/update/delete and default-address selection.
- Account-deletion request submission.
- Customer profile editing (name, email, phone), reset-password UI, and a cleared/placeholder-only sender/address creation form.

### Admin
- Admin dashboard and operational counts.
- All-shipment list with status filters and shipment detail.
- Shipment verification and courier assignment.
- City, tariff, and service-type create/update/activate/deactivate/delete operations.
- Courier account create/update/activate/deactivate/delete operations.
- Account-deletion request approval/rejection.
- Transaction summary/list.
- Admin self-profile editing and reset-password UI.
- Courier account verification and review/approval/rejection of courier profile-change requests.

### Courier
- Courier dashboard, active assigned-task list, and a dedicated completed-task history (seed demo data includes one completed task for the primary Joko courier account).
- Shipment detail with pickup and recipient addresses.
- Ordered status progression: assigned → waiting pickup → picked up → in transit → arrived at destination city → out for delivery.
- Required recipient name and photo for final delivery confirmation.
- Camera/gallery selection through `expo-image-picker` without forcing the user to crop the image. Up to five proof photos are supported per shipment; the gallery can select multiple photos in one action and camera photos can be added one at a time.
- Customer, Admin, and Courier shipment detail views can open all saved delivery-proof photos in a full-screen gallery preview.
- Couriers can edit their own profile before Admin verification. Once verified, the reducer blocks direct courier profile edits; the courier must submit a profile-change request for Admin review.
- Every role has a reset-password screen. Password changes are kept in in-memory demo state only and do not provide persistent server authentication.

### Shared
- Role-aware local app state and reducer actions.
- Status transition validation in the reducer.
- Cancellation eligibility validation and pickup-slot capacity release.
- Reusable NativeWind UI components, shared visual palette, testIDs on important controls, and global auto-dismissing popup notifications displayed above every route for create/update/delete operations.
- Custom-styled app message and confirmation dialogs for validation errors, informational messages, logout, and destructive actions. OS-level camera/gallery permission prompts remain controlled by Android.

## Demo accounts

Any non-empty password can be used for local demo login. Passwords are not authenticated or persisted.

- Customer: `budi@example.com`
- Customer: `siti@example.com`
- Admin: `admin@kirimkita.com`
- Courier: `joko@kirimkita.com`
- Courier: `agus@kirimkita.com`

You can also use the role preview cards on the development welcome screen. Logging out currently returns to this role-preview screen; this is temporary during development. The final release is planned to remove the preview screen and send users to login after logout.

## Required dependency install on the Windows project

The code uses SDK-compatible `expo-image-picker` version `~58.0.10`. The package could not be downloaded in the isolated implementation environment. In the Windows project folder, run:

```powershell
npx expo install expo-image-picker
```

This updates the lockfile and installs the matching package. Then run:

```powershell
npx tsc --noEmit
npx expo-doctor
npx expo start --clear
```

## Important demo limitations

- App state is held in memory and resets when the app is reloaded. No data is persisted between app launches.
- Login, registration, password recovery/reset, account deletion, profile-change requests, tariff management, and shipment operations are local simulations. There is no server-side security or role enforcement yet.
- Courier photos are selected from the device and displayed using a local URI. They are not uploaded to persistent cloud storage; a future backend must store them in Supabase Storage or another approved storage provider.
- The initial data has sample cities, routes, tariffs, couriers, shipments, and pickup slots. Not all possible city pairs have active tariffs; unsupported routes are blocked by the UI.
- The UI uses the normal delivery sequence. Exceptional statuses such as failed pickup, failed delivery, and returned-to-sender remain outside the interactive demo because their operational handling needs a final rule from the project specification.
- Tariff rounding, tariff validity dates, and a dedicated service-type table should be settled during the later database/schema phase.

## Suggested end-to-end manual test

1. Open the app and preview Customer.
2. Create a shipment on a supported route such as Jakarta → Bandung; use positive dimensions/weight and an available future pickup slot.
3. Return to the welcome screen and preview Admin. Open the new order, verify it, then assign an available courier.
4. Preview the assigned courier (Joko is the first demo courier). Open the assigned task and advance each status in order.
5. At `Sedang diantar`, capture or select a photo, enter the recipient name, then save the proof.
6. Return to Customer and open Track. The shipment should show `Terkirim` and its delivery proof.
7. Also test invalid weight/dimensions, unsupported route, full pickup slot, cancellation before pickup, and an attempt to use the proof action before `Sedang diantar`.

## Configuration note

`app/_layout.tsx` imports the root stylesheet as `../global.css`. Keep that path when changing the root layout. The Expo ImagePicker config plugin is present in `app.json` with camera/photo permission descriptions and microphone permission disabled.
