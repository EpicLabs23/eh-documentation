---
sidebar_position: 10
---

# Two-Factor Sign-In

Two-factor sign-in asks for a 6-digit code from an app on your phone after your password. Someone who learns your password still can't sign in without your phone.

It's optional. Your hosting provider decides whether it's offered. If it isn't, **System > Security** says so.

## Turn it on

1. Install an authenticator app on your phone, for example Google Authenticator, Microsoft Authenticator, 1Password or Authy.
2. In ECP, open **System > Security** (also in the menu under your avatar) and choose **Turn on**.
3. Enter your password.
4. Scan the QR code with the app. If you can't scan it, type the key shown under it into the app.
5. Enter the 6-digit code the app shows.
6. Save your **backup codes**. Each one signs you in once if you don't have your phone. They are shown only this once. Copy or download them and keep them somewhere other than this computer.

From then on, after your password, ECP asks for the code from the app. A backup code works there too.

## Backup codes and turning it off

On **System > Security**:

- **New backup codes**: enter a code from the app to get a fresh set. The old set stops working.
- **Turn off**: enter your password and a code from the app (or a backup code).

## Lost your phone and your backup codes?

Contact your hosting provider. After checking it's really you, they can reset two-factor sign-in for your account. You then sign in with your password alone and can turn it on again.

## Good to know

- Too many wrong codes lock sign-in for 15 minutes.
- Turning it on doesn't sign out other devices that are already signed in. To sign them out, change your password.
- Your hosting provider's "Log in to ECP" link, and apps you approved under **System > Connected Apps**, don't ask for your code. You can remove a connected app at any time.
