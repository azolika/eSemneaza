# Fișă tehnică — Soluție de semnare electronică a contractelor (integrare eSemnează.ro)

> Document orientativ pentru oferta tehnică și dosarul de finanțare. Valorile marcate
> „de completat” se ajustează cu datele reale ale beneficiarului (CargoTrack).

## 1. Descrierea soluției

Soluția digitalizează complet fluxul de semnare a contractelor cu clienții, prin integrarea
platformei de semnătură electronică **eSemnează.ro** (operată de Innovoris Labs IT SRL) în
aplicația internă de administrare a beneficiarului (CTS Admin). Procesul „pe hârtie / cu token”
este înlocuit cu un flux digital end-to-end: generare document → semnare electronică (client +
prestator) → urmărire stare → arhivare automată a documentului semnat și a certificatului.

## 2. Obiective și beneficii

- Eliminarea hârtiei din fluxul de contractare (contracte și acte adiționale).
- Reducerea timpului de semnare de la zile la minute.
- Trasabilitate completă (jurnal de audit: cine, când, de pe ce IP, autentificare OTP).
- Conformitate juridică (eIDAS, Legea 214/2024) și de protecție a datelor (GDPR).
- Centralizarea și arhivarea automată a documentelor semnate în sistemul propriu.

## 3. Funcționalități principale

1. **Generarea automată a contractului** din datele clientului (șablon parametrizat,
   diacritice românești, document multi-pagină).
2. **Plasarea automată a câmpurilor de semnătură** prin etichete text invizibile
   (`{{s:n}}`) ancorate în document — fără poziționare manuală pe coordonate.
3. **Semnare cu doi semnatari**:
   - *clientul* — semnare interactivă prin link, cu **autentificare în doi pași (e-mail + OTP SMS)**;
   - *prestatorul (CargoTrack)* — **semnătură aplicată automat** (programatic), opțională.
4. **Urmărirea stării în timp real** (În curs / Finalizat / Anulat / Respins) prin **webhook**
   (`REQUEST_COMPLETED`, `RECIPIENT_SIGNED`, `RECIPIENT_REJECTED`), cu mecanism de rezervă prin
   interogare periodică.
5. **Arhivarea automată** a documentului semnat și a **certificatului de semnare** în stocarea
   proprie, la finalizare.
6. **Descărcare securizată** a documentelor prin domeniul propriu (proxy), fără expunerea
   linkurilor temporare ale furnizorului.
7. **Memento** către semnatari și **anulare** cerere de către expeditor.
8. Interfață de tip panou de administrare (clienți, contracte, stări de semnare).

## 4. Conformitate și standarde

- **eIDAS** — Regulamentul (UE) nr. 910/2014.
- **Legea nr. 214/2024** privind semnătura electronică (efecte juridice, admisibilitate ca
  probă). Nivel tehnic: **semnătură electronică simplă (SES)** cu sigilare **PAdES** și jurnal de
  audit; autentificare suplimentară prin OTP pentru forță probatorie ridicată.
- **Sigiliu PAdES** validat prin **Adobe Approved Trust List (AATL)** (certificat emis de
  DigitalSign, autoritate de certificare).
- **GDPR** — datele sunt stocate și prelucrate **exclusiv în UE**; furnizorul pune la dispoziție
  **DPA**, listă de sub-împuterniciți (toți în UE) și un **ISMS aliniat ISO/IEC 27001**.

## 5. Securitate

- Cheia API este stocată **exclusiv pe server** (nu ajunge niciodată în browser); toate apelurile
  trec printr-un strat intermediar (BFF) pe domeniul propriu.
- **Autentificare în doi pași** (OTP prin SMS) pentru semnatari.
- **Criptare în tranzit (TLS)**; verificarea autenticității webhook-urilor prin secret partajat.
- Jurnal de audit electronic pentru fiecare semnătură (IP, user agent, marcaj de timp, OTP).

## 6. Arhitectură și tehnologii

- **Frontend + Backend**: aplicație web Next.js (React), cu strat server-side de tip
  Backend-for-Frontend care deține cheia API și mediază apelurile către eSemnează.
