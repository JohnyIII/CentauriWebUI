# Centauri Carbon – přístup, firmware a síť (provozní poznámky)

Provozní „co víme" o fyzické tiskárně **ELEGOO Centauri Carbon** (CC1, originál) na LAN.
Sesbíráno 2026-07-10 při řešení opakovaných výpadků připojení. Slouží jako baseline pro CarbonControl i pro příští ladění.

## 🔖 Identita zařízení

| Údaj | Hodnota |
|---|---|
| Model | ELEGOO Centauri Carbon (CC1) |
| IP | `192.168.0.101` (na `192.168.0.1` gateway) |
| Wi-Fi MAC | `78:be:81:8:be:7f` → **FN-LINK Technology** (Wi-Fi modul) |
| SDCP Name / MachineName | `Centauri Carbon` |
| MainboardID | `38711f580103147000001c0000000000` |
| SDCP ProtocolVersion | `V3.0.0` |
| Stock firmware (před zásahem) | **V1.4.46** (2026-05-08, poslední oficiální) |
| Aktuální firmware | **OpenCentauri patched**, SDCP hlásí `FirmwareVersion: V0.4.0-o` (`-o` = OpenCentauri) |

> **Doporučení:** dát na routeru **DHCP rezervaci** `.101` na MAC `78:be:81:8:be:7f`, ať IP neskáče.

## 🐧 Co běží uvnitř (přes SSH)

- **OS:** BusyBox v1.27.2 (`ash`), **Tina Linux „Neptune"** (build `6191F77D`) – Allwinner base.
- **Kernel:** `Linux 5.4.61-ab1444 #1 SMP PREEMPT ... armv7l` (32-bit ARM).
- **OpenCentauri fork:** https://github.com/suchmememanyskill/OpenCentauri/
- motd obsahuje `coredump_helper.sh %p %t` → systém si při pádu **dumpuje core** (tj. pády jsou očekávaná/logovaná událost).
- Deska je **hodně resource-limited** – dle OpenCentauri docs není prostor na pluginy navíc.

## 🔑 Přístup

### SSH (jen po instalaci OpenCentauri patched / COSMOS)
```bash
ssh root@192.168.0.101
# heslo: OpenCentauri
```
- Server: `OpenSSH_10.2`, port 22, host key ED25519, prompt `root@OpenCentauri:~#`.
- Neinteraktivně (heslo přes `expect`, macOS má `/usr/bin/expect`):
  ```bash
  expect -c 'spawn ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    -o PreferredAuthentications=password -o PubkeyAuthentication=no root@192.168.0.101 "uptime";
    expect -re "assword:"; send "OpenCentauri\r"; expect eof'
  ```
- **SSH je záchranná brzda:** při záseku se dá přihlásit a restartovat službu / číst logy místo tvrdého vypínání (pokud zrovna drží linka – viz níže).

### Síťové porty (když je L3 nahoře)
| Port | Účel |
|---|---|
| UDP 3000 | SDCP discovery – broadcast `M99999` → JSON s identitou (takhle tiskárnu hledá slicer/app) |
| TCP 3030 | SDCP control (WebSocket + `http://IP:3030/uploadFile/upload` pro upload) |
| TCP 80 | web |
| TCP 22 | SSH (jen patched/COSMOS) |

### Tisk
- **Slicer / Elegoo app:** připojení na IP `192.168.0.101` přes SDCP (i na patched fw, ten Elegoo stack zůstává). Mainsail/webUI má až COSMOS.
- **USB flashka:** gcode → tisk z displeje. **Nejspolehlivější cesta, obchází síť úplně.**

## 🚨 Hlavní problém: nestabilní síť / zásek řídicí vrstvy

**Vzorec (opakovaně potvrzený):** Wi-Fi modul (L2) zůstává živý – ARP na `.101` odpovídá i po `arp -d` – ale **L3 (ICMP i TCP) zmlkne**. Protože ICMP obsluhuje kernel, ne aplikace, zmlknutí ping = zaseknutý/rebootující **celý hlavní systém**, ne jen jedna služba.

