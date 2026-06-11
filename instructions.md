# Uputstvo za Testiranje i Rad Web Sajta (Melting Host)

Ovaj fajl sadrži detaljne instrukcije o tome kako da pokreneš sajt, kako da istestiraš manuelni i automatski (API) mod, kako se koristi terminal i kako su pokriveni svi moduli iz FOSSbilling-a.

---

## 1. Pokretanje Aplikacije

Aplikacija je izgrađena u Next.js-u i uspešno se kompajlira sa nula grešaka.

* **Razvojni mod (Development):**
  ```bash
  npm run dev
  ```
  Sajt će biti dostupan na adresi `http://localhost:3000`.

* **Produkcioni mod (Build & Start):**
  ```bash
  npm run build
  npm run start
  ```

---

## 2. Podrazumevani Nalozi za Testiranje

U bazi podataka i mock memoriji su podešena dva standardna naloga:
* **Klijent:** `client@test.com` / lozinka: `123456` (Alpha Client, Novi Sad, Serbia)
* **Admin:** `admin@test.com` / lozinka: `123456` (Admin User, Berlin, Germany)

### Registracija novih naloga:
Prilikom kreiranja novog naloga na stranici `/register`, od korisnika se zahteva unos sledećih podataka:
* **First Name** (Ime) i **Surname** (Prezime)
* **Country** (Država) i **Town** (Grad)
* **Agency / Company Name** (Naziv agencije ili kompanije)
* **Email Address** (Email) i **Password** (Lozinka)

Ovi podaci se automatski upisuju u bazu i prikazuju administratoru u **Admin Portalu** u sekciji **Client Account Manager** (lokacija je prikazana sa pin ikonicom 📍 ispod naziva kompanije, a ime i prezime sa ikonicom 👤 ispod email adrese).

---

## 3. Kako Testirati Manuelni Mod (Samo za Domene i SSL)

Domeni i SSL sertifikati zahtevaju ručnu aktivaciju od strane administratora, dok je VPS hosting u potpunosti automatizovan.

### Korak-po-korak testiranje za Domene i SSL:
1. U `.env` fajlu postavi modove na `manual`:
   ```env
   DOMAINS_FULFILLMENT=manual
   SSL_FULFILLMENT=manual
   ```
2. Prijavi se kao klijent (`client@test.com` / `123456`) i idi na stranicu **Domains & SSL**.
3. Registruj domen ili naruči SSL sertifikat.
4. Klijent će odmah videti obaveštenje na ekranu:
   * **Za domen:** `Success! Your request to register the domain "domain.com" has been received. Your domain will be ready in a few hours.`
   * **Za SSL:** `🎉 SSL Certificate Order placed successfully! Your SSL certificate will be ready in a few hours.`
5. Klijent vidi žuti status `Awaiting Domain Setup` ili `Awaiting SSL Setup` na kartici sa natpisom da će biti aktivno za par sati.
6. Prijavi se kao administrator (`admin@test.com` / `123456`) i klikni na **`ADMIN PORTAL`** dugme u sidebar-u.
7. Na dnu ekrana, u sekciji **"Pending Fulfillment Queue"**, naći ćeš klijentove zahteve za domen i/oder SSL.
8. Kada registruješ domen kod registrara (npr. Porkbun) ili generišeš SSL CRT kod kod provajdera (npr. GoGetSSL):
   * **Za domen:** Klikni na dugme **"Mark Registered (Active)"** u admin panelu.
   * **Za SSL:** Unesi/pejstuj dobijeni CRT kod i klikni na **"Activate & Deploy SSL"**.
9. Klijentu se na panelu odmah uklanjaju obaveštenja o čekanju i usluga postaje aktivna (zeleni status `SSL Active` i dostupni podaci).

---

## 4. Kako Testirati Automatski Mod za VPS (Potpuna Automatizacija)

VPS serveri su potpuno automatizovani i ne zahtevaju nikakvo odobravanje od strane administratora na sajtu.

### Korak-po-korak testiranje za VPS:
1. Klijent se prijavi na svoj nalog i ode na stranicu **Cloud Hosting**.
2. Unese ime i klikne na dugme **"Deploy Virtual Server Node"**.
3. **API kreiranje:**
   * Ako si uneo realan token u `.env` pod `NEBULA_API_TOKEN`, aplikacija šalje zahtev direktno Hetzner Cloud API-ju i u pozadini povlači IP adresu i root lozinku.
   * Ako nisi uneo token, sistem simulira kreiranje servera i automatski mu dodeljuje IP i generiše lozinku za pristup.
4. U roku od par sekundi server prelazi u status `RUNNING`, klijent dobija sve pristupne podatke i može odmah da otvori konzolu (`>_ Console Terminal`) ili se poveže preko SSH sa svog računara. Administrator ne mora ništa da odobrava!

---

## 5. Kako se Koristi Terminal na Sajtu

