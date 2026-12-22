# Crypten Wallet Organizer

Every wallet secret in one encrypted workspace: the networks you use, your wallet addresses, the private keys and seed
phrases behind them, the passwords of your wallet apps and your notes — encrypted with AES-256-GCM under a key file and
its password, verified with SHA3-512 on every save, and kept only on your own device. It is not a wallet: it never holds
or moves funds, signs nothing and never goes online. Free for everyone.

**Website:** <https://obi-tirips.github.io/crypten-wallet-organizer/>

This repository holds the organizer's website, served by GitHub Pages, and its downloads, in
[Releases](https://github.com/obi-tirips/crypten-wallet-organizer/releases). Its source code is not here.

## Download

Version 0.0.1 is for Windows and Linux, in
[release v0.0.1](https://github.com/obi-tirips/crypten-wallet-organizer/releases/tag/v0.0.1); the Android app will come
through Google Play.

| File | What it is | Needs |
|---|---|---|
| `crypten-wallet-organizer_v0.0.1_embeddedJRE27.exe` | Installer: the app with its own Java, into Program Files, uninstalled from Windows' settings | nothing |
| `crypten-wallet-organizer_v0.0.1_embeddedJRE27.zip` | Portable: unzip anywhere and run `CryptenWalletOrganizer.exe`; nothing is installed | nothing |
| `crypten-wallet-organizer_v0.0.1.exe` | Launcher: a small download that runs on the Java on your computer | Java 25 or newer |
| `crypten-wallet-organizer_v0.0.1.jar` | The app in one jar, with JavaFX for Windows: `java -jar crypten-wallet-organizer_v0.0.1.jar` | Java 25 or newer |
| `crypten-wallet-organizer_v0.0.1_linux.jar` | Linux (x64): the app in one jar, with JavaFX for Linux | Java 25 or newer |

Before your first start: nothing can be opened without **both** the key file and its password. Keep a copy of your key
file somewhere safe, never forget its password, and make an encrypted export of your workspace now and then.

## Check your download

Every file of a release is signed with Crypten Wallet Organizer's own ML-DSA-87 key (FIPS 204, context
`crypten-wallet-organizer-release-v1`). Beside each file, the release holds:

- `<file>.sig.txt`, its signature, and
- `<file>.sha3-512.txt`, its SHA3-512 hash and name on one line.

The website shows both under each download, with the key's fingerprint, which the desktop app's About shows too. Check
the file's SHA3-512 with a tool that is not the organizer, `<file>` being the file you downloaded:

| System | Command |
|---|---|
| Windows 11 24H2 or newer | `certutil -hashfile <file> SHA3-512` |
| Linux, with OpenSSL | `openssl dgst -sha3-512 <file>` |
| Any system with Python 3 | `python3 -c "import hashlib,sys; print(hashlib.sha3_512(open(sys.argv[1],'rb').read()).hexdigest())" <file>` |

It must agree with the file's `.sha3-512.txt` and with the website.

## Before you update

Every new version is made to open the workspaces and exports earlier versions wrote. Still, keep the version you use now
until the new one has opened your workspace, and make an encrypted export before you update. Earlier versions are, in
most cases, in this repository's [Releases](https://github.com/obi-tirips/crypten-wallet-organizer/releases), but your
own copy is the one you can count on. If a newer version ever cannot open your workspace, nothing is lost: open it in
the older version, make an encrypted export of everything, and restore that export as a new workspace in the newer
version, with the same key (the website's *If a new version cannot open your workspace* says it step by step).

## Safety

We will never ask for your password, your keys or your data. Beware of fake e-mails: write only to the address below,
and check who a message really comes from. Lost means lost: without the key file and its password, nobody can open your
workspace, so distrust every "recovery" offer.

## Contact

<obi.tirips@gmail.com>