**Časová osa 2026-07-10:**
1. Stock V1.4.46: připojení fungovalo, ale **nahrání tisku ze sliceru shodilo firmware** („CHYBA") → poté nedostupná, jen ARP živý. Recovery jen tvrdým restartem.
   - Souvislost: Centauri má **limit ~4 síťová spojení** (dle Electus supportu); vyčerpání poolu + upload → zásek. Moje opakované port-skeny/SDCP tomu možná přispěly.
2. Po flashnutí **OpenCentauri patched**: hned po instalaci (cca 14:06–14:08) SSH **fungovalo** (2× kompletní session). Pak se stav zhoršil.
3. Od ~14:10: **TCP session se neudrží ani sekundu** (SSH padá uprostřed), jednotlivé pingy občas projdou, jindy 100 % loss. ARP pořád živý. → vypadá na **crash/reboot smyčku patched fw** nebo extrémně ztrátovou linku.

**Pozn.:** vzdálenost není příčina – tiskárna je ~2 m od AP, ve stejné místnosti. Latence na router z Macu 3–6 ms (OK); na tiskárnu, když jela, avg ~115 ms / max ~223 ms + později velká ztrátovost. Problém je na RF/link straně tiskárny (nebo v jejím systému), ne v LAN.

### 🔑 Zpřesněný nález (2026-07-10, přes SSH na patched fw)

**Síť unese jen krátké burst, ne souvislý TCP přenos:**
- ICMP ping = stabilní (po jednom bootu **15/15**), jednotlivé pakety projdou.
- **Krátký** SSH příkaz (`uname`) hned po bootu **1× prošel**.
- **Delší/souvislý** výstup (SSH dump ~1 KB) se **vždy rozpadl během ~1–2 s** (`expect` končí EOF bez markeru, tj. session je násilně ukončena – ne timeout, ne špatné heslo).
- Po ~40 min uptime **selhal i ten nejmenší** SSH příkaz → **progresivní degradace s dobou běhu** (podezření: mem leak / runaway proces / degradace Wi-Fi driveru).

**Důsledek:** tohle je přesně důvod, proč **padá gcode upload** – je to souvislý přenos, a ten linka neustojí. Sjednocuje to celý problém pod jednu příčinu: **Wi-Fi modul/driver (FN-Link) nezvládá souvislý TCP stream**, zhoršuje se s uptime. Není to limit 4 spojení ani „jen" freeze firmwaru. Patched fw to nevyřešil (dal ale SSH, čímž šlo tohle vůbec diagnostikovat).

### 🎯 Rozhodující izolační test (RF vs vadný modul)
1. Přepnout AP na **opačné pásmo** (2,4 ↔ 5 GHz) + jiný kanál → retest souvislého přenosu.
2. Dát tiskárnu **na ~0,5 m od AP** a zkusit velký upload / delší SSH.
   - Když se to spraví → **RF/rušení**. Když ne → **vadný Wi-Fi modul/driver** (SW oprava nepomůže; USB-only workflow, příp. reklamace u Elega).

## 🧰 Diagnostický postup pro příště

```bash
# 1) L3 živé?  (POZOR: na macOS je `ping -t N` CELKOVÝ timeout v sekundách, ne TTL!)
ping -c 3 -t 3 192.168.0.101

# 2) Žije aspoň Wi-Fi modul (L2)?  ARP i po smazání = modul odpovídá
sudo arp -d 192.168.0.101; ping -c1 -t2 192.168.0.101 >/dev/null; arp -n 192.168.0.101

# 3) MAC → výrobce (potvrzení že .101 je tiskárna)
curl -s "https://api.macvendors.com/78:be:81:8:be:7f"   # → FN-LINK

# 4) SDCP discovery (co dělá slicer/app)
python3 - <<'PY'
import socket
s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);s.setsockopt(socket.SOL_SOCKET,socket.SO_BROADCAST,1);s.settimeout(3)
s.sendto(b"M99999",("192.168.0.101",3000))
try: d,a=s.recvfrom(8192); print(d.decode('utf-8','replace'))
except Exception: print("bez odpovedi")
PY

# 5) porty
for p in 22 80 3030; do nc -z -G 2 192.168.0.101 $p 2>/dev/null && echo "OPEN $p" || echo "closed $p"; done
```

Interpretace:
- **ARP živý + ping mrtvý** → hlavní systém zaseknutý/rebootuje → tvrdý restart (vypnout ~30 s).
- **ping OK ale TCP/SSH padá** → silná ztrátovost paketů na Wi-Fi → problém s linkou/RF.
- **Vše OK ale slicer nevidí** → problém v aplikaci, ne v tiskárně.

## ✅ Doporučené kroky (od nejjistějšího)

1. **Tisk z USB** – funguje bez ohledu na síť.
2. **Vyřešit Wi-Fi link** (kořen): zkusit 2,4 GHz vs 5 GHz, změnit kanál, ověřit rušení; sílu signálu vidět na displeji. 2 m od AP by mělo dávat plný signál – když ne, podezřelý modul/anténa/driver.
3. **DHCP rezervace** `.101`.
4. Kdyby patched fw zůstal nestabilní (crash loop): zvážit **downgrade na oficiální 1.1.40** (`Install Official 1.1.40` stejným USB postupem) nebo naopak **COSMOS/Klipper** (nahradí celý síťový stack – beta, viz `../../` OpenCentauri docs).
5. Nesondovat tiskárnu zbytečně moc paralelně (limit ~4 spojení).

## 🛰️ Ovládání přes SDCP bez sliceru

Přesunuto 2026-11-27 do `~/.ai/TISK-3D.md`, sekce „Ovládání přes SDCP“ (kanonické znalosti o 3D tisku pro Clauda, Codex a appku Tisk 3D).

## 🔗 Reference
- OpenCentauri patched: https://docs.opencentauri.cc/patched-firmware/
- COSMOS (Klipper, beta): https://docs.opencentauri.cc/klipper-conversion/cosmos/cosmos/
- Firmware archiv / USB update: https://docs.opencentauri.cc/software/updates/
- Fork: https://github.com/suchmememanyskill/OpenCentauri/
- Síťový limit spojení (Electus): https://help.electusdistribution.com.au/hc/en-us/articles/49603377352473