* **Klijent terminal:** Klijent pristupa terminalu klikom na ljubičasto dugme **`>_ Console Terminal`** u sekciji **Cloud Hosting**.
* **Dozvoljene komande:** Terminal simulira KVM konzolu i prihvata sledeće komande (sve su whitelabelovane i Hetzner se nigde ne spominje):
  * `help` - prikazuje dostupne komande.
  * `status` - prikazuje status servera i aktivnu licencu pod Melting Host mrežom.
  * `neofetch` - prikazuje informacije o operativnom sistemu (Ubuntu 22.04) i procesoru.
  * `free -m` - prikazuje iskorišćenost RAM memorije u skladu sa zakupljenim planom.
  * `df -h` - prikazuje iskorišćenost SSD diska.
  * `ping google.com` - simulira mrežni odziv.
  * `deploy-site <ime_sajta>` ili `transfer-site <ime_sajta>` - prenosi sajt koji je klijent napravio u Website Builderu direktno na izabrani VPS i automatski konfiguriše Nginx virtuelni host.
* **Eksterni terminal (SSH):** Klijent može koristiti standardni CMD, PowerShell ili VS Code terminal sa svog kompjutera i povezati se preko SSH komande koja mu je ispisana na dashboardu:
  ```bash
  ssh root@IP_ADRESA
  ```
  Lozinka mu je bezbedno prikazana u kartici servera.

---

## 6. Upravljanje Klijentima i Otkazivanje VPS-a (Zaštita od Zloupotrebe)

Kao administrator, u svom **Admin Portalu** sada imaš punu kontrolu nad korisničkim nalozima i resursima kako bi sprečio bilo kakvu zloupotrebu:

* **Prikaz Klijent ID-jeva:** U admin panelu svaki registrovani klijent ima svoj jedinstveni ID (npr. `#12`), spisak resursa (koliko sajtova, VPS-ova i domena koristi) i svoj trenutni status.
* **Suspenzija naloga (Suspend Account):** Klikom na dugme **"Suspend"** pored korisnika, nalog se odmah blokira u bazi. Klijent se automatski odjavljuje, a pri svakom sledećem pokušaju prijave ispisuje mu se poruka na engleskom:
  `This account has been suspended. Please contact support.`
  Ukoliko klijent reši problem, na isto dugme (**"Unsuspend"**) ga možeš aktivirati nazad.
* **Brisanje profila (Delete Profile):** Klikom na ikonicu kante za smeće, trajno brišeš klijenta iz baze. Zbog sigurnosnih podešavanja u bazi podataka (`ON DELETE CASCADE`), brisanjem korisnika se **automatski brišu i svi njihovi sajtovi, VPS serveri i registrovani domeni**.
* **Otkazivanje VPS servera (Cancel/Terminate Server):** Pod odeljkom *"Virtual Server Hypervisor Nodes"*, pored svakog aktivnog VPS-a imaš dugme **"Cancel Server"**. Ako klijent zloupotrebljava VPS (npr. šalje spam, radi napade ili rudari), klikom na ovo dugme šalje se zahtev za brisanje direktno Hetzner Cloud API-ju koji gasi i briše tu virtuelnu mašinu, a zatim se server uklanja iz baze.

---

## 7. Pokrivenost Modula u Odnosu na FOSSbilling

Naša Next.js aplikacija u potpunosti zamenjuje i unapređuje FOSSbilling na moderniji način:

| FOSSbilling Modul | Kako je rešen u našem kodu | Status |
| :--- | :--- | :--- |
| **Klijentski Nalozi** | Baza podataka u PostgreSQL-u sa tabelom `users` i sigurnim sesijama. Uvedena je pretraga po ID-ju, mogućnost suspenzije i potpunog brisanja profila. | ✅ Kompletno |
| **Poručivanje VPS-a** | Modul `/api/servers` koji je potpuno automatizovan (Hetzner API). Admin ima mogućnost trenutnog otkazivanja servera ukoliko klijent krši pravila. | ✅ Kompletno |
| **Registracija Domena** | Modul `/api/domains` sa Porkbun integracijom i ručnim odobravanjem. | ✅ Kompletno |
| **SSL Sertifikati** | Modul `/api/ssl` koji skladišti CSR i omogućava unos CRT koda u bazu. | ✅ Kompletno |
| **Tiketi / Podrška** | Zamenjeno modernim **Live Support Chat-om** u realnom vremenu (klijentski widget + admin chat panel), uz sigurnosnu proveru tipova fajlova i automatsko čišćenje starih slika. | 🔥 Unapređeno |
| **Naplata / Statistika** | Tabela `sales` koja beleži uplate i prikazuje ukupne prihode na admin panelu. | ✅ Kompletno |
| **Website Builder** | **Dodatni modul** koji FOSSbilling nema. Klijenti mogu da izgrade sajt i prebace ga direktno na svoj VPS kroz terminal. | 🚀 Dodatna vrednost |
