---
sidebar_position: 1
---

# Intro

`eh-manager` is a command-line tool that installs and updates EHM on your server. It downloads the release from [EpicLabs23/ecp-ehm-free](https://github.com/EpicLabs23/ecp-ehm-free), checks the server against the release's requirements, writes EHM's configuration and starts it under PM2.

| Command | What it does |
| :--- | :--- |
| `eh-manager install-ehm` | First install. See [Install EHM](../ehm/ehm-install). |
| `eh-manager update-ehm` | Update to a newer release. See [Update EHM](../ehm/ehm-update). |
| `eh-manager nginx-default-page` | One-time: show a "No website here yet" page for domains with no site, and refuse HTTPS for them. See [Default page for unconfigured domains](../ehm/default-page). |
| `eh-manager fix-disk-quota` | Turn account disk limits back on if they stopped working, for example after a kernel upgrade. Safe to run again. See [Troubleshooting](../reference/troubleshooting#disk-limits-stopped-working). |

Run it as root. It asks for anything it needs; every prompt also has a command-line flag for non-interactive use.
