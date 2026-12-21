---
sidebar_position: 5
---

# Backups

Backups go to [storage.bd](https://storage.bd), encrypted before they leave your account. Your hosting provider usually sets this up for you when your account is created. If you see a message asking you to set it up, go to **System > Config > Storage.bd**, or ask your provider.

You can also use your own storage.bd account instead of your provider's: create a backup space in the storage.bd dashboard and enter its **Space ID**, **Space access key ID** and **Space secret key** there. The space access key belongs to that one backup space and is only for this account's backups.

## Files

- **Back up:** in the file manager, right-click a file or folder and choose **Backup Now**. The output is shown as it runs.
- **Restore:** **Backups** lists your snapshots. Choose **Restore Snapshot** on the one you want.

## Databases

In **Database**, open a database's **Backups** to back it up now or restore an earlier backup. This works for MySQL/MariaDB, PostgreSQL, MongoDB, and MSSQL (MSSQL only when your provider runs it on the same server).

## Automatic backups

If your hosting provider has turned this on, **Backups** shows an **Automatic backups** card:

1. Switch it **On**.
2. Choose how often it runs, up to the daily maximum your provider set. The times are spread over the day for you; change any of them.
3. Choose every day or only some days, and whether to back up files, databases or both.
4. Under **Keep old automatic backups**, choose how many daily, weekly and monthly backups to keep (7, 4 and 12 to start with).
5. **Save.** The card then shows the next backup and how the last one went.

You get a notification if an automatic backup fails. Backing up by hand keeps working and doesn't count towards the maximum.

After each automatic backup, older automatic backups are removed: of each day, week and month only the newest is kept, up to the numbers you chose. Backups you make by hand are never removed.

## Not included

Domain and web server settings, SSL certificates, DNS records and Git connections are not part of these backups. Your provider keeps a separate backup of the server itself.
