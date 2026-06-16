// The CargoTrack GPS monitoring services contract template (verbatim), with [$...] tokens
// that get filled from the contract/client/provider data. Ends with the "SEMNĂTURĂ UTILIZATOR"
// anchor that the app detects and tags.

export const CONTRACT_TEMPLATE = `[$CompanyName]

Contract nr. [$ContractNumber] din data [$ContractDate]

CONTRACT DE FURNIZARE DE SERVICII ŞI ECHIPAMENTE
MONITORIZARE AUTOVEHICULE PRIN GPS

Nr. [$ContractNumber] din data [$ContractDate] încheiat între:

Părţile contractante:

[$CompanyName], cu sediul în [$CompanyAddress], înregistrată la Registrul Comerţului sub [$CompanyTradeRegisterNumber], cod fiscal [$CompanyVATNumber], cont [$CompanyBankAccountNumber], deschis la [$CompanyBankName] reprezentată prin dl. Perţicaş Răzvan, în calitate de Director General, denumită în continuare vânzător/prestator.

şi

[$ClientName], cu sediul în [$ClientAddress] înregistrată la Registrul Comerţului sub numar [$ClientTradeRegisterNumber], cod fiscal [$ClientVATNumber], email [$ClientEmail], telefon [$ClientPhone], reprezentată prin [$ClientContactPerson] în calitate de [$ClientContactPersonPosition], denumită în continuare cumpărător/beneficiar.

Fidejusor: Dl/Dna ..........................................., domiciliat/ă în .........................., strada ............................................... nr. ............ bloc ..........., scara ........, apartament ............., judeţ ......................., identificat/ă prin ......... seria ........ numarul ........................., eliberat de ......................, la data de ........................., avand CNP ........................................,

au convenit să încheie prezentul contract, cu respectarea următarelor clauze:

ART. 1 OBIECTUL CONTRACTULUI

1.1. Montarea şi punerea în funcţiune a echipamentelor de monitorizare prin GPS, pe vehiculele cumpărătorului/beneficiarului.

1.2. Furnizarea serviciului de monitorizare - localizare pe teritoriul României prin asigurarea accesului în sistemul de monitorizare pe bază de abonament. Asigurarea accesului presupune, predarea către cumpărător/beneficiar a datelor şi parolei de intrare pe site-ul societăţii vânzător/prestatoare – site pe care cumpărătorul/beneficiarul îl poate accesa oricând şi astfel poate identifica/monitoriza/localiza vehiculele personale pe care sunt montate sistemele GPS, poate calcula costuri de transport, etc.

ART. 2 PREŢUL CONTRACTULUI

2.1. Tipul abonamentului: Naţional. Abonamentul "Naţional" permite monitorizarea GPS pe teritoriul României.

2.2. Contravaloarea abonamentului lunar: [$ContractPrice] Euro [$isVatPayer];

2.3. Toate preţurile sunt exprimate în Euro şi se vor calcula în lei la cursul BNR din ziua, în care se emite factura.

2.4. Facturarea abonamentelor se va face [$ContractInvoicingPeriodName], în data de [$ContractInvoiceDefaultDay] a fiecarei luni, iar factura va avea o scadenţă de 30 de zile, de la data emiterii.

2.5. Vânzătorul/prestatorul se obligă ca pe toată durata contractuală, să nu majoreze preţul abonamentului, fără acordul beneficiarului.

ART. 3 MODALITĂŢI ŞI TERMENE DE PLATĂ

3.1. Plăţile se vor efectua în Ron la cursul de schimb Euro/Ron publicat de BNR valabil la data facturării.

3.2. Plata abonamentelor şi a serviciilor de monitorizare se efectuează [$ContractInvoicingPeriodName], nu mai târziu de 30 zile de la emiterea facturii.

3.3. Perioade de Facturare este lunara, prin facturarea trimestrială a abonamentelor, se înţelege emiterea facturii în data de [$ContractInvoiceDefaultDay] a lunii curente, pentru urmatoarele 3 luni calendaristice.

3.4. Prima factură emisa catre cumparator/beneficiar, va cuprinde costurile dispozitivelor montate şi costul de montaj, dupa care, urmatoarea factura va fi (prima factura de abonament) emisă în data de [$ContractInvoiceDefaultDay] a lunii următoare.

3.6. Factura fiscală astfel emisă se va comunica către cumpărător/beneficiar personal sau prin email, conform art. 155 alin (8) lit.c din Legea 571/2003 privind Codul Fiscal.

3.8. Factura fiscală se consideră acceptată la plata fără semnătură şi ştampilă.

3.9. Factura fiscală necontestată în termen de 3 zile de la comunicare se consideră acceptată la plată.

3.12. În cazul neefectuării plăţilor la termenele specificate, cumpărătorul/beneficiarul datorează penalităţi de [$ContractPenaltyPercent]% pentru fiecare zi de întârziere din întreaga valoare a facturii restantă, până la achitarea integrală a debitului datorat, cuantumul penalităţilor putând depăşii valoarea debitului.

ART. 4 SUSPENDAREA FURNIZĂRII SERVICIILOR

4.1. Depăşirea cu mai mult de 10 zile de la scadenţă a termenelor de plată de către cumpărător/beneficiar va duce la suspendarea accesului la platforma de monitorizare, urmând ca reconectarea să se facă în termen de 48 de ore de la plata integrală a facturilor emise de către vânzătorul/prestator.

4.2. Depăşirea de către cumpărător/beneficiar cu mai mult de 15 de zile de la scadenţă a termenelor de plată a oricărei facturi, va duce la sistarea (încetarea) integrală de către vânzător/prestator a furnizării serviciilor prevăzute la art. 1 din prezentul contract.

ART. 5 DURATA CONTRACTULUI

5.1. Durata contractului este nedeterminată şi intră în vigoare la data semnării acestuia.

ART. 6 OBLIGAŢIILE PĂRŢILOR

6.1. Vânzătorul/prestatorul se obligă să instaleze echipamentele ce fac obiectul acestui contract; să ofere garanţie asupra lucrării executate; să pună la dispoziţia cumpărătorului/beneficiarului datele şi parola de intrare pe site-ul societăţii; să efectueze instructajul personalului operator al cumpărătorului.

6.2. Cumpărătorul/beneficiarul se obligă să accepte preţurile prevăzute în acest contract; să plătească contravaloarea serviciilor oferite; să respecte instrucţiunile de utilizare; să anunţe de îndată vânzătorul/prestatorul de orice defecţiune apărută în funcţionarea sistemului.

ART. 7 GARANŢII

7.6. În vederea garantării executării obligaţiilor de plată de către beneficiar, conform prevederilor prezentului contract, beneficiarul se obligă ca la semnarea contractului să constituie o garanţie.

ART. 8 PERIOADA DE GARANŢIE ACORDATĂ PRODUSELOR

8.1. Perioada de garanţie acordată de către vânzător/prestator pentru echipamentele furnizate cât şi pentru manopera de instalare, este stipulată în certificatul de garanţie al fiecărui produs şi începe din ziua montării şi punerii în funcţiune a echipamentului.

ART. 9 FORŢA MAJORĂ

9.1. Forţa majoră definită şi constatată potrivit legii, apără de răspundere partea care o invocă. Partea care invocă forţa majoră, este obligată să notifice celeilalte părţi, în termen de 5 zile de la producerea evenimentului.

ART. 10 CARACTERUL CONFIDENŢIAL AL CONTRACTULUI

10.1. Sub sancţiunea pretinderii de daune interese, cumpărătorul/beneficiarul nu are dreptul, fără acordul scris al vânzătorului/prestatorului, de a face cunoscut contractul său unei terţe părţi.

ART. 11 RĂSPUNDEREA CONTRACTUALĂ

11.1. Părţile răspund de îndeplinirea întocmai şi la timp a obligaţiilor contractuale, iar pentru neîndeplinirea obligaţiilor principale vor suporta corelativ penalităţi de [$ContractPenaltyPercent]% pe fiecare zi de întârziere din întreaga valoare a facturii restante.

ART. 12 REZILIEREA, ÎNCETAREA, MODIFICAREA CONTRACTULUI

12.1. Acest contract poate fi modificat sau reziliat numai cu acordul scris al ambelor părţi contractante.

12.11. Modificarea contractului se face, ori de câte ori este nevoie, prin acte adiţionale, cu acordul ambelor părţi.

ART. 13 NOTIFICĂRI

13.1. Orice notificare adresată de oricare din parte a contractului către cealaltă, este valabil îndeplinită dacă va fi transmisă la adresa/sediul prevăzut în partea introductivă a prezentului contract.

ART. 14 ALTE CLAUZE

14.1. Rezilierea, totală sau parţială a clauzelor contractului, nu are nici un efect asupra obligaţiilor deja scadente între părţi.

ART. 15 CLAUZE FINALE, REZOLVAREA LITIGIILOR

15.2. Eventualele litigii care s-ar putea ivi în legătură cu acest contract vor fi soluţionate pe cale amiabilă, iar dacă părţile nu cad de acord, vor fi soluţionate de instanţele de judecată competente de la sediul vânzătorului/prestatorului.

Prezentul contract a fost încheiat azi [$ContractDate], în 2 (două) exemplare originale, câte unul pentru fiecare parte contractantă.

Vânzător/prestator
[$CompanyName]
Semnătură şi ştampilă

Cumpărător/Beneficiar
[$ClientName]
Semnătură şi ştampilă

SEMNĂTURA CLIENTULUI

Poţi modifica oricând opţiunile selectate prin apel telefonic la 0374430065, Serviciul Clienţi CargoTrack.

SEMNĂTURĂ UTILIZATOR`;
