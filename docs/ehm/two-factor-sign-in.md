---
sidebar_position: 20
---

# Two-Factor Sign-In

EHM staff and ECP customers can add a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, Authy and others) to their password. It's optional for everyone: each person turns it on for themselves.

## For staff

Open your profile (**Edit Profile**). Under **Two-factor sign-in**, choose **Turn on**, enter your password, scan the QR code, enter the code from the app, and save the backup codes. From then on, EHM asks for a code after your password.

## Offering it (admins)

**System Configs > Two-Factor Sign-In**:

- **Offer it to staff (EHM)**: on by default.
- **Offer it to customers (ECP)**: off by default. Customers find it in ECP under **System > Security**. Their control panel must be on a version that has it.

Switching an option off only hides it from people who haven't turned it on. Anyone who already uses two-factor sign-in keeps it.

The setting needs `EHM_ENCRYPTION_KEY` in `ehm-api/.env`, which EHM updates have created since 1.0.9. Without it, the page shows a warning and nobody can turn two-factor on.

## Lost phone and backup codes

Make sure it's really them first. Then:

- **A staff user** (admins only): **Users**, then **Action > Reset two-factor**.
- **A customer**: open the account, choose **Edit**, then **Reset** under **ECP two-factor sign-in**.

They can then sign in with their password alone and set two-factor up again.

## What doesn't ask for a code

- **Log in to ECP** from EHM, and reseller panel links. They use the staff member's or reseller's own sign-in.
- Integration API clients (machine credentials).
- Apps a customer approved under **System > Connected Apps** in ECP.