- **Integrare**: API REST eSemnează.ro (`app.esemneaza.ro/api/v1`).
- **Procesare documente**: generare PDF (font Unicode pentru diacritice), tag-uire text pentru
  câmpuri de semnătură.
- **Stocare/arhivare**: documentul semnat + certificatul, în stocarea proprie a beneficiarului
  (UE).
- **Extensibilitate**: punctele de integrare permit conectarea ulterioară la sistemele interne
  (ERP / CRM / HR / contabilitate).

## 7. Indicatori de impact (de completat cu valori reale)

| Indicator | Înainte | Țintă după implementare |
|---|---|---|
| Documente semnate electronic / an | de completat | de completat |
| Timp mediu de semnare a unui contract | de completat (ex. 3–5 zile) | de completat (ex. < 1 zi) |
| Ore administrative economisite / lună | de completat | de completat |
| Procent procese de contractare fără hârtie | de completat | de completat (ex. 90–100%) |
| Costuri tipărire/curierat eliminate / an | de completat | de completat |

> Acești indicatori sunt urmăriți explicit în grila de evaluare a apelurilor de digitalizare.

## 8. Etape de implementare (estimativ)

1. **Analiză și configurare** (șabloane de contract, fluxuri, roluri) — ~2 săptămâni.
2. **Integrare API + generare/semnare documente** — ~3–4 săptămâni.
3. **Webhook, arhivare, descărcare securizată** — ~2 săptămâni.
4. **Testare, securitate, instruire utilizatori** — ~2 săptămâni.
5. **Punere în producție și monitorizare** — ~1 săptămână.

> Durată orientativă totală: ~2–3 luni, în funcție de complexitatea integrărilor cu sistemele
> existente.

## 9. Program de finanțare vizat (orientativ)

- **Principal:** **Programul Regional Nord-Vest 2021–2027**, gestionat de **ADR Nord-Vest** —
  Prioritatea privind competitivitatea și **digitalizarea IMM-urilor** (apelul de transformare
  digitală a IMM-urilor). Regiunea acoperă județele Cluj, Bihor, Bistrița-Năsăud, Maramureș,
  Satu Mare, Sălaj. Codul exact al acțiunii, intensitatea, plafoanele (orientativ
  ~15.000–200.000 EUR) și fereastra de depunere se confirmă în **ghidul solicitantului** publicat
  pe site-ul ADR Nord-Vest.
- **Complementar:** **PoCIDIF, Acțiunea 2.4 – EDIH** (Hub European de Inovare Digitală acreditat
  din regiune) — servicii de consultanță, testare și formare, intensitate până la 100%, disponibil
  până în 2029; nefiind achiziție de la o întreprindere legată, nu este afectat de regulile privind
  părțile afiliate.

> Notă de eligibilitate: digitalizarea „avansată” trebuie să reprezinte ponderea majoritară a
> proiectului; semnătura electronică este o componentă într-un proiect mai amplu (DMS, integrări
> ERP/CRM/HR, securitate cibernetică). Costul dezvoltării realizate de un furnizor **afiliat**
> (Trakosoft) nu este, de regulă, eligibil — se tratează ca aport propriu; eligibile rămân licența
> software și achizițiile de la furnizori independenți. Eligibilitatea finală se verifică în ghidul
> solicitantului.

## 10. Condiții și aspecte de clarificat cu furnizorul

- Cont eSemnează cu **cheie API** și **semnătură implicită** configurată (pentru semnarea
  automată a prestatorului).
- **Validitate pe termen lung (LTV / marcaj temporal calificat, PAdES-LTA)** — de confirmat cu
  furnizorul; documentele actuale sunt PAdES de bază.
- Înregistrarea **URL-ului de webhook** (necesită expunere publică / domeniu).

---

*Document tehnic orientativ; nu constituie consultanță juridică sau fiscală. Eligibilitatea
costurilor și condițiile de finanțare se verifică în ghidul solicitantului aprobat pentru apelul
vizat.*
