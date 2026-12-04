// Tek kural motoru: FATCA/CRS öz beyan makullük testi.
// Katalog F01–F11 ve C01–C20, 2017 OECD CRS metni ile Türkiye–ABD Model 1 IGA Ek I'e göre.
// Ek kurallar (C21–C24, F12, R01, R02, R09, E01) formda karşılığı olan boşluklar içindir.
// Ön kontroldür; hukuki karar değildir. Ağ çağrısı yapmaz.
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ENGINE = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var YUKSEK = 3, ORTA = 2, DUSUK = 1;
  var SEV = { 3: "Yüksek", 2: "Orta", 1: "Düşük" };
  var SEV_EN = { 3: "High", 2: "Medium", 1: "Low" };
  var CLS = { 3: "hata", 2: "manuel", 1: "uyari" };
  var PUAN = { 3: 30, 2: 10, 1: 3 };

  var KAYNAK = {
    K1: "Türkiye–ABD Model 1 IGA (29.07.2015) Ek I, Bölüm II.B(1) — ABD göstergeleri ve çürütme belgeleri",
    K2: "ABD Hazine FATCA anlaşmaları: Türkiye Model 1, yürürlük 14.06.2021",
    K4: "26 CFR §1.1471-4(c)(5)(iv)(B) — ABD göstergeleri; §1.1471-1(b) ve IRC 7701(b) ABD kişisi",
    K5: "OECD CRS 2. baskı (2017), Yorum IV. Bölüm par. 22–25 (makullük); Bölüm III.B(2) göstergeler; Bölüm VII öz beyanın geçerliliği",
    K6: "OECD CBI/RBI yüksek riskli şemalar (sayfaya gömülü tablo, sürüm 2). İkincil kaynaklar daha dar liste yazar; çelişkide OECD tablosu esas alınır",
    K7: "OECD örnek bireysel öz beyan formu — TIN yok neden kodu A / B / C",
    K8: "OECD AEOI TIN formları (TR, US, DE, NL, GB, FR, AZ, RU, UA)",
    K9: "GİB Finansal Hesap Bilgilerinin Vergi Amaçlı Otomatik Değişimi Rehberi (PDF bu çalışmada açılamadı)",
    K10: "GİB VKN doğrulama (e-Devlet). TCKN/VKN sağlama kamuya açık algoritmadır; resmî GİB belgesi olarak yeniden okunmadı",
    K11: "Türkiye–ABD Model 1 IGA Ek I (Hazine metni, imza 29.07.2015, yürürlük 14.06.2021): mevcut hesap 30.06.2014; yeni bireysel hesap 01.07.2014; II.A.1 bakiye 50.000 USD'yi aşmayan mevcut bireysel hesap; II.D yüksek değer 1.000.000 USD (30.06.2014 veya 31.12.2015 ve sonraki yılların 31 Aralık'ı); VI.C.4 döviz, önceki takvim yılı son günü yayımlanmış spot kur",
    K12: "GİB Yayın 485 (Ağustos 2023) SSS Soru 11 ve Soru 24 (bu çalışmada bu cevaplar okundu; rehberin tamamı satır satır doğrulanmadı): 01.07.2017 öncesi mevcut, bu tarih ve sonrası yeni; bireysel hesapta bildirim eşiği yok; 01.07.2017 öncesi kurum hesabında 250.000 USD (30.06.2017 ve sonraki yıl sonları, kurum seçerse)",
    K13: "OECD CRS 2017, Bölüm III ve Bölüm VIII: High Value Account, toplam bakiyesi 1.000.000 USD'yi aşan mevcut bireysel hesap. Türkiye kılavuzunda bu rakamın madde metni ayrıca doğrulanmadı",
    K14: "CRS Bölüm VII (değişen koşul, öz beyan güvenilmez olur) ve IGA Ek I II.B(2)–(3), II.D(5): dosyadaki önceki beyan ile yeni beyanın çelişmesi",
    K15: "OECD CRS 2.0 (2023/2026) ve CRS XML Schema v3.0: SEMP/CBDC kapsamı, Kontrol Eden Kişi rol kodları (CRS801–CRS807) ve Ortak Hesap (Joint Account) göstergesi",
    K16: "OECD CARF (Crypto-Asset Reporting Framework): kripto varlık hizmet sağlayıcıları (KVHS) için imzalı öz beyan ve işlem bazlı raporlama",
    K17: "IRS FATCA GIIN şeması (19 karakter XXXXXX.XXXXX.(LE|SL|ME|BR|SP).XXX, 'O' harfi hariç) ve aylık resmî IRS FFI Listesi"
  };

  function src() {
    var codes = Array.prototype.slice.call(arguments);
    return codes.map(function (c) { return KAYNAK[c] || c; }).join(" · ");
  }

  var RULES = {
    F01: rule("FATCA", YUKSEK, "ABD vatandaşlığı", "vatandaslik",
      "W-9 ve ABD TIN, ya da vatandaşlık kaybı belgesi (CLN) / makul açıklama",
      "W-9 and a US TIN, or a Certificate of Loss of Nationality / reasonable explanation",
      src("K1", "K4")),
    F02: rule("FATCA", YUKSEK, "ABD doğum yeri", "dogum_ulkesi",
      "W-8BEN, ABD dışı pasaport ve CLN veya vatandaşlığın edinilmediğine dair yazılı açıklama",
      "W-8BEN, a non-US passport, and a CLN or a written explanation that US citizenship was not obtained",
      src("K1", "K4")),
    F03: rule("FATCA", YUKSEK, "ABD ikamet adresi", "ikamet_adresi_ulke",
      "W-8BEN ve ABD dışı statüyü gösteren belge (pasaport veya mukimlik belgesi)",
      "W-8BEN and evidence of non-US status (passport or residence evidence)",
      src("K1", "K4")),
    F04: rule("FATCA", YUKSEK, "ABD posta adresi", "posta_adresi_ulke",
      "W-8BEN ve ABD dışı statü belgesi; posta adresinin kullanıldığının teyidi",
      "W-8BEN and evidence of non-US status; confirmation the mailing address is in use",
      src("K1", "K4")),
    F05: rule("FATCA", YUKSEK, "ABD telefonu (+1)", "telefon",
      "Numaranın ülkesini teyit eden kayıt; ABD ise W-8BEN ve ABD dışı statü belgesi",
      "A record of which country the number belongs to; if it is the US, W-8BEN and evidence of non-US status",
      src("K1", "K4")),
    F06: rule("FATCA", YUKSEK, "ABD hesabına düzenli talimat", "abd_hesabina_duzenli_talimat",
      "W-8BEN ve ABD dışı statü belgesi; talimatın amacının kaydı",
      "W-8BEN and evidence of non-US status; a note of the instruction's purpose",
      src("K1", "K4")),
    F07: rule("FATCA", YUKSEK, "ABD adresli vekil", "vekil_imza_yetkilisi_adres_ulke",
      "W-8BEN ve ABD dışı statü belgesi (vekil kaydı ile birlikte)",
      "W-8BEN and evidence of non-US status (together with the power-of-attorney record)",
      src("K1", "K4")),
    F08: rule("FATCA", ORTA, "Tek adres hold mail / care-of", "tek_adres_care_of_hold_mail",
      "Gerçek ikamet veya posta adresi belgesi",
      "Evidence of a real residence or mailing address",
      src("K1", "K4", "K5")),
    F09: rule("FATCA", YUKSEK, "ABD vergi mukimliği", "mukimlik_ulke",
      "ABD TIN (SSN, ITIN veya EIN) ve W-9",
      "A US TIN (SSN, ITIN or EIN) and Form W-9",
      src("K1", "K2")),
    F10: rule("FATCA", YUKSEK, "ABD TIN biçimi", "tin",
      "ABD TIN ile mukimlik beyanını açıklayan yazı (W-9 veya W-8BEN)",
      "A written explanation of the US TIN versus the residence declaration (W-9 or W-8BEN)",
      src("K1", "K8")),
    F11: rule("FATCA", YUKSEK, "Çürütücü belge yok", "abd_degil_ozbeyan, abd_olmama_belge",
      "ABD kişisi olmadığına dair öz beyan (W-8BEN) ve ABD dışı statü belgesi",
      "A self-certification that the customer is not a US person (W-8BEN) and evidence of non-US status",
      src("K1", "K4")),
    F12: rule("FATCA", YUKSEK, "ABD kişisi testi", "yesil_kart, gun_183, abd_kisisi_beyan",
      "W-9 ve ABD TIN; mukimlik listesine ABD eklenmeli",
      "W-9 and a US TIN; add the United States to the residence list",
      src("K4", "K1")),
    C01: rule("CRS", YUKSEK, "Vergi mukimliği yok", "mukimlik_ulke",
      "Vergi mukimliği dolu, imzalı CRS öz beyan",
      "A signed CRS self-certification that states tax residence",
      src("K5")),
    C02: rule("CRS", ORTA, "Tanınmayan ülke kodu", "ulke_alanlari",
      "ISO-2 ülke kodu ile düzeltilmiş kayıt",
      "The record corrected with an ISO-2 country code",
      src("K5")),
    C03: rule("CRS", YUKSEK, "İkamet adresi mukimlikte yok", "ikamet_adresi_ulke",
      "Yeni öz beyan, ya da makul açıklama ve belge (öğrenci, diplomat, sınır işçisi vb.)",
      "A new self-certification, or a reasonable explanation plus evidence (student, diplomat, frontier worker, etc.)",
      src("K5")),
    C04: rule("CRS", ORTA, "Posta adresi mukimlikte yok", "posta_adresi_ulke",
      "Posta adresinin açıklaması veya güncel öz beyan",
      "An explanation of the mailing address, or an updated self-certification",
      src("K5")),
    C05: rule("CRS", ORTA, "İkamet adresi ülkesi boş", "ikamet_adresi_ulke",
      "KYC kaydındaki ikamet adresi ülkesi",
      "The residence-address country from the KYC record",
      src("K5")),
    C06: rule("CRS", DUSUK, "Telefon mukimlikle örtüşmüyor", "telefon",
      "", "", src("K5")),
    C07: rule("CRS", DUSUK, "Uyruk mukimlikle örtüşmüyor", "vatandaslik",
      "", "", src("K5")),
    C08: rule("CRS", YUKSEK, "TIN ve neden kodu yok", "tin, tin_yok_nedeni",
      "TIN ya da geçerli neden kodu (A, B veya C)",
      "A TIN, or a valid reason code (A, B or C)",
      src("K5", "K7")),
    C09: rule("CRS", ORTA, "Geçersiz neden kodu", "tin_yok_nedeni",
      "A, B veya C neden kodu",
      "Reason code A, B or C",
      src("K7")),
    C10: rule("CRS", YUKSEK, "Neden A ama ülke TIN veriyor", "tin_yok_nedeni",
      "TIN (bu ülke mukimlerine TIN veya işlevsel eşdeğer verir)",
      "A TIN (this country issues a TIN or a functional equivalent to its residents)",
      src("K7", "K8")),
    C11: rule("CRS", ORTA, "Neden B açıklamasız", "tin_yok_aciklama",
      "TIN'in neden alınamadığına dair yazılı açıklama",
      "A written explanation of why a TIN could not be obtained",
      src("K7")),
    C12: rule("CRS", ORTA, "Neden C (sezgisel)", "tin_yok_nedeni",
      "TIN, ya da ülkenin TIN toplanmasını gerektirmediğine dair OECD AEOI kaydı",
      "A TIN, or an OECD AEOI note that the country does not require TIN collection",
      src("K7", "K8")),
    C13: rule("CRS", ORTA, "TIN biçimi hatalı", "tin",
      "Vergi numarası belgesi (vergi levhası, kimlik veya vergi bildirimi)",
      "A tax-number document (tax plate, identity document or tax notice)",
      src("K8", "K9")),
    C14: rule("CRS", ORTA, "Yer tutucu TIN", "tin",
      "Gerçek TIN ya da geçerli neden kodu",
      "A real TIN, or a valid reason code",
      src("K8")),
    C15: rule("CRS", ORTA, "Aynı TIN birden fazla ülke", "tin",
      "Her mukimlik ülkesi için ayrı TIN",
      "A separate TIN for each residence country",
      src("K8")),
    C16: rule("CRS", DUSUK, "Çoklu mukimlik", "mukimlik_ulke",
      "", "", src("K5")),
    C17: rule("CRS", ORTA, "CBI/RBI mukimliği", "mukimlik_ulke",
      "CBI/RBI ek soru kaydı (edinme yolu, başka oturum, 90 gün, beyanname ülkesi)",
      "A CBI/RBI questionnaire (how residence was obtained, other residence rights, 90 days, where a return was filed)",
      src("K6")),
    C18: rule("CRS", YUKSEK, "CBI/RBI ve adres başka ülkede", "mukimlik_ulke, adres",
      "Ek doğrulama (beyanname ülkesi, bulunulan gün) ve gerekirse yeni öz beyan",
      "Further checks (where a return was filed, days of presence) and, if needed, a new self-certification",
      src("K5", "K6")),
    C19: rule("CRS", ORTA, "Öz beyan tarihi geçersiz", "ozbeyan_tarihi",
      "Tarihli öz beyan",
      "A dated self-certification",
      src("K5")),
    C20: rule("CRS", ORTA, "TIN var ülke yok", "mukimlik_ulke, tin",
      "Eksik mukimlik ülkesi",
      "The missing residence country",
      src("K5")),
    C21: rule("CRS", YUKSEK, "İmza yok", "imza",
      "İmzalı veya olumlu onaylı CRS öz beyan",
      "A signed or positively affirmed CRS self-certification",
      src("K5")),
    C22: rule("CRS", ORTA, "Doğum tarihi eksik veya geçersiz", "dogum_tarihi",
      "Kimlikteki doğum tarihi",
      "The date of birth on the identity document",
      src("K5")),
    C23: rule("CRS", YUKSEK, "Ad soyad eksik", "ad_soyad",
      "Ad soyadın yazılı olduğu imzalı öz beyan",
      "A signed self-certification that states the name",
      src("K5")),
    C24: rule("CRS", YUKSEK, "KYC ülkesi mukimlikle çelişiyor", "kyc_ulke",
      "Yeni öz beyan veya KYC belgesiyle uyumlu makul açıklama ve belge",
      "A new self-certification, or a reasonable explanation and evidence consistent with the KYC file",
      src("K5")),
    R01: rule("CRS", YUKSEK, "Bilme nedeni (reason to know)", "iliski_yoneticisi",
      "İlişki yöneticisinin yazılı notu ve gerekirse yeni öz beyan",
      "The relationship manager's written note and, if needed, a new self-certification",
      src("K5")),
    R02: rule("CRS", ORTA, "Yüksek değerli hesap", "yuksek_deger",
      "İlişki yöneticisi sorgu notu",
      "The relationship manager inquiry note",
      src("K1", "K5")),
    R09: rule("CRS", ORTA, "Raporlanabilir ülke listesi", "mukimlik_ulke",
      "Kurumun güncel GİB bildirim listesi ile karşılaştırma kaydı",
      "A note comparing the country with the institution's current GİB reportable list",
      src("K5", "K9")),
    E01: rule("CRS", ORTA, "Tüzel müşteri kapsam dışı", "musteri_tipi",
      "W-8BEN-E ve kontrol eden kişi öz beyanı (bu ekran gerçek kişi içindir)",
      "Form W-8BEN-E and a controlling-person self-certification (this screen is for individuals)",
      src("K1", "K5")),
    A01: rule("FATCA", DUSUK, "FATCA hesap yaşı", "hesap_acilis",
      "Hesap açılış tarihinin teyidi",
      "Confirmation of the account opening date",
      src("K11")),
    A02: rule("CRS", DUSUK, "CRS hesap yaşı", "hesap_acilis",
      "Hesap açılış tarihinin teyidi",
      "Confirmation of the account opening date",
      src("K12")),
    T01: rule("FATCA", ORTA, "FATCA yüksek değerli mevcut hesap", "bakiye",
      "Yüksek değerli mevcut hesap incelemesi: elektronik tarama, kâğıt kayıt ve ilişki yöneticisi sorgu notu",
      "High-value preexisting-account review: electronic search, paper records and the relationship-manager inquiry note",
      src("K11")),
    T02: rule("FATCA", DUSUK, "FATCA düşük değer bandı", "bakiye",
      "",
      "",
      src("K11")),
    T03: rule("FATCA", DUSUK, "FATCA 50.000 USD istisnası uygulanmadı", "bakiye",
      "",
      "",
      src("K11")),
    T04: rule("FATCA", ORTA, "Bakiye USD karşılığı yok", "bakiye_para",
      "Önceki takvim yılı son günkü yayımlanmış spot kur tutanağı ve eşiğin o para birimindeki karşılığı",
      "A record of the published spot rate on the last day of the preceding calendar year, and the threshold in that currency",
      src("K11")),
    T05: rule("CRS", ORTA, "CRS yüksek değerli mevcut bireysel hesap", "bakiye",
      "CRS yüksek değer inceleme kaydı (kâğıt arşiv ve ilişki yöneticisi). Bu bir bildirim muafiyeti değildir",
      "CRS high-value review record (paper files and the relationship manager). This is not a reporting exemption",
      src("K13", "K12")),
    T06: rule("CRS", DUSUK, "Yeni hesapta bakiye eşiği uygulanmadı", "bakiye",
      "",
      "",
      src("K11", "K12")),
    T07: rule("FATCA", ORTA, "Bakiye var, açılış tarihi yok", "hesap_acilis",
      "Hesap açılış tarihi",
      "The account opening date",
      src("K11", "K12")),
    K01: rule("CRS", ORTA, "Önceki mukimlik ile çelişki", "onceki_mukimlik",
      "Değişen koşulla uyumlu yeni öz beyan, ya da değişikliğin açıklaması ve ikamet belgesi",
      "A new self-certification consistent with the change, or an explanation of the change plus residence evidence",
      src("K14")),
    K02: rule("FATCA", ORTA, "Önceki ABD kişisi beyanı ile çelişki", "onceki_abd_kisisi",
      "Yeni statüyle uyumlu W-9 veya W-8BEN ve değişikliğin yazılı açıklaması",
      "A W-9 or W-8BEN consistent with the new status, and a written explanation of the change",
      src("K14", "K11")),
    K03: rule("CRS", ORTA, "Önceki öz beyan tarihi sorunlu", "onceki_beyan_tarihi",
      "Hangi öz beyanın güncel olduğunun kaydı",
      "A record of which self-certification is the current one",
      src("K14")),
    E02: rule("CRS", ORTA, "CRS tüzel 250.000 USD istisnası", "bakiye",
      "30.06.2017 bakiyesi, sonraki yıl sonu bakiyeleri ve kurumun istisnayı seçip seçmediği",
      "The 30 June 2017 balance, later year-end balances, and whether the institution elected the exception",
      src("K12")),
    E04: rule("FATCA", ORTA, "FATCA tüzel bakiye 1.000.000 USD üstü", "bakiye",
      "W-8BEN-E ve FATCA tüzel inceleme kaydı",
      "Form W-8BEN-E and the FATCA entity review record",
      src("K11")),
    R11: rule("CRS", ORTA, "CRS 2.0 e-para / CBDC kapsamı", "productCategory",
      "CRS 2.0 SEMP/CBDC 90 günlük ortalama bakiye eşiği ($10.000) ve ürün sınıflandırma kaydı",
      "CRS 2.0 SEMP/CBDC 90-day moving average balance ($10,000) and product classification record",
      src("K15")),
    R12: rule("CRS", ORTA, "OECD CARF kripto varlık / KVHS", "productCategory, signed",
      "İmzalı OECD CARF öz beyanı ve KVHS işlem/cüzdan raporlama hazırlık kaydı",
      "Signed OECD CARF self-certification and RCASP transaction/wallet reporting record",
      src("K16")),
    R13: rule("CRS", YUKSEK, "CRS 2.0 Pasif NFE Kontrol Eden Kişi ve rol kodu", "entityClassification, controllingPersonDeclared, controllingPersonRole, controllingPersonCountries",
      "Kontrol Eden Kişi (Controlling Person) öz beyanı, CRS 2.0 rol kodu (CRS801–CRS807) ve ülke bazlı TIN kayıtları",
      "Controlling Person self-certification, CRS 2.0 role code (CRS801–CRS807), and jurisdiction TIN records",
      src("K15", "K1")),
    R14: rule("CRS", ORTA, "CRS 2.0 Ortak Hesap (Joint Account)", "isJointAccount, jointHolderCount",
      "Her ortak hesap sahibi için ayrı imzalı öz beyan ve CRS XML v3.0 ortak hesap kaydı",
      "Separate signed self-certification for each joint account holder and CRS XML v3.0 joint indicator record",
      src("K15")),
    F13: rule("FATCA", YUKSEK, "FATCA FFI GIIN doğrulaması", "entityClassification, giin",
      "Geçerli 19 karakterli IRS GIIN ve resmî IRS FFI Listesi aktiflik doğrulama kaydı (W-8BEN-E)",
      "Valid 19-character IRS GIIN and official IRS FFI List active-status verification record (W-8BEN-E)",
      src("K17", "K1"))
  };

  function rule(group, rank, title, fields, doc, docEn, source) {
    return { group: group, rank: rank, title: title, fields: fields, doc: doc, docEn: docEn, source: source };
  }

  var CURE_DOC = "Dosyadaki ABD dışı öz beyanı ve statü belgesini gözle doğrulayın (doğum yeri ABD ise CLN veya yazılı açıklama da aranır).";
  var CURE_DOC_EN = "Sight the non-US self-certification and status evidence on file (if the place of birth is the US, also look for a CLN or a written explanation).";

  var ISO2 = isoSet("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW XK");

  var ISO3 = {
    TUR: "TR", USA: "US", DEU: "DE", NLD: "NL", GBR: "GB", FRA: "FR", AZE: "AZ", RUS: "RU", UKR: "UA",
    ITA: "IT", ESP: "ES", CHE: "CH", AUT: "AT", BEL: "BE", SWE: "SE", NOR: "NO", DNK: "DK", FIN: "FI",
    GRC: "GR", CYP: "CY", BGR: "BG", ROU: "RO", POL: "PL", CZE: "CZ", HUN: "HU", PRT: "PT", IRL: "IE",
    LUX: "LU", MLT: "MT", ARE: "AE", SAU: "SA", QAT: "QA", KWT: "KW", BHR: "BH", OMN: "OM", ISR: "IL",
    IRN: "IR", IRQ: "IQ", SYR: "SY", LBN: "LB", JOR: "JO", EGY: "EG", GEO: "GE", ARM: "AM", KAZ: "KZ",
    UZB: "UZ", TKM: "TM", KGZ: "KG", BLR: "BY", MDA: "MD", LTU: "LT", LVA: "LV", EST: "EE", SRB: "RS",
    MNE: "ME", BIH: "BA", HRV: "HR", SVN: "SI", MKD: "MK", ALB: "AL", CAN: "CA", MEX: "MX", BRA: "BR",
    ARG: "AR", CHN: "CN", HKG: "HK", JPN: "JP", KOR: "KR", IND: "IN", PAK: "PK", SGP: "SG", MYS: "MY",
    AUS: "AU", NZL: "NZ", ZAF: "ZA", NGA: "NG", MAR: "MA", DZA: "DZ", TUN: "TN", LBY: "LY", ATG: "AG",
    BHS: "BS", BRB: "BB", DMA: "DM", GRD: "GD", KNA: "KN", LCA: "LC", SYC: "SC", TCA: "TC", VUT: "VU",
    PAN: "PA", CYM: "KY", VGB: "VG", MCO: "MC", LIE: "LI", AND: "AD"
  };

  var ADLAR = {
    turkiye: "TR", turkey: "TR", "turkiye cumhuriyeti": "TR", abd: "US", amerika: "US",
    "amerika birlesik devletleri": "US", "united states": "US", "united states of america": "US", usa: "US",
    almanya: "DE", germany: "DE", hollanda: "NL", netherlands: "NL", "birlesik krallik": "GB",
    ingiltere: "GB", "united kingdom": "GB", uk: "GB", "buyuk britanya": "GB", fransa: "FR", france: "FR",
    azerbaycan: "AZ", azerbaijan: "AZ", rusya: "RU", russia: "RU", "rusya federasyonu": "RU",
    ukrayna: "UA", ukraine: "UA", kibris: "CY", cyprus: "CY", kkc: "CY", "birlesik arap emirlikleri": "AE",
    bae: "AE", uae: "AE", dubai: "AE", italya: "IT", ispanya: "ES", isvicre: "CH", avusturya: "AT",
    belcika: "BE", isvec: "SE", norvec: "NO", yunanistan: "GR", gurcistan: "GE", kazakistan: "KZ",
    bulgaristan: "BG", romanya: "RO", polonya: "PL", kanada: "CA", canada: "CA", iran: "IR",
    irak: "IQ", suriye: "SY", lubnan: "LB", misir: "EG", cin: "CN", japonya: "JP",
    hindistan: "IN", pakistan: "PK", bahamalar: "BS", bahamas: "BS", barbados: "BB", panama: "PA",
    seyseller: "SC", seychelles: "SC", vanuatu: "VU", bahreyn: "BH", bahrain: "BH", dominika: "DM",
    dominica: "DM", grenada: "GD", "saint lucia": "LC", "st lucia": "LC", "antigua ve barbuda": "AG",
    "antigua and barbuda": "AG", "saint kitts ve nevis": "KN", "saint kitts and nevis": "KN",
    "turks ve caicos": "TC", "turks and caicos": "TC"
  };

  var NANP = isoSet("US CA AG AI AS BB BM BS DM DO GD GU JM KN KY LC MP MS PR SX TC TT VC VG VI");
  var CC = { "1": NANP };
  addCc("7", "RU KZ"); addCc("20", "EG"); addCc("27", "ZA"); addCc("30", "GR"); addCc("31", "NL");
  addCc("32", "BE"); addCc("33", "FR"); addCc("34", "ES"); addCc("36", "HU"); addCc("39", "IT VA");
  addCc("40", "RO"); addCc("41", "CH"); addCc("43", "AT"); addCc("44", "GB GG JE IM"); addCc("45", "DK");
  addCc("46", "SE"); addCc("47", "NO SJ"); addCc("48", "PL"); addCc("49", "DE"); addCc("51", "PE");
  addCc("52", "MX"); addCc("53", "CU"); addCc("54", "AR"); addCc("55", "BR"); addCc("56", "CL");
  addCc("57", "CO"); addCc("58", "VE"); addCc("60", "MY"); addCc("61", "AU"); addCc("62", "ID");
  addCc("63", "PH"); addCc("64", "NZ"); addCc("65", "SG"); addCc("66", "TH"); addCc("81", "JP");
  addCc("82", "KR"); addCc("84", "VN"); addCc("86", "CN"); addCc("90", "TR"); addCc("91", "IN");
  addCc("92", "PK"); addCc("93", "AF"); addCc("94", "LK"); addCc("95", "MM"); addCc("98", "IR");
  addCc("212", "MA"); addCc("213", "DZ"); addCc("216", "TN"); addCc("218", "LY"); addCc("234", "NG");
  addCc("254", "KE"); addCc("351", "PT"); addCc("352", "LU"); addCc("353", "IE"); addCc("354", "IS");
  addCc("355", "AL"); addCc("356", "MT"); addCc("357", "CY"); addCc("358", "FI AX"); addCc("359", "BG");
  addCc("370", "LT"); addCc("371", "LV"); addCc("372", "EE"); addCc("373", "MD"); addCc("374", "AM");
  addCc("375", "BY"); addCc("376", "AD"); addCc("377", "MC"); addCc("380", "UA"); addCc("381", "RS");
  addCc("382", "ME"); addCc("383", "XK"); addCc("385", "HR"); addCc("386", "SI"); addCc("387", "BA");
  addCc("389", "MK"); addCc("420", "CZ"); addCc("421", "SK"); addCc("423", "LI"); addCc("852", "HK");
  addCc("853", "MO"); addCc("855", "KH"); addCc("880", "BD"); addCc("886", "TW"); addCc("961", "LB");
  addCc("962", "JO"); addCc("963", "SY"); addCc("964", "IQ"); addCc("965", "KW"); addCc("966", "SA");
  addCc("967", "YE"); addCc("968", "OM"); addCc("971", "AE"); addCc("972", "IL"); addCc("973", "BH");
  addCc("974", "QA"); addCc("975", "BT"); addCc("976", "MN"); addCc("977", "NP"); addCc("992", "TJ");
  addCc("993", "TM"); addCc("994", "AZ"); addCc("995", "GE"); addCc("996", "KG"); addCc("998", "UZ");

  var TIN_VEREN = isoSet("TR US DE NL GB FR AZ RU UA");
  var CBI = isoSet("AG BS BH BB CY DM GD KN LC SC TC AE VU");
  var CBI_KISMI = isoSet("PA");
  var REPORTABLE = isoSet("AD AE AG AI AL AR AT AU AW AZ BB BE BG BH BM BN BR BS BZ CA CH CK CL CN CO CR CW CY CZ DE DK DM EC EE ES FI FO FR GB GD GE GG GH GI GL GR HK HR HU ID IE IL IM IN IS IT JE JM JP KE KN KR KW KY KZ LB LC LI LR LT LU LV MA MC MD ME MH MO MS MT MU MV MX MY NC NG NL NO NR NU NZ OM PA PE PK PL PT QA RO RU RW SA SC SE SG SI SK SM SX TC TH TR UA UG UY VC VG VU WS ZA");

  var PLACEHOLDER = {
    "NA": 1, "N/A": 1, "NONE": 1, "YOK": 1, "YOKTUR": 1, "NULL": 1, "-": 1, "--": 1, "XXX": 1,
    "XXXXXXXXX": 1, "TEST": 1, "BILINMIYOR": 1, "TBD": 1, "NIL": 1, "NAN": 1, "BELIRTILMEDI": 1, "0": 1
  };
  var EVET = { e: 1, evet: 1, y: 1, yes: 1, "1": 1, "true": 1, x: 1, var: 1, dogru: 1, "doğru": 1 };
  var HAYIR = { h: 1, hayir: 1, "hayır": 1, n: 1, no: 1, "0": 1, "false": 1, yok: 1, yanlis: 1, "yanlış": 1 };
  var TUZEL = { t: 1, tuzel: 1, kurum: 1, kurumsal: 1, sirket: 1, entity: 1, legal: 1, corporate: 1, organization: 1, organisation: 1 };

  var STD = [
    "musteri_no", "ad_soyad", "musteri_tipi", "vatandaslik", "dogum_ulkesi", "ikamet_adresi_ulke", "posta_adresi_ulke",
    "tek_adres_care_of_hold_mail", "telefon_1", "telefon_2", "telefon_3",
    "mukimlik_ulke_1", "tin_1", "tin_yok_nedeni_1", "mukimlik_ulke_2", "tin_2", "tin_yok_nedeni_2",
    "mukimlik_ulke_3", "tin_3", "tin_yok_nedeni_3", "tin_yok_aciklama",
    "abd_hesabina_duzenli_talimat", "vekil_imza_yetkilisi_adres_ulke", "abd_degil_ozbeyan", "abd_olmama_belge",
    "ozbeyan_tarihi",
    "bakiye", "bakiye_para", "hesap_acilis", "onceki_beyan_tarihi", "onceki_mukimlik", "onceki_abd_kisisi"
  ];
  var ALIAS = {
    musteri_no: ["musterino", "musteri_numarasi", "cif", "customerid", "customer_no"],
    ad_soyad: ["adsoyad", "unvan", "musteri_adi", "name", "fullname"],
    musteri_tipi: ["tip", "musteritipi", "customer_type", "accountholdertype"],
    vatandaslik: ["uyruk", "uyrugu", "nationality", "citizenship"],
    dogum_ulkesi: ["dogum_yeri_ulke", "dogumulkesi", "birth_country", "country_of_birth", "birthcountry"],
    ikamet_adresi_ulke: ["ikamet_ulke", "ev_adresi_ulke", "residential_country", "addresscountry"],
    posta_adresi_ulke: ["posta_ulke", "yazisma_adresi_ulke", "mailing_country", "mailcountry"],
    tek_adres_care_of_hold_mail: ["hold_mail", "care_of", "posta_tutma", "holdmailsole"],
    telefon_1: ["telefon", "phone", "phones", "phone1"],
    ozbeyan_tarihi: ["ozbeyan_tarih", "selfcert_date", "declarationdate", "beyantarihi"],
    abd_hesabina_duzenli_talimat: ["standingus"],
    vekil_imza_yetkilisi_adres_ulke: ["poacountry"],
    abd_degil_ozbeyan: ["nonuscert"],
    abd_olmama_belge: ["nonusevidence"],
    tin_yok_aciklama: ["notinexplanation"],
    bakiye: ["balance", "yearendbalance", "yilsonubakiye", "hesapbakiyesi"],
    bakiye_para: ["currency", "parabirimi", "currencycode"],
    hesap_acilis: ["openingdate", "acilis_tarihi", "hesapacilis"],
    onceki_beyan_tarihi: ["priorcertdate", "oncekibeyantarihi"],
    onceki_mukimlik: ["priorresidence", "oncekimukimlik", "priortaxresidence"],
    onceki_abd_kisisi: ["priorusperson", "oncekiabdkisisi"]
  };

  function isoSet(s) {
    var out = new Set();
    s.split(/\s+/).forEach(function (c) { if (c) out.add(c); });
    return out;
  }
  function addCc(code, isos) { CC[code] = isoSet(isos); }

  function trAscii(s) {
    var map = { "İ": "i", "I": "i", "ı": "i", "Ş": "s", "ş": "s", "Ğ": "g", "ğ": "g", "Ü": "u", "ü": "u", "Ö": "o", "ö": "o", "Ç": "c", "ç": "c" };
    var out = "";
    var str = String(s == null ? "" : s);
    for (var i = 0; i < str.length; i++) out += map[str[i]] || str[i];
    out = out.toLowerCase();
    if (typeof out.normalize === "function") out = out.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    return out;
  }
  function kolonNorm(s) { return trAscii(s).replace(/[^a-z0-9]/g, ""); }

  function ulkeCoz(s) {
    if (s == null) return null;
    s = String(s).trim();
    if (!s || s.length > 80) return null;
    var u = s.toUpperCase();
    if (u.length === 2 && /^[A-Z]{2}$/.test(u)) {
      if (u === "UK") return "GB";
      return ISO2.has(u) ? u : null;
    }
    if (u.length === 3 && /^[A-Z]{3}$/.test(u) && has(ISO3, u)) return ISO3[u];
    var ad = trAscii(s).replace(/\./g, "").replace(/\s+/g, " ").trim();
    return has(ADLAR, ad) ? ADLAR[ad] : null;
  }

  function ulkeListesi(s) {
    var codes = [], unknown = 0;
    String(s == null ? "" : s).split(/[;,/|]+/).forEach(function (part) {
      part = part.trim();
      if (!part) return;
      var k = ulkeCoz(part);
      if (k) codes.push(k);
      else unknown += 1;
    });
    return { codes: codes, unknown: unknown };
  }

  function eh(s) {
    if (s === true) return true;
    if (s === false) return false;
    var v = String(s == null ? "" : s).trim().toLowerCase();
    if (!v || v.length > 16) return null;
    if (has(EVET, v)) return true;
    if (has(HAYIR, v)) return false;
    return null;
  }

  function pad(n) { return String(n).padStart(2, "0"); }
  function ymd(y, m, d) {
    if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
    var dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return y * 10000 + m * 100 + d;
  }
  function tarihCoz(s) {
    s = String(s == null ? "" : s).trim();
    if (!s || s.length > 32) return null;
    var m;
    if (/^\d{8}$/.test(s)) return ymd(+s.slice(0, 4), +s.slice(4, 6), +s.slice(6, 8));
    var head = s.slice(0, 10);
    if ((m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(head))) return ymd(+m[3], +m[2], +m[1]);
    if ((m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(head))) return ymd(+m[3], +m[2], +m[1]);
    if ((m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(head))) return ymd(+m[3], +m[2], +m[1]);
    if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(head))) return ymd(+m[1], +m[2], +m[3]);
    if ((m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(head))) return ymd(+m[1], +m[2], +m[3]);
    if ((m = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(head))) return ymd(+m[1], +m[2], +m[3]);
    return null;
  }
  function todayNum(opts) {
    if (opts && opts.today) {
      var t = tarihCoz(opts.today);
      if (t) return t;
    }
    var d = new Date();
    return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }

  function telefonUlkeleri(tel) {
    var p = String(tel == null ? "" : tel).replace(/[\s\-().]/g, "");
    if (!p || p.length > 32) return null;
    var d;
    if (p[0] === "+") d = p.slice(1);
    else if (p.slice(0, 2) === "00") d = p.slice(2);
    else if (p[0] === "0" && p.length >= 10) return isoSet("TR");
    else if (/^5\d{9}$/.test(p)) return isoSet("TR");
    else return null;
    if (!/^\d+$/.test(d)) return null;
    var n, key;
    for (n = 3; n >= 1; n--) {
      key = d.slice(0, n);
      if (has(CC, key)) return CC[key];
    }
    return null;
  }

  function tinTemizle(t) { return String(t == null ? "" : t).replace(/[\s\-./]/g, "").toUpperCase(); }

  function tinYerTutucu(ham) {
    var t = tinTemizle(ham);
    if (!t) return false;
    var raw = String(ham == null ? "" : ham).trim().toUpperCase();
    if (has(PLACEHOLDER, t) || has(PLACEHOLDER, raw)) return true;
    if (/^\d+$/.test(t)) {
      var uniq = Object.create(null);
      for (var i = 0; i < t.length; i++) uniq[t[i]] = 1;
      if (Object.keys(uniq).length === 1) return true;
      if (t.length >= 6 && ("01234567890123456789".indexOf(t) !== -1 || "98765432109876543210".indexOf(t) !== -1)) return true;
    }
    return false;
  }

  function mod(n, m) { return ((n % m) + m) % m; }

  function tcknGecerli(s) {
    if (!/^\d{11}$/.test(s || "") || s[0] === "0") return false;
    var d = s.split("").map(Number);
    var d10 = mod((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7]), 10);
    if (d10 !== d[9]) return false;
    return mod(d[0] + d[1] + d[2] + d[3] + d[4] + d[5] + d[6] + d[7] + d[8] + d[9], 10) === d[10];
  }
  function vknGecerli(s) {
    if (!/^\d{10}$/.test(s || "")) return false;
    var d = s.split("").map(Number);
    var toplam = 0;
    for (var i = 0; i < 9; i++) {
      var t = (d[i] + (9 - i)) % 10;
      var r = (t * Math.pow(2, 9 - i)) % 9;
      if (t !== 0 && r === 0) r = 9;
      toplam += r;
    }
    return (10 - (toplam % 10)) % 10 === d[9];
  }
  function trTinGecerli(s) {
    if (s.length === 11) return tcknGecerli(s);
    if (s.length === 10) return vknGecerli(s);
    return false;
  }
  function deTinGecerli(s) {
    if (!/^\d{11}$/.test(s || "") || s[0] === "0") return false;
    var ilk = s.slice(0, 10);
    var sayim = {};
    for (var i = 0; i < ilk.length; i++) sayim[ilk[i]] = (sayim[ilk[i]] || 0) + 1;
    var tekrar = Object.keys(sayim).map(function (k) { return sayim[k]; }).filter(function (v) { return v > 1; });
    if (tekrar.length !== 1 || tekrar[0] > 3) return false;
    if (/(\d)\1\1/.test(ilk)) return false;
    var p = 10;
    for (var j = 0; j < ilk.length; j++) {
      var t = (Number(ilk[j]) + p) % 10;
      if (t === 0) t = 10;
      p = (2 * t) % 11;
    }
    var k = 11 - p;
    if (k === 10) k = 0;
    return k === Number(s[10]);
  }
  function nlTinGecerli(s) {
    if (!/^\d{9}$/.test(s || "")) return false;
    var w = [9, 8, 7, 6, 5, 4, 3, 2];
    var toplam = 0;
    for (var i = 0; i < 8; i++) toplam += Number(s[i]) * w[i];
    var k = toplam % 11;
    return k !== 10 && k === Number(s[8]);
  }
  function gbTinGecerli(s) {
    if (/^\d{10}$/.test(s || "")) return true;
    if (/^[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]\d{6}[A-D]$/.test(s || "")) {
      return ["BG", "GB", "KN", "NK", "NT", "TN", "ZZ"].indexOf(s.slice(0, 2)) === -1;
    }
    return false;
  }
  function frTinGecerli(s) { return /^[0-3]\d{12}$/.test(s || ""); }
  function azTinGecerli(s) {
    if (/^\d{9}[12]$/.test(s || "")) return true;
    return /^[A-NP-Z0-9]{7}$/.test(s || "");
  }
  function ruTinGecerli(s) {
    function chk(str, w) {
      var sum = 0;
      for (var i = 0; i < w.length; i++) sum += w[i] * Number(str[i]);
      return mod(sum % 11, 10);
    }
    if (/^\d{10}$/.test(s || "")) return Number(s[9]) === chk(s, [2, 4, 10, 3, 5, 9, 4, 6, 8]);
    if (/^\d{12}$/.test(s || "")) {
      var c1 = chk(s, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
      var c2 = chk(s, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
      return c1 === Number(s[10]) && c2 === Number(s[11]);
    }
    return false;
  }
  function uaTinGecerli(s) {
    if (/^\d{10}$/.test(s || "")) {
      var w = [-1, 5, 7, 9, 4, 6, 10, 5, 7];
      var sum = 0;
      for (var i = 0; i < 9; i++) sum += w[i] * Number(s[i]);
      return mod(mod(sum, 11), 10) === Number(s[9]);
    }
    return /^\d{8}$/.test(s || "");
  }
  function usTinTur(ham) {
    var h = String(ham == null ? "" : ham).trim();
    if (/^\d{2}-\d{7}$/.test(h)) return "EIN";
    var t = h.replace(/[\s-]/g, "");
    if (!/^\d{9}$/.test(t)) return null;
    var a = +t.slice(0, 3), g = +t.slice(3, 5), ser = +t.slice(5);
    if (g === 0 || ser === 0 || a === 0) return null;
    if (t[0] === "9") {
      if ((g >= 50 && g <= 65) || (g >= 70 && g <= 88) || (g >= 90 && g <= 92) || (g >= 94 && g <= 99)) return "ITIN";
      return null;
    }
    if (a === 666) return null;
    return "SSN";
  }
  function usTinGecerli(ham) { return usTinTur(ham) != null; }

  function tinRules() {
    if (typeof TinRules !== "undefined" && TinRules && TinRules.tinCountryCheck) return TinRules;
    if (typeof require === "function") {
      try { return require("./tin-rules.js"); } catch (e) { return null; }
    }
    return null;
  }

  function tinDogrula(ulke, ham) {
    var t = tinTemizle(ham);
    if (ulke === "US") return usTinGecerli(ham) ? "ok" : "hata";
    var fn = { TR: trTinGecerli, DE: deTinGecerli, NL: nlTinGecerli, GB: gbTinGecerli, FR: frTinGecerli, AZ: azTinGecerli, RU: ruTinGecerli, UA: uaTinGecerli }[ulke];
    if (fn) return fn(t) ? "ok" : "hata";
    var bundle = null;
    var lib = tinRules();
    if (lib) {
      try { bundle = lib.tinCountryCheck(ulke, String(ham == null ? "" : ham).trim()); } catch (e) { bundle = null; }
      if (bundle && bundle.ok === true) return "ok";
      if (bundle && bundle.ok === false) return "hata";
    }
    return /^[A-Z0-9]{4,20}$/.test(t) ? "ok" : "hata";
  }

  function down(rank) { return rank === YUKSEK ? ORTA : rank === ORTA ? DUSUK : DUSUK; }

  function has(obj, key) { return obj != null && Object.prototype.hasOwnProperty.call(obj, key); }

  function rowToRecord(cols) {
    cols = cols || {};
    function g(k) { return has(cols, k) ? cols[k] : ""; }
    var rec = {
      musteriNo: g("musteri_no"),
      musteriTipi: g("musteri_tipi"),
      vatandaslik: g("vatandaslik"),
      dogumUlkesi: g("dogum_ulkesi"),
      ikamet: g("ikamet_adresi_ulke"),
      posta: g("posta_adresi_ulke"),
      holdMail: g("tek_adres_care_of_hold_mail"),
      telefon: [g("telefon_1"), g("telefon_2"), g("telefon_3")],
      slots: [1, 2, 3].map(function (i) {
        return { ulke: g("mukimlik_ulke_" + i), tin: g("tin_" + i), neden: g("tin_yok_nedeni_" + i) };
      }),
      aciklama: g("tin_yok_aciklama"),
      bakiye: g("bakiye"),
      bakiyePara: g("bakiye_para"),
      hesapAcilis: g("hesap_acilis"),
      oncekiTarih: g("onceki_beyan_tarihi"),
      oncekiMukimlik: g("onceki_mukimlik"),
      oncekiAbd: g("onceki_abd_kisisi"),
      standingUs: g("abd_hesabina_duzenli_talimat"),
      vekilUlke: g("vekil_imza_yetkilisi_adres_ulke"),
      nonUsCert: g("abd_degil_ozbeyan"),
      nonUsEvidence: g("abd_olmama_belge"),
      ozbeyanTarihi: g("ozbeyan_tarihi")
    };
    if (has(cols, "ad_soyad")) rec.fullName = cols.ad_soyad;
    if (has(cols, "dateOfBirth")) rec.dateOfBirth = cols.dateOfBirth;
    if (has(cols, "signed")) rec.signed = cols.signed;
    if (has(cols, "kycCountry")) rec.kycCountry = cols.kycCountry;
    ["usPersonDeclared", "usGreenCard", "usDays183", "highValue", "rmKnowsReportable",
      "productCategory", "entityClassification", "giin", "controllingPersonDeclared",
      "controllingPersonRole", "controllingPersonCountries", "controllingPersonsList",
      "isJointAccount", "jointHolderCount"
    ].forEach(function (k) {
      if (has(cols, k)) rec[k] = cols[k];
    });
    return rec;
  }

  function formToRecord(v) {
    v = v || {};
    var phones = String(v.phones || "").split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean);
    var p1 = v.phone1 || phones[0] || "";
    var p2 = v.phone2 || phones[1] || "";
    var p3 = v.phone3 || phones[2] || "";
    var slots = [1, 2, 3].map(function (i) {
      return {
        ulke: v["res" + i] || "",
        tin: v["tin" + i] || "",
        neden: v["reason" + i] || ""
      };
    });
    if (!String(slots[0].ulke).trim() && v.residenceCountry) slots[0].ulke = v.residenceCountry;
    if (!String(slots[0].tin).trim() && v.tin) slots[0].tin = v.tin;
    if (!String(slots[0].neden).trim() && v.noTinReason) slots[0].neden = v.noTinReason;
    if (v.taxResidences) {
      var list = String(v.taxResidences).split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean);
      list.forEach(function (c, idx) {
        if (idx < 3 && !String(slots[idx].ulke).trim()) slots[idx].ulke = c;
      });
    }
    var cols = {
      ad_soyad: v.fullName == null ? "" : v.fullName,
      musteri_tipi: v.accountHolderType === "entity" ? "T" : (v.accountHolderType || "G"),
      vatandaslik: v.citizenship || "",
      dogum_ulkesi: v.birthCountry || "",
      ikamet_adresi_ulke: v.addressCountry || "",
      posta_adresi_ulke: v.mailCountry || "",
      tek_adres_care_of_hold_mail: (v.holdMailSole || (v.careOf && v.soleAddress)) ? "E" : "H",
      telefon_1: p1, telefon_2: p2, telefon_3: p3,
      mukimlik_ulke_1: slots[0].ulke, tin_1: slots[0].tin, tin_yok_nedeni_1: slots[0].neden,
      mukimlik_ulke_2: slots[1].ulke, tin_2: slots[1].tin, tin_yok_nedeni_2: slots[1].neden,
      mukimlik_ulke_3: slots[2].ulke, tin_3: slots[2].tin, tin_yok_nedeni_3: slots[2].neden,
      tin_yok_aciklama: v.noTinExplanation || "",
      abd_hesabina_duzenli_talimat: v.standingUs ? "E" : "H",
      vekil_imza_yetkilisi_adres_ulke: v.poaCountry || (v.usPoa ? "US" : ""),
      abd_degil_ozbeyan: v.nonUsCert ? "E" : "H",
      abd_olmama_belge: v.nonUsEvidence ? "E" : "H",
      ozbeyan_tarihi: v.declarationDate || "",
      bakiye: v.balanceAmount || "",
      bakiye_para: v.balanceCurrency || "",
      hesap_acilis: v.openingDate || "",
      onceki_beyan_tarihi: v.priorCertDate || "",
      onceki_mukimlik: v.priorResidences || "",
      onceki_abd_kisisi: v.priorUsPerson || "",
      dateOfBirth: v.dateOfBirth == null ? "" : v.dateOfBirth,
      signed: v.signed === true,
      kycCountry: v.kycCountry || "",
      usPersonDeclared: v.usPersonDeclared === true,
      usGreenCard: v.usGreenCard === true,
      usDays183: v.usDays183 === true,
      highValue: v.highValue === true,
      rmKnowsReportable: v.rmKnowsReportable === true,
      productCategory: v.productCategory || "traditional",
      entityClassification: v.entityClassification || "active_nfe",
      giin: v.giin || "",
      controllingPersonDeclared: v.controllingPersonDeclared === true,
      controllingPersonRole: v.controllingPersonRole || "",
      controllingPersonCountries: v.controllingPersonCountries || "",
      controllingPersonsList: v.controllingPersonsList || "",
      isJointAccount: v.isJointAccount === true,
      jointHolderCount: v.jointHolderCount || ""
    };
    return rowToRecord(cols);
  }

  function isBlankRecord(rec) {
    var bits = [rec.fullName, rec.vatandaslik, rec.dogumUlkesi, rec.ikamet, rec.posta, rec.ozbeyanTarihi, rec.kycCountry, rec.vekilUlke, rec.aciklama, rec.dateOfBirth, rec.bakiye, rec.bakiyePara, rec.hesapAcilis, rec.oncekiTarih, rec.oncekiMukimlik, rec.oncekiAbd];
    (rec.telefon || []).forEach(function (t) { bits.push(t); });
    (rec.slots || []).forEach(function (s) { bits.push(s.ulke, s.tin, s.neden); });
    if (bits.some(function (x) { return String(x == null ? "" : x).trim(); })) return false;
    if (eh(rec.holdMail) === true || eh(rec.standingUs) === true || eh(rec.nonUsCert) === true || eh(rec.nonUsEvidence) === true) return false;
    if (rec.usPersonDeclared || rec.usGreenCard || rec.usDays183 || rec.highValue || rec.rmKnowsReportable || rec.signed === true) return false;
    return true;
  }

  function tuzelMi(s) {
    var k = trAscii(String(s == null ? "" : s).trim());
    return !!(k && k.length <= 32 && has(TUZEL, k));
  }

  function ekle(hits, id, tr, en, rank, extra) {
    var ruleDef = RULES[id];
    var r = rank == null ? ruleDef.rank : rank;
    var cured = extra && extra.cured;
    hits.push({
      id: id,
      group: ruleDef.group,
      title: ruleDef.title,
      rank: r,
      severity: SEV[r],
      severityEn: SEV_EN[r],
      cls: CLS[r],
      msg: tr,
      msgEn: en,
      doc: cured ? CURE_DOC : ruleDef.doc,
      docEn: cured ? CURE_DOC_EN : ruleDef.docEn,
      source: ruleDef.source,
      evidence: ruleDef.fields,
      cured: !!cured
    });
  }

  var FATCA_CUTOFF = 20140630;
  var CRS_CUTOFF = 20170630;

  function parseAmount(s) {
    s = String(s == null ? "" : s).trim().replace(/\s/g, "");
    if (!s || s.length > 48) return null;
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
    else if (/^\d+,\d+$/.test(s)) s = s.replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  var FX_RATES = Object.create(null);
  var FX_SOURCE = "";

  function setFxRates(ratesObj, sourceLabel) {
    FX_RATES = Object.create(null);
    var loaded = 0;
    if (ratesObj && typeof ratesObj === "object") {
      Object.keys(ratesObj).forEach(function (k) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") return;
        var cur = currencyCode(k);
        if (!cur || cur === "USD") return;
        var v = parseAmount(ratesObj[k]);
        if (v != null && v > 0 && isFinite(v)) {
          FX_RATES[cur] = v;
          loaded++;
        }
      });
    }
    FX_SOURCE = loaded > 0 ? String(sourceLabel || "Manuel yıl sonu spot kur") : "";
    return { loaded: loaded, source: FX_SOURCE, rates: getFxRates().rates };
  }

  function clearFxRates() {
    FX_RATES = Object.create(null);
    FX_SOURCE = "";
  }

  function getFxRates() {
    var out = Object.create(null);
    Object.keys(FX_RATES).forEach(function (k) { out[k] = FX_RATES[k]; });
    return { count: Object.keys(out).length, source: FX_SOURCE, rates: out };
  }

  function convertToUsd(amount, cur) {
    if (amount == null || !isFinite(amount)) return null;
    var c = currencyCode(cur);
    if (!c) return null;
    if (c === "USD") return Math.round(amount * 100) / 100;
    var rate = FX_RATES[c];
    if (rate == null || !(rate > 0)) return null;
    return Math.round(amount * rate * 100) / 100;
  }

  function currencyCode(s) {
    var u = String(s == null ? "" : s).trim().toUpperCase().replace(/\s/g, "");
    if (!u || u.length > 12) return "";
    if (u === "US$" || u === "$" || u === "USD") return "USD";
    if (u === "TL" || u === "TRY") return "TRY";
    if (u === "€" || u === "EUR") return "EUR";
    if (u === "£" || u === "GBP") return "GBP";
    return /^[A-Z]{2,5}$/.test(u) ? u : "";
  }

  function sameCodes(a, b) {
    var aa = uniq(a).slice().sort();
    var bb = uniq(b).slice().sort();
    if (aa.length !== bb.length) return false;
    for (var i = 0; i < aa.length; i++) if (aa[i] !== bb[i]) return false;
    return true;
  }

  function accountContext(rec, hits, bugun) {
    var entity = tuzelMi(rec.musteriTipi);
    var opened = null;
    var openRaw = String(rec.hesapAcilis || "").trim();
    if (openRaw) {
      opened = tarihCoz(openRaw);
      if (!opened) {
        ekle(hits, "A01", "Hesap açılış tarihi okunamadı. FATCA ve CRS için mevcut/yeni ayrımı yapılmadı.", "The account opening date could not be read. Preexisting and new were not distinguished for FATCA or CRS.", ORTA);
      } else if (bugun && opened > bugun) {
        ekle(hits, "A01", "Hesap açılış tarihi ileri tarihli. Sınıflandırma yapılmadı.", "The account opening date is in the future. The account was not classified.", ORTA);
      } else {
        var fatcaPre = opened <= FATCA_CUTOFF;
        var crsPre = opened <= CRS_CUTOFF;
        ekle(hits, "A01",
          fatcaPre
            ? "FATCA mevcut hesap: açılış 30.06.2014 veya önce (IGA Ek I, Preexisting Account)."
            : "FATCA yeni hesap: açılış 01.07.2014 veya sonra (IGA Ek I, Bölüm III).",
          fatcaPre
            ? "FATCA preexisting account: opened on or before 30 June 2014 (IGA Annex I, Preexisting Account)."
            : "FATCA new account: opened on or after 1 July 2014 (IGA Annex I, Section III).",
          DUSUK);
        ekle(hits, "A02",
          crsPre
            ? "CRS mevcut hesap: açılış 30.06.2017 veya önce (GİB Yayın 485, Soru 11 ve 24)."
            : "CRS yeni hesap: açılış 01.07.2017 veya sonra (GİB Yayın 485, Soru 11 ve 24).",
          crsPre
            ? "CRS preexisting account: opened on or before 30 June 2017 (GİB Publication 485, Q11 and Q24)."
            : "CRS new account: opened on or after 1 July 2017 (GİB Publication 485, Q11 and Q24).",
          DUSUK);

        var amountRaw = String(rec.bakiye || "").trim();
        var cur = currencyCode(rec.bakiyePara);
        if (amountRaw || cur) {
          var amount = parseAmount(rec.bakiye);
          var usdAmount = (amount != null && cur) ? convertToUsd(amount, cur) : null;
          if (amount == null || !cur) {
            ekle(hits, "T04",
              "Yıl sonu bakiyesi veya para birimi okunamadı. Dolar eşiği uygulanmadı.",
              "The year-end balance or the currency could not be read. Dollar thresholds were not applied.",
              ORTA);
          } else if (cur !== "USD" && usdAmount == null) {
            ekle(hits, "T04",
              "Bakiye " + cur + ". Eşikler ABD dolarıdır. IGA Ek I VI.C.4: eşiği, bakiyenin belirlendiği yıldan önceki takvim yılının son günündeki yayımlanmış spot kur ile bu para birimine çevirin. Kur bu araçta yoktur; sayısal eşik uygulanmadı.",
              "Balance is in " + cur + ". Thresholds are in US dollars. IGA Annex I VI.C.4: convert the threshold using a published spot rate on the last day of the preceding calendar year. This tool has no rate, so the numeric threshold was not applied.",
              ORTA);
          } else {
            if (cur !== "USD" && usdAmount != null) {
              ekle(hits, "T04",
                "Bakiye " + cur + " (çevrimdışı spot kur " + FX_RATES[cur] + " USD/" + cur + " → " + usdAmount + " USD karşılığı, " + (FX_SOURCE || "manuel kur") + "). IGA Ek I VI.C.4 eşikleri bu USD tutarı üzerinden uygulandı.",
                "Balance in " + cur + " converted via offline spot rate " + FX_RATES[cur] + " USD/" + cur + " to USD " + usdAmount + " (" + (FX_SOURCE || "manual rate") + "). IGA Annex I VI.C.4 thresholds applied to the USD equivalent.",
                DUSUK);
            }
            if (!entity && fatcaPre && usdAmount > 1000000) {
              ekle(hits, "T01",
                "FATCA yüksek değerli mevcut bireysel hesap: yıl sonu bakiye 1.000.000 USD'yi aşıyor (Ek I II.D, sonraki yıl 31 Aralık testi). 30.06.2014 anlık bakiyesi bu alanda yok. Tek hesap girildi; ilişkili hesap toplamı yapılmadı.",
                "FATCA high-value preexisting individual account: the year-end balance exceeds USD 1,000,000 (Annex I II.D, later 31 December test). The 30 June 2014 snapshot is not in this field. One account was entered; related accounts were not aggregated.",
                ORTA);
            } else if (!entity && fatcaPre && usdAmount > 50000) {
              ekle(hits, "T02",
                "FATCA düşük değer bandı: yıl sonu bakiye 50.000 USD'yi aşıyor ve 1.000.000 USD'yi aşmıyor (Ek I II.B). Elektronik tarama bu ekrandaki göstergelerle sınırlıdır. İlişkili hesap toplamı yapılmadı.",
                "FATCA lower-value band: the year-end balance exceeds USD 50,000 and does not exceed USD 1,000,000 (Annex I II.B). The electronic search here is limited to the indicia on this screen. Related accounts were not aggregated.",
                DUSUK);
            } else if (!entity && fatcaPre) {
              ekle(hits, "T03",
                "Yıl sonu bakiye 50.000 USD'yi aşmıyor. Ek I II.A.1 istisnası 30.06.2014 bakiyesine bağlıdır; o tarih girilmediği için istisna uygulanmadı. Sigorta/anüite 250.000 USD ve yalnız mevduat 50.000 USD istisnaları ürün türü olmadığı için uygulanmadı.",
                "The year-end balance does not exceed USD 50,000. The Annex I II.A.1 exception depends on the 30 June 2014 balance; that date was not entered, so the exception was not applied. The USD 250,000 insurance/annuity exception and the depository-only USD 50,000 exception were not applied because the product type is unknown.",
                DUSUK);
            }
            if (!entity && !fatcaPre && !crsPre) {
              ekle(hits, "T06",
                "Hesap hem FATCA hem CRS için yeni. Bireyselde GİB Soru 24 bildirim eşiği yoktur. FATCA yeni mevduat 50.000 USD istisnası (Ek I III.A.1) ürün türü bilinmediği için uygulanmadı.",
                "The account is new for both FATCA and CRS. GİB Q24 has no reporting threshold for individuals. The FATCA new depository USD 50,000 exception (Annex I III.A.1) was not applied because the product type is unknown.",
                DUSUK);
            }
            if (!entity && crsPre && usdAmount > 1000000) {
              ekle(hits, "T05",
                "CRS yüksek değerli mevcut bireysel hesap: yıl sonu bakiye 1.000.000 USD'yi aşıyor (OECD CRS 2017, Bölüm III / VIII). Bu bildirim muafiyeti değildir; GİB Soru 24 bireyselde eşik olmadığını söyler. Türkiye kılavuzunda 1.000.000 USD inceleme maddesinin metni doğrulanmadı. İlişkili hesap toplamı yapılmadı.",
                "CRS high-value preexisting individual account: the year-end balance exceeds USD 1,000,000 (OECD CRS 2017, Sections III and VIII). This is not a reporting exemption; GİB Q24 says individuals have no threshold. The Turkish guidance article that would copy the USD 1,000,000 review figure was not verified. Related accounts were not aggregated.",
                ORTA);
            }
            if (entity && crsPre) {
              ekle(hits, "E02",
                usdAmount <= 250000
                  ? "CRS mevcut kurum hesabı. GİB Soru 24: 30.06.2017 ve sonraki yıl sonları 250.000 USD'yi geçmiyorsa ve kurum istisnayı seçtiyse bildirim zorunlu olmayabilir. Yalnızca tek bir yıl sonu girildi; istisna uygulanmadı."
                  : "CRS mevcut kurum hesabı. Girilen yıl sonu bakiye 250.000 USD'yi aşıyor. GİB Soru 24 istisnası bu yıl sonu için kullanılamaz.",
                usdAmount <= 250000
                  ? "CRS preexisting entity account. GİB Q24: reporting may not be required if the 30 June 2017 balance and later year-ends do not exceed USD 250,000 and the institution elects the exception. Only one year-end was entered; the exception was not applied."
                  : "CRS preexisting entity account. The year-end balance entered exceeds USD 250,000. The GİB Q24 exception cannot be used for this year-end.",
                ORTA);
            }
            if (entity && fatcaPre && usdAmount > 1000000) {
              ekle(hits, "E04",
                "FATCA mevcut kurum hesabı ve yıl sonu bakiye 1.000.000 USD'yi aşıyor. IGA Ek I, 30.06.2014'te 250.000 USD'nin altında kalan kurum hesabı, sonraki yıl sonunda 1.000.000 USD'yi aşınca incelemeye girer.",
                "FATCA preexisting entity account and the year-end balance exceeds USD 1,000,000. Under IGA Annex I, an entity account at or below USD 250,000 on 30 June 2014 is reviewed once a later year-end exceeds USD 1,000,000.",
                ORTA);
            }
          }
        }
      }
    } else if (String(rec.bakiye || "").trim() || String(rec.bakiyePara || "").trim()) {
      var curOnly = currencyCode(rec.bakiyePara);
      var amtOnly = parseAmount(rec.bakiye);
      if (amtOnly == null || !curOnly) {
        ekle(hits, "T04", "Yıl sonu bakiyesi veya para birimi okunamadı. Dolar eşiği uygulanmadı.", "The year-end balance or the currency could not be read. Dollar thresholds were not applied.", ORTA);
      } else if (curOnly !== "USD") {
        ekle(hits, "T04", "Bakiye " + curOnly + " ve açılış tarihi yok. Kur çevrilmeden ve mevcut/yeni ayrılmadan eşik uygulanmadı.", "Balance is in " + curOnly + " and the opening date is missing. Thresholds were not applied without a conversion and without preexisting/new classification.", ORTA);
      } else {
        ekle(hits, "T07", "Yıl sonu bakiyesi USD, açılış tarihi yok. 50.000 ve 1.000.000 eşikleri mevcut veya yeni hesaba göre değişir; uygulanmadı.", "The year-end balance is in USD and the opening date is missing. The USD 50,000 and USD 1,000,000 thresholds depend on preexisting or new status, so they were not applied.", ORTA);
      }
    }

    var currentR = [];
    (rec.slots || []).forEach(function (s) {
      var k = ulkeCoz(s && s.ulke);
      if (k) currentR.push(k);
    });
    currentR = uniq(currentR);
    var priorRaw = String(rec.oncekiMukimlik || "").trim();
    if (priorRaw) {
      var prior = ulkeListesi(priorRaw);
      if (prior.unknown || !sameCodes(prior.codes, currentR)) {
        ekle(hits, "K01",
          "Önceki öz beyandaki mukimlik (" + (prior.codes.length ? uniq(prior.codes).sort().join("/") : "tanınmayan") + ") ile şimdiki mukimlik (" + (currentR.length ? currentR.slice().sort().join("/") : "boş") + ") aynı değil. Değişen koşul; önceki beyana güvenilmez.",
          "Tax residence on the prior self-certification (" + (prior.codes.length ? uniq(prior.codes).sort().join("/") : "unrecognised") + ") is not the same as the current residence (" + (currentR.length ? currentR.slice().sort().join("/") : "empty") + "). This is a change in circumstances; the prior certification cannot be relied on.",
          ORTA);
      }
    }
    var priorUs = eh(rec.oncekiAbd);
    if (priorUs === true || priorUs === false) {
      var cites = ulkeListesi(rec.vatandaslik).codes;
      var nowUs = rec.usPersonDeclared === true || rec.usGreenCard === true || rec.usDays183 === true || currentR.indexOf("US") !== -1 || cites.indexOf("US") !== -1;
      if (priorUs !== nowUs) {
        ekle(hits, "K02",
          priorUs
            ? "Dosyadaki önceki beyan ABD kişisi diyor; şimdiki beyan ABD kişisi göstermiyor."
            : "Dosyadaki önceki beyan ABD kişisi değil diyor; şimdiki beyan ABD kişisi gösteriyor.",
          priorUs
            ? "The prior certification on file says US person; the current certification does not."
            : "The prior certification on file says not a US person; the current certification does.",
          ORTA);
      }
    }
    var priorDateRaw = String(rec.oncekiTarih || "").trim();
    if (priorDateRaw) {
      var priorDate = tarihCoz(priorDateRaw);
      var yeni = tarihCoz(rec.ozbeyanTarihi);
      if (!priorDate) {
        ekle(hits, "K03", "Önceki öz beyan tarihi okunamadı.", "The prior self-certification date could not be read.", ORTA);
      } else if (yeni && priorDate > yeni) {
        ekle(hits, "K03", "Önceki öz beyan tarihi, bu ekrandaki beyan tarihinden sonra. Hangisinin güncel olduğu kayda geçmeli.", "The prior self-certification date is later than the declaration date on this screen. Record which one is current.", ORTA);
      }
    }
    evaluateV22(rec, hits);
  }

  var GIIN_RE = /^[0-9A-NP-Z]{6}\.[0-9A-NP-Z]{5}\.(LE|SL|ME|BR|SP)\.[0-9]{3}$/;
  var REF_STATE = {
    ffiMap: new Map(),
    ffiSource: "",
    partnersCustom: false,
    partnersVersion: "Yerleşik 2023 GİB",
    defaultReportable: null,
    lastFfiMatch: null
  };

  var CP_ROLE_RE = /^CRS80[1-7]$/;

  function parseControllingPersons(raw) {
    if (!raw) return [];
    var items = [];
    if (Array.isArray(raw)) {
      raw.forEach(function (obj, idx) {
        if (!obj || typeof obj !== "object") return;
        var name = String(obj.name || "").trim();
        var role = String(obj.role || "").trim().toUpperCase();
        var rawCountry = String(obj.country || "").trim();
        var country = ulkeCoz(rawCountry) || "";
        var tin = String(obj.tin || "").trim();
        var dob = String(obj.dob || "").trim();
        if (!name && !role && !rawCountry && !tin) return;
        var tinValid = (country && tin) ? (!tinYerTutucu(tin) && tinDogrula(country, tin) === "ok") : null;
        items.push({
          index: idx + 1,
          name: name,
          role: role,
          roleValid: CP_ROLE_RE.test(role),
          rawCountry: rawCountry,
          country: country,
          tin: tin,
          tinValid: tinValid,
          dob: dob
        });
      });
      return items;
    }
    String(raw).split(/\r?\n/).forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var parts = trimmed.split("|").map(function (p) { return p.trim(); });
      var name = parts[0] || "";
      var role = (parts[1] || "").toUpperCase();
      var rawCountry = parts[2] || "";
      var country = ulkeCoz(rawCountry) || "";
      var tin = parts[3] || "";
      var dob = parts[4] || "";
      var tinValid = (country && tin) ? (!tinYerTutucu(tin) && tinDogrula(country, tin) === "ok") : null;
      items.push({
        index: items.length + 1,
        name: name,
        role: role,
        roleValid: CP_ROLE_RE.test(role),
        rawCountry: rawCountry,
        country: country,
        tin: tin,
        tinValid: tinValid,
        dob: dob
      });
    });
    return items;
  }

  function evaluateV22(rec, hits) {
    // R11: CRS 2.0 E-Para / CBDC (SEMP)
    if (rec.productCategory === "emoney") {
      ekle(hits, "R11",
        "CRS 2.0 (SEMP / CBDC): Elektronik para veya CBDC hesabında 90 günlük ortalama bakiye eşiği ($10.000) ve raporlama muafiyeti doğrulanmalı.",
        "CRS 2.0 (SEMP / CBDC): Verify the 90-day moving average balance ($10,000) threshold and reporting exclusion for e-money or CBDC.",
        ORTA);
    }
    // R12: OECD CARF Kripto / KVHS
    if (rec.productCategory === "crypto_carf") {
      if (rec.signed === false) {
        ekle(hits, "R12",
          "OECD CARF: İmzalı öz beyan alınmadan kripto varlık / KVHS hesabı yürütülemez.",
          "OECD CARF: A crypto-asset / RCASP account cannot proceed without a signed self-certification.",
          YUKSEK);
      } else {
        ekle(hits, "R12",
          "OECD CARF: KVHS kapsamında işlem bazlı raporlama, cüzdan/transfer eşleştirme ve CARF öz beyan geçerliliği kontrol edilmeli.",
          "OECD CARF: Verify RCASP transaction-level reporting, wallet/transfer linkage, and CARF self-certification validity.",
          ORTA);
      }
    }
    // R13: CRS 2.0 Pasif NFE Kontrol Eden Kişi & OECD Rol Kodu (CRS801–CRS807)
    var isEnt = tuzelMi(rec.musteriTipi);
    if (isEnt && rec.entityClassification === "passive_nfe") {
      var cpList = parseControllingPersons(rec.controllingPersonsList);
      var cpCountries = ulkeListesi(rec.controllingPersonCountries || "").codes;
      cpList.forEach(function (cp) { if (cp.country && cpCountries.indexOf(cp.country) === -1) cpCountries.push(cp.country); });
      var cpRole = String(rec.controllingPersonRole || "").trim().toUpperCase();
      if (rec.controllingPersonDeclared !== true && !cpList.length) {
        ekle(hits, "R13",
          "CRS 2.0 / FATCA: Pasif NFE tüzel kişi için Kontrol Eden Kişi (Controlling Person) öz beyanı zorunludur.",
          "CRS 2.0 / FATCA: Controlling Person self-certification is mandatory for a Passive NFE entity.",
          YUKSEK);
      } else if (!cpRole && !cpList.length) {
        ekle(hits, "R13",
          "CRS 2.0 XML v3.0: Pasif NFE Kontrol Eden Kişi rol kodu (CRS801–CRS807) zorunludur.",
          "CRS 2.0 XML v3.0: A Controlling Person role code (CRS801–CRS807) is mandatory for a Passive NFE.",
          YUKSEK);
      }
      cpList.forEach(function (cp) {
        if (!cp.roleValid) {
          ekle(hits, "R13",
            "Kontrol Eden Kişi #" + cp.index + ": OECD rol kodu geçersiz veya eksik (CRS801–CRS807 beklenir).",
            "Controlling Person #" + cp.index + ": OECD role code is invalid or missing (expected CRS801–CRS807).",
            YUKSEK);
        }
        if (!cp.country) {
          ekle(hits, "R13",
            "Kontrol Eden Kişi #" + cp.index + ": vergi mukimliği ülke kodu tanınamadı veya boş.",
            "Controlling Person #" + cp.index + ": tax residence country code is missing or unrecognised.",
            YUKSEK);
        }
        if (cp.tin && cp.tinValid === false) {
          ekle(hits, "R13",
            "Kontrol Eden Kişi #" + cp.index + " (" + cp.country + "): girilen TIN biçimi geçersiz.",
            "Controlling Person #" + cp.index + " (" + cp.country + "): TIN format is invalid.",
            YUKSEK);
        }
      });
      if (cpCountries.indexOf("US") !== -1 && rec.usPersonDeclared !== true) {
        ekle(hits, "R13",
          "Pasif NFE Kontrol Eden Kişi vergi ikametgâhı ABD (US) içeriyor; FATCA/CRS 2.0 kapsamında ABD kişisi bildirimi zorunludur.",
          "Passive NFE Controlling Person tax residence includes US; US person reporting under FATCA/CRS 2.0 is required.",
          YUKSEK);
      } else if (cpCountries.some(function (c) { return c !== "TR" && REPORTABLE.has(c); })) {
        var matched = uniq(cpCountries.filter(function (c) { return c !== "TR" && REPORTABLE.has(c); })).sort().join(", ");
        var rolesTxt = cpList.length
          ? uniq(cpList.map(function (c) { return c.role || "eksik"; })).join(", ")
          : (cpRole || "eksik");
        ekle(hits, "R13",
          "CRS 2.0: Pasif NFE Kontrol Eden Kişi raporlanabilir CRS ortağı ülkede mukim (" + matched + "); TIN ve rol kodu (" + rolesTxt + ") raporlanmalı.",
          "CRS 2.0: Passive NFE Controlling Person is resident in a reportable CRS jurisdiction (" + matched + "); report TIN and role code (" + rolesTxt + ").",
          ORTA);
      }
    }
    // R14: CRS 2.0 Ortak Hesap (Joint Account)
    if (rec.isJointAccount === true) {
      var jCnt = Number(String(rec.jointHolderCount || "").trim());
      if (!Number.isInteger(jCnt) || jCnt < 2) {
        ekle(hits, "R14",
          "CRS 2.0 Ortak Hesap: Ortak hesap seçildiğinde ortak sahip sayısı en az 2 tam sayı olmalıdır.",
          "CRS 2.0 Joint Account: Joint holder count must be an integer of at least 2 when Joint Account is selected.",
          YUKSEK);
      } else {
        ekle(hits, "R14",
          "CRS 2.0 Ortak Hesap (" + jCnt + " sahip): Her ortak sahip için ayrı geçerli öz beyan ve CRS XML v3.0 ortak hesap göstergesi doğrulanmalı.",
          "CRS 2.0 Joint Account (" + jCnt + " holders): Verify separate valid self-certifications for each holder and the CRS XML v3.0 joint indicator.",
          ORTA);
      }
    }
    // F13: FATCA FFI GIIN format & Çevrimdışı IRS FFI Listesi aktiflik doğrulaması
    REF_STATE.lastFfiMatch = null;
    var giinVal = String(rec.giin || "").trim().toUpperCase();
    if (isEnt && rec.entityClassification === "fi_giin") {
      if (!giinVal) {
        ekle(hits, "F13",
          "FATCA FFI: Finansal Kurum (FFI) seçildiğinde geçerli 19 karakterli IRS GIIN zorunludur.",
          "FATCA FFI: A valid 19-character IRS GIIN is mandatory for a Financial Institution (FFI).",
          YUKSEK);
      } else if (!GIIN_RE.test(giinVal)) {
        ekle(hits, "F13",
          "FATCA GIIN formatı geçersiz. Beklenen IRS biçimi: XXXXXX.XXXXX.(LE|SL|ME|BR|SP).XXX ('O' harfi kullanılmaz).",
          "Invalid FATCA GIIN format. Expected IRS format: XXXXXX.XXXXX.(LE|SL|ME|BR|SP).XXX (letter 'O' disallowed).",
          YUKSEK);
      } else if (REF_STATE.ffiMap.size > 0) {
        var hit = REF_STATE.ffiMap.get(giinVal);
        if (hit) {
          REF_STATE.lastFfiMatch = hit;
        } else {
          ekle(hits, "F13",
            "Girilen FATCA GIIN yüklü IRS FFI Listesinde bulunamadı — aktif olmayan veya geçersiz FFI.",
            "Entered FATCA GIIN was not found in the loaded IRS FFI List — inactive or invalid FFI.",
            YUKSEK);
        }
      } else {
        ekle(hits, "F13",
          "FATCA GIIN biçimi geçerli; IRS FFI Listesi üzerinde aktif statü doğrulanmalı (veya çevrimdışı IRS FFI CSV yükleyin).",
          "FATCA GIIN format is valid; verify active status on the IRS FFI List (or load an offline IRS FFI CSV).",
          ORTA);
      }
    } else if (giinVal && !GIIN_RE.test(giinVal)) {
      ekle(hits, "F13",
        "Girilen FATCA GIIN biçimi geçersiz. Beklenen IRS biçimi: XXXXXX.XXXXX.(LE|SL|ME|BR|SP).XXX.",
        "Invalid FATCA GIIN format. Expected IRS format: XXXXXX.XXXXX.(LE|SL|ME|BR|SP).XXX.",
        YUKSEK);
    }
  }

  function evaluate(rec, opts) {
    opts = opts || {};
    rec = rec || {};
    var bugun = todayNum(opts);
    var hits = [];
    if (tuzelMi(rec.musteriTipi)) {
      ekle(hits, "E01",
        "Tüzel müşteri: bu kontrol yalnızca gerçek kişi öz beyanı içindir.",
        "Entity customer: this check covers individual self-certifications only.",
        ORTA);
      accountContext(rec, hits, bugun);
      return finish(hits, "entity", rec, bugun);
    }

    var uyruk = ulkeListesi(rec.vatandaslik);
    var dogum = ulkeCoz(rec.dogumUlkesi);
    var ikamet = ulkeCoz(rec.ikamet);
    var posta = ulkeCoz(rec.posta);
    var vekil = ulkeListesi(rec.vekilUlke);
    var gecersiz = [];
    if (uyruk.unknown) gecersiz.push("vatandaslik");
    if (String(rec.dogumUlkesi || "").trim() && !dogum) gecersiz.push("dogum_ulkesi");
    if (String(rec.ikamet || "").trim() && !ikamet) gecersiz.push("ikamet_adresi_ulke");
    if (String(rec.posta || "").trim() && !posta) gecersiz.push("posta_adresi_ulke");
    if (vekil.unknown) gecersiz.push("vekil_imza_yetkilisi_adres_ulke");

    var slots = (rec.slots || []).slice(0, 3);
    while (slots.length < 3) slots.push({ ulke: "", tin: "", neden: "" });
    var mukim = [];
    var parsed = slots.map(function (s, idx) {
      var ham = String(s.ulke || "").trim();
      var k = ham ? ulkeCoz(ham) : null;
      if (ham && !k) gecersiz.push("mukimlik_ulke_" + (idx + 1));
      if (k) mukim.push(k);
      return { i: idx + 1, k: k, ham: ham, tin: String(s.tin || "").trim(), neden: String(s.neden || "").trim() };
    });
    var R = mukim.slice();
    var Rset = Object.create(null);
    R.forEach(function (c) { Rset[c] = 1; });

    var cure = eh(rec.nonUsCert) === true && eh(rec.nonUsEvidence) === true;
    var fatcaTemel = [];
    function fatcaEkle(id, tr, en, rank) {
      fatcaTemel.push(id);
      var s = rank == null ? RULES[id].rank : rank;
      var cured = false;
      if (cure) {
        s = down(s);
        cured = true;
        tr += " ABD dışı öz beyan ve belge kaydı var: önem bir kademe düşürüldü; belgeyi gözle doğrulayın.";
        en += " A non-US self-certification and evidence are on file: severity lowered one step; sight the documents.";
      }
      ekle(hits, id, tr, en, s, { cured: cured });
    }

    if (uyruk.codes.indexOf("US") !== -1) fatcaEkle("F01", "Uyruk alanında ABD var.", "The nationality field includes the US.");
    if (dogum === "US") fatcaEkle("F02", "Doğum ülkesi ABD.", "Country of birth is the US.");
    if (ikamet === "US") fatcaEkle("F03", "İkamet adresi ülkesi ABD.", "The residence address is in the US.");
    if (posta === "US") fatcaEkle("F04", "Posta adresi ülkesi ABD.", "The mailing address is in the US.");

    var telSets = [];
    (rec.telefon || []).forEach(function (tel) {
      var k = telefonUlkeleri(tel);
      if (k) telSets.push(k);
    });
    var nanpTels = telSets.filter(function (k) { return k === NANP; });
    if (nanpTels.length) {
      var sadece = nanpTels.length === telSets.length;
      var sev = sadece ? YUKSEK : ORTA;
      var trN = "+1 (ABD/Kanada/Karayip) telefon var; " + (sadece ? "bilinen tek telefon bu." : "ABD dışı telefon da kayıtlı.");
      var enN = "A +1 (US/Canada/Caribbean) phone is present; " + (sadece ? "it is the only known phone." : "a non-US phone is also on file.");
      var nanpMukim = R.some(function (c) { return c !== "US" && NANP.has(c); });
      if (nanpMukim && R.indexOf("US") === -1) {
        sev = down(sev);
        trN += " Kanada/Karayip mukimliği beyan edildiği için önem düşürüldü.";
        enN += " Severity was lowered because a Canadian or Caribbean residence was declared.";
      }
      fatcaEkle("F05", trN, enN, sev);
    }
    if (eh(rec.standingUs) === true) fatcaEkle("F06", "ABD'deki hesaba düzenli ödeme talimatı var.", "There is a standing instruction to pay a US account.");
    if (vekil.codes.indexOf("US") !== -1) fatcaEkle("F07", "ABD adresli vekil veya imza yetkilisi var.", "An attorney or signatory has a US address.");
    if (eh(rec.holdMail) === true) {
      ekle(hits, "F08", "Kayıtlı tek adres in-care-of veya hold-mail adresi.", "The only address on file is an in-care-of or hold-mail address.");
    }
    if (R.indexOf("US") !== -1) {
      ekle(hits, "F09", "Vergi mukimliği olarak ABD beyan edilmiş.", "The United States was declared as a tax residence.");
    }

    parsed.forEach(function (slot) {
      if (!slot.tin || tinYerTutucu(slot.tin)) return;
      var tur = usTinTur(slot.tin);
      var dash = /^\d{3}-\d{2}-\d{4}$/.test(slot.tin) || /^\d{2}-\d{7}$/.test(slot.tin);
      if (tur && (slot.k === "US" || dash)) {
        var extra = slot.k === "US" ? "" : " (mukimlik ABD değil)";
        var extraEn = slot.k === "US" ? "" : " (residence is not the US)";
        ekle(hits, "F10", "tin_" + slot.i + " alanı ABD " + tur + " biçiminde" + extra + ".", "tin_" + slot.i + " is in US " + tur + " form" + extraEn + ".");
      }
    });

    if (fatcaTemel.length && !cure) {
      var ids = fatcaTemel.filter(function (id, i) { return fatcaTemel.indexOf(id) === i; }).sort();
      ekle(hits, "F11",
        "Tetiklenen ABD göstergeleri: " + ids.join(", ") + "; ABD dışı öz beyan ve belge birlikte kayıtlı değil.",
        "US indicia triggered: " + ids.join(", ") + "; a non-US self-certification and evidence are not both on file.");
    }

    if (rec.usPersonDeclared === true || rec.usGreenCard === true || rec.usDays183 === true) {
      if (R.indexOf("US") === -1) {
        ekle(hits, "F12",
          "ABD kişisi işareti var (beyan, yeşil kart veya 183 gün) fakat mukimlik listesinde ABD yok.",
          "A US-person flag is set (declaration, green card or 183 days) but the US is not a declared residence.");
      }
    }

    if (gecersiz.length) {
      var alan = gecersiz.filter(function (a, i) { return gecersiz.indexOf(a) === i; }).sort();
      ekle(hits, "C02", "Tanınmayan ülke değeri: " + alan.join(", ") + ".", "Unrecognised country value in: " + alan.join(", ") + ".");
    }
    var anyHam = parsed.some(function (s) { return s.ham; });
    if (!R.length && !anyHam) {
      ekle(hits, "C01", "mukimlik_ulke_1..3 alanlarının hepsi boş.", "mukimlik_ulke_1..3 are all empty.");
    }

    if (R.length) {
      if (!ikamet && !String(rec.ikamet || "").trim()) {
        ekle(hits, "C05", "ikamet_adresi_ulke boş.", "ikamet_adresi_ulke is empty.");
      } else if (ikamet && R.indexOf(ikamet) === -1) {
        ekle(hits, "C03",
          "İkamet adresi ülkesi " + ikamet + "; beyan edilen mukimlik: " + uniq(R).sort().join("/") + ".",
          "Residence-address country is " + ikamet + "; declared residence: " + uniq(R).sort().join("/") + ".");
      }
      if (posta && R.indexOf(posta) === -1) {
        ekle(hits, "C04",
          "Posta adresi ülkesi " + posta + "; beyan edilen mukimlik: " + uniq(R).sort().join("/") + ".",
          "Mailing-address country is " + posta + "; declared residence: " + uniq(R).sort().join("/") + ".");
      }
      if (telSets.length && !telSets.some(function (set) { return R.some(function (c) { return set.has(c); }); })) {
        ekle(hits, "C06",
          "Telefon ülke kodu beyan edilen mukimlikle örtüşmüyor (mukimlik: " + uniq(R).sort().join("/") + ").",
          "No telephone country code matches the declared residence (" + uniq(R).sort().join("/") + ").");
      }
      if (uyruk.codes.length && !uyruk.codes.some(function (c) { return Rset[c]; })) {
        ekle(hits, "C07",
          "Uyruk (" + uniq(uyruk.codes).sort().join("/") + ") beyan edilen mukimlik ülkeleriyle (" + uniq(R).sort().join("/") + ") örtüşmüyor.",
          "Nationality (" + uniq(uyruk.codes).sort().join("/") + ") does not overlap declared residence (" + uniq(R).sort().join("/") + ").");
      }
      if (uniq(R).length >= 2) {
        ekle(hits, "C16",
          "Beyan edilen mukimlik ülke sayısı: " + uniq(R).length + " (" + uniq(R).sort().join("/") + ").",
          "Number of declared residence countries: " + uniq(R).length + " (" + uniq(R).sort().join("/") + ").");
      }
    }

    var nedenRe = /^(?:NEDEN|REASON|KOD)?\s*([A-Z])$/;
    var gorulen = Object.create(null);
    parsed.forEach(function (slot) {
      if (!slot.k) {
        if (slot.tin || slot.neden) {
          ekle(hits, "C20", "Slot " + slot.i + ": TIN veya neden kodu dolu, mukimlik ülkesi boş ya da tanınmıyor.", "Slot " + slot.i + ": a TIN or reason code is filled in, but the residence country is empty or unrecognised.");
        }
        return;
      }
      var placeholder = slot.tin && tinYerTutucu(slot.tin);
      if (placeholder) ekle(hits, "C14", "Slot " + slot.i + " (" + slot.k + "): TIN yer tutucu görünümlü.", "Slot " + slot.i + " (" + slot.k + "): the TIN looks like a placeholder.");
      var tinVar = slot.tin && !placeholder;
      if (!tinVar) {
        var kod = null;
        var m = slot.neden ? slot.neden.toUpperCase().match(nedenRe) : null;
        if (m) kod = m[1];
        if (!placeholder && !slot.neden) {
          ekle(hits, "C08", "Slot " + slot.i + " (" + slot.k + "): TIN yok ve neden kodu yok.", "Slot " + slot.i + " (" + slot.k + "): no TIN and no reason code.");
        } else if (slot.neden && (kod !== "A" && kod !== "B" && kod !== "C")) {
          ekle(hits, "C09", "Slot " + slot.i + " (" + slot.k + "): neden kodu A, B veya C değil.", "Slot " + slot.i + " (" + slot.k + "): the reason code is not A, B or C.");
        } else if (kod === "A" && TIN_VEREN.has(slot.k)) {
          ekle(hits, "C10", "Slot " + slot.i + " (" + slot.k + "): neden A seçilmiş ama bu ülke TIN verir.", "Slot " + slot.i + " (" + slot.k + "): reason A was selected but this country issues TINs.");
        } else if (kod === "B" && !String(rec.aciklama || "").trim()) {
          ekle(hits, "C11", "Slot " + slot.i + " (" + slot.k + "): neden B için açıklama boş.", "Slot " + slot.i + " (" + slot.k + "): reason B has no explanation.");
        } else if (kod === "C" && TIN_VEREN.has(slot.k)) {
          ekle(hits, "C12", "Slot " + slot.i + " (" + slot.k + "): neden C seçilmiş; bu ülke TIN toplanmasını gerektirebilir (sezgisel).", "Slot " + slot.i + " (" + slot.k + "): reason C was selected; this country may require TIN collection (heuristic).");
        }
      } else {
        if (tinDogrula(slot.k, slot.tin) !== "ok") {
          ekle(hits, "C13", "Slot " + slot.i + " (" + slot.k + "): TIN biçimi veya kontrol hanesi geçersiz.", "Slot " + slot.i + " (" + slot.k + "): the TIN format or check digit is invalid.");
        }
        var temiz = tinTemizle(slot.tin);
        if (gorulen[temiz] && gorulen[temiz] !== slot.k) {
          ekle(hits, "C15", "Slot " + slot.i + ": aynı TIN " + gorulen[temiz] + " ve " + slot.k + " için girilmiş.", "Slot " + slot.i + ": the same TIN was entered for " + gorulen[temiz] + " and " + slot.k + ".");
        }
        if (!gorulen[temiz]) gorulen[temiz] = slot.k;
      }
    });

    var cbiHit = uniq(R).filter(function (c) { return CBI.has(c); }).sort();
    var cbiKismi = uniq(R).filter(function (c) { return CBI_KISMI.has(c); }).sort();
    if (cbiHit.length) {
      ekle(hits, "C17", "Mukimlik OECD CBI/RBI listesindeki yargı alanı: " + cbiHit.join("/") + ".", "Residence is on the OECD CBI/RBI list: " + cbiHit.join("/") + ".");
    }
    if (cbiKismi.length) {
      ekle(hits, "C17", "Mukimlik Panama (yalnızca PRP-FOR, PRP-SEP, PRP-PA izin kartları riskli): kart kodunu kontrol edin.", "Residence is Panama (only PRP-FOR, PRP-SEP and PRP-PA permits are the risk): check the card code.", DUSUK);
    }
    var cbiAll = Object.create(null);
    CBI.forEach(function (c) { cbiAll[c] = 1; });
    CBI_KISMI.forEach(function (c) { cbiAll[c] = 1; });
    if (R.length && uniq(R).every(function (c) { return cbiAll[c]; }) && cbiHit.length) {
      var dis = [ikamet, posta].filter(function (a, i, arr) { return a && R.indexOf(a) === -1 && arr.indexOf(a) === i; });
      if (dis.length) {
        ekle(hits, "C18",
          "Mukimlik yalnızca CBI/RBI yargı alanında (" + uniq(R).sort().join("/") + "), adres ülkesi: " + dis.sort().join("/") + ".",
          "Residence is only in a CBI/RBI jurisdiction (" + uniq(R).sort().join("/") + "); address country: " + dis.sort().join("/") + ".");
      }
    }

    var ozbHam = String(rec.ozbeyanTarihi || "").trim();
    var ozb = tarihCoz(rec.ozbeyanTarihi);
    if (!ozbHam) ekle(hits, "C19", "ozbeyan_tarihi boş.", "The self-certification date is empty.");
    else if (!ozb) ekle(hits, "C19", "ozbeyan_tarihi okunamadı (GG.AA.YYYY veya YYYY-AA-GG).", "The self-certification date could not be read (use DD.MM.YYYY or YYYY-MM-DD).");
    else if (ozb > bugun) ekle(hits, "C19", "ozbeyan_tarihi ileri tarihli.", "The self-certification date is in the future.");

    if (rec.fullName != null && String(rec.fullName).trim().length < 2) {
      ekle(hits, "C23", "Ad soyad eksik.", "The name is missing.");
    }
    if (rec.dateOfBirth != null) {
      var dobHam = String(rec.dateOfBirth).trim();
      var dob = tarihCoz(rec.dateOfBirth);
      if (!dobHam) ekle(hits, "C22", "Doğum tarihi boş.", "The date of birth is empty.");
      else if (!dob) ekle(hits, "C22", "Doğum tarihi okunamadı.", "The date of birth could not be read.");
      else if (dob > bugun) ekle(hits, "C22", "Doğum tarihi ileri tarihli.", "The date of birth is in the future.");
    }
    if (rec.signed === false) {
      ekle(hits, "C21", "Öz beyan imzalı veya onaylı değil.", "The self-certification is not signed or affirmed.");
    }
    if (rec.kycCountry != null && String(rec.kycCountry).trim()) {
      var kyc = ulkeCoz(rec.kycCountry);
      if (!kyc) {
        ekle(hits, "C02", "Tanınmayan ülke değeri: kyc_ulke.", "Unrecognised country value in: kyc_ulke.");
      } else if (R.length && R.indexOf(kyc) === -1) {
        ekle(hits, "C24",
          "KYC / AML ülke belgesi " + kyc + "; beyan edilen mukimlik: " + uniq(R).sort().join("/") + ".",
          "The KYC / AML country is " + kyc + "; declared residence: " + uniq(R).sort().join("/") + ".");
      }
    }
    if (rec.rmKnowsReportable === true) {
      ekle(hits, "R01", "İlişki yöneticisi müşterinin raporlanabilir kişi olduğunu biliyor; öz beyana güvenmek için neden var.", "The relationship manager knows the customer is a reportable person; there is reason to know the self-certification cannot be relied on.");
    }
    if (rec.highValue === true) {
      ekle(hits, "R02", "Yüksek değerli hesap: ilişki yöneticisi sorgusu ayrıca yapılmalı.", "High-value account: a relationship-manager inquiry is still required.");
    }
    if (opts.reportable !== false && R.length) {
      var missing = uniq(R).filter(function (c) { return !REPORTABLE.has(c); });
      var other = missing.filter(function (c) { return c !== "US"; });
      var onlyUs = missing.filter(function (c) { return c === "US"; });
      if (other.length) {
        ekle(hits, "R09",
          "Raporlanabilir ülke listesinde yok: " + other.sort().join(", ") + ". Kurumun güncel GİB listesiyle karşılaştırın (yerleşik liste 2023 yedeğidir).",
          "Not on the reportable-jurisdiction list: " + other.sort().join(", ") + ". Compare with the institution's current GİB list (the built-in list is the 2023 fallback).",
          ORTA);
      }
      if (onlyUs.length && !other.length) {
        ekle(hits, "R09",
          "ABD, Türkiye CRS bildirim listesinde yok. Bu beklenen durumdur; ABD bağlantısı FATCA kurallarıyla ele alınır.",
          "The US is not on Türkiye's CRS notification list. That is expected; the US link is handled under the FATCA rules.",
          DUSUK);
      }
    }

    accountContext(rec, hits, bugun);
    return finish(hits, "individual", rec, bugun);
  }

  function uniq(arr) {
    var out = [];
    arr.forEach(function (x) { if (out.indexOf(x) === -1) out.push(x); });
    return out;
  }

  var CURE_TRIGGER_IDS = { F01: 1, F02: 1, F03: 1, F04: 1, F05: 1, F06: 1, F07: 1, F11: 1, K01: 1, K02: 1 };

  function yyyymmddToUtcMs(n) {
    if (!n || typeof n !== "number") return null;
    var y = Math.floor(n / 10000);
    var m = Math.floor((n % 10000) / 100);
    var d = n % 100;
    if (y < 1900 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    return Date.UTC(y, m - 1, d);
  }

  function utcMsToIsoDate(ms) {
    var d = new Date(ms);
    var y = d.getUTCFullYear();
    var m = String(d.getUTCMonth() + 1);
    var day = String(d.getUTCDate());
    if (m.length < 2) m = "0" + m;
    if (day.length < 2) day = "0" + day;
    return y + "-" + m + "-" + day;
  }

  function computeCureTracker(rec, hits, bugun) {
    var triggerIds = [];
    var anyCured = false;
    (hits || []).forEach(function (h) {
      if (!h || !CURE_TRIGGER_IDS[h.id]) return;
      if (h.cured) { anyCured = true; return; }
      if (triggerIds.indexOf(h.id) === -1) triggerIds.push(h.id);
    });
    if (!triggerIds.length) {
      return {
        active: false,
        state: anyCured ? "CURED_PENDING_SIGHT" : "NONE",
        windowDays: 90,
        startDate: "",
        deadlineDate: "",
        daysElapsed: 0,
        daysRemaining: 90,
        triggerIds: []
      };
    }
    var todayVal = typeof bugun === "number" ? bugun : todayNum({});
    var baseNum = tarihCoz(rec && rec.ozbeyanTarihi) || tarihCoz(rec && rec.oncekiTarih) || todayVal;
    var baseMs = yyyymmddToUtcMs(baseNum);
    var todayMs = yyyymmddToUtcMs(todayVal);
    var daysElapsed = (baseMs != null && todayMs != null) ? Math.floor((todayMs - baseMs) / 86400000) : 0;
    var daysRemaining = 90 - daysElapsed;
    var state = daysRemaining < 0 ? "OVERDUE" : (daysRemaining <= 15 ? "URGENT" : "TRACKING");
    return {
      active: true,
      state: state,
      windowDays: 90,
      startDate: baseMs != null ? utcMsToIsoDate(baseMs) : "",
      deadlineDate: baseMs != null ? utcMsToIsoDate(baseMs + 90 * 86400000) : "",
      daysElapsed: daysElapsed,
      daysRemaining: daysRemaining,
      triggerIds: triggerIds
    };
  }

  function finish(hits, scope, rec, bugun) {
    hits.sort(function (a, b) { return b.rank - a.rank || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
    var max = 0;
    var score = 0;
    hits.forEach(function (h) {
      if (h.rank > max) max = h.rank;
      score += PUAN[h.rank] || 0;
    });
    score = Math.min(100, score);
    var verdict = verdictOf(max, hits.length);
    var docs = [];
    var seen = Object.create(null);
    hits.forEach(function (h) {
      if (h.rank < ORTA || !h.doc) return;
      var key = h.id + "|" + h.doc;
      if (seen[key]) return;
      seen[key] = 1;
      docs.push({ id: h.id, doc: h.doc, docEn: h.docEn });
    });
    var groups = [];
    hits.forEach(function (h) { if (groups.indexOf(h.group) === -1) groups.push(h.group); });
    return {
      scope: scope,
      findings: hits,
      verdict: verdict,
      docs: docs,
      score: score,
      highest: max ? SEV[max] : "-",
      highestEn: max ? SEV_EN[max] : "-",
      kategori: groups.join("+") || "-",
      cureTracker: computeCureTracker(rec || {}, hits, bugun)
    };
  }

  function verdictOf(max, n) {
    if (max >= YUKSEK) {
      return {
        code: "bad",
        label: "Makul değil",
        labelEn: "Not reasonable",
        sub: "Öz beyan bu haliyle makul sayılamaz. İstenecek belgeler aşağıdadır.",
        subEn: "The self-certification cannot be treated as reasonable. The documents to request are listed below."
      };
    }
    if (max === ORTA) {
      return {
        code: "man",
        label: "Manuel inceleme",
        labelEn: "Manual review",
        sub: "Otomatik karar yok. Bulguları belgeyle kapatın.",
        subEn: "No automatic decision. Close the findings with documents."
      };
    }
    if (n > 0) {
      return {
        code: "ok",
        label: "Makul",
        labelEn: "Reasonable",
        sub: "Bilgi amaçlı maddeler var. Tek başlarına öz beyanı geçersiz kılmaz.",
        subEn: "There are items for information only. On their own they do not make the self-certification invalid."
      };
    }
    return {
      code: "ok",
      label: "Makul",
      labelEn: "Reasonable",
      sub: "Bu kurallar bakımından müdahale gerekmez.",
      subEn: "No action under these rules."
    };
  }

  function evaluateRow(cols, opts) { return evaluate(rowToRecord(cols), opts); }

  function checkForm(v, opts) {
    var rec = formToRecord(v || {});
    if (!tuzelMi(rec.musteriTipi) && isBlankRecord(rec)) {
      return {
        blank: true,
        scope: "individual",
        findings: [],
        docs: [],
        score: 0,
        highest: "-",
        kategori: "-",
        verdict: {
          code: "none",
          label: "Makul değil",
          labelEn: "Not reasonable",
          sub: "Form boş. En az ad, vergi mukimliği ve adres girin.",
          subEn: "The form is empty. Enter at least the name, tax residence and address."
        }
      };
    }
    var out = evaluate(rec, opts);
    out.blank = false;
    return out;
  }

  var MAX_CSV_BYTES = 10 * 1024 * 1024;
  var MAX_CSV_ROWS = 50000;

  function detectDelim(line) {
    var inQ = false, commas = 0, semis = 0, tabs = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') inQ = !inQ;
      else if (!inQ) {
        if (ch === ",") commas++;
        else if (ch === ";") semis++;
        else if (ch === "\t") tabs++;
      }
    }
    if (tabs > commas && tabs > semis) return "\t";
    if (semis > commas) return ";";
    return ",";
  }

  function parseCsv(text, opts) {
    opts = opts || {};
    var maxBytes = typeof opts.maxBytes === "number" && opts.maxBytes > 0 ? opts.maxBytes : MAX_CSV_BYTES;
    var maxRows = typeof opts.maxRows === "number" && opts.maxRows > 0 ? opts.maxRows : MAX_CSV_ROWS;
    var raw = String(text == null ? "" : text);
    if (raw.length > maxBytes) {
      throw new RangeError("CSV boyutu sınırı aştı (" + maxBytes + " karakter).");
    }
    var clean = raw.replace(/^\uFEFF/, "");
    if (!clean.trim()) return [];
    var delim = detectDelim(clean.split(/\r?\n/)[0]);
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      if (q) {
        if (ch === '"') {
          if (clean[i + 1] === '"') { cell += '"'; i++; }
          else q = false;
        } else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cell.trim()); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && clean[i + 1] === "\n") i++;
        row.push(cell.trim());
        if (row.some(function (c) { return c !== ""; })) {
          rows.push(row);
          if (rows.length > maxRows + 1) {
            throw new RangeError("CSV satır sayısı sınırı aştı (" + maxRows + " satır).");
          }
        }
        row = []; cell = "";
      } else cell += ch;
    }
    row.push(cell.trim());
    if (row.some(function (c) { return c !== ""; })) {
      rows.push(row);
      if (rows.length > maxRows + 1) {
        throw new RangeError("CSV satır sayısı sınırı aştı (" + maxRows + " satır).");
      }
    }
    return rows;
  }

  function headerMap(headers) {
    var norm = Object.create(null);
    headers.forEach(function (h, idx) {
      var k = kolonNorm(h);
      if (k && !(k in norm)) norm[k] = idx;
    });
    var map = Object.create(null);
    STD.forEach(function (std) {
      var names = [std].concat(has(ALIAS, std) ? ALIAS[std] : []);
      for (var i = 0; i < names.length; i++) {
        var key = kolonNorm(names[i]);
        if (norm[key] != null) { map[std] = norm[key]; break; }
      }
    });
    ["dateofbirth", "dogumtarihi"].forEach(function (a) {
      if (norm[a] != null) map.dateOfBirth = norm[a];
    });
    if (norm.signed != null || norm.imzali != null) map.signed = norm.signed != null ? norm.signed : norm.imzali;
    if (norm.kyccountry != null || norm.kyculkesi != null) map.kycCountry = norm.kyccountry != null ? norm.kyccountry : norm.kyculkesi;
    return map;
  }

  function screenCsv(text, opts) {
    opts = opts || {};
    var rows;
    try {
      rows = parseCsv(text, opts);
    } catch (err) {
      return { error: err && err.message ? err.message : "CSV okunamadı.", total: 0, results: [] };
    }
    if (!rows.length) return { error: "Dosya boş.", total: 0, results: [] };
    var map = headerMap(rows[0]);
    if (map.mukimlik_ulke_1 == null && map.ikamet_adresi_ulke == null && map.vatandaslik == null && map.dogum_ulkesi == null) {
      return { error: "Başlıklar tanınmadı. Örnek dosyadaki sütun adlarını kullanın.", total: 0, results: [] };
    }
    var results = [];
    var counts = { bad: 0, man: 0, ok: 0, entity: 0 };
    var aggMap = Object.create(null);
    rows.slice(1).forEach(function (cells, idx) {
      if (!cells.some(function (c) { return String(c).trim(); })) return;
      var cols = Object.create(null);
      STD.forEach(function (std) {
        cols[std] = map[std] != null && cells[map[std]] != null ? cells[map[std]] : "";
      });
      if (map.dateOfBirth != null) cols.dateOfBirth = cells[map.dateOfBirth] || "";
      if (map.signed != null) {
        var imza = eh(cells[map.signed]);
        if (imza === true || imza === false) cols.signed = imza;
      }
      if (map.kycCountry != null && String(cells[map.kycCountry] || "").trim()) cols.kycCountry = cells[map.kycCountry];
      var out = evaluateRow(cols, opts);
      var code = out.verdict.code;
      if (out.scope === "entity") counts.entity++;
      else if (code === "bad") counts.bad++;
      else if (code === "man") counts.man++;
      else counts.ok++;
      var ids = [];
      out.findings.forEach(function (f) { if (ids.indexOf(f.id) === -1) ids.push(f.id); });
      var rowNum = idx + 2;
      var amt = parseAmount(cols.bakiye);
      var cur = currencyCode(cols.bakiye_para) || (amt != null ? "USD" : "");
      var usdVal = (amt != null && cur) ? convertToUsd(amt, cur) : null;
      var aggKey = String(cols.musteri_no || "").trim() || String(cols.ad_soyad || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (aggKey && usdVal != null) {
        if (!aggMap[aggKey]) {
          aggMap[aggKey] = {
            key: aggKey,
            musteriNo: String(cols.musteri_no || "").trim(),
            fullName: String(cols.ad_soyad || "").trim(),
            accountCount: 0,
            totalUsd: 0,
            rows: []
          };
        }
        aggMap[aggKey].accountCount++;
        aggMap[aggKey].totalUsd += usdVal;
        aggMap[aggKey].rows.push(rowNum);
      }
      results.push({
        rowIndex: rowNum,
        musteriNo: cols.musteri_no || "",
        fullName: cols.ad_soyad || "",
        scope: out.scope,
        verdict: out.verdict,
        score: out.score,
        highest: out.highest,
        kategori: out.kategori,
        ruleIds: ids,
        findings: out.findings,
        docs: out.docs,
        cureTracker: out.cureTracker
      });
    });
    var aggregations = [];
    Object.keys(aggMap).forEach(function (k) {
      var a = aggMap[k];
      if (a.accountCount < 2) return;
      var totalUsd = Math.round(a.totalUsd * 100) / 100;
      var thresholdFlag = totalUsd > 1000000 ? "HIGH_VALUE_1M"
        : (totalUsd > 250000 ? "ENTITY_250K"
          : (totalUsd > 50000 ? "FATCA_50K" : "BELOW_50K"));
      aggregations.push({
        key: a.key,
        musteriNo: a.musteriNo,
        fullName: a.fullName,
        accountCount: a.accountCount,
        totalUsd: totalUsd,
        rows: a.rows,
        thresholdFlag: thresholdFlag
      });
    });
    aggregations.sort(function (a, b) { return b.totalUsd - a.totalUsd; });
    return {
      total: results.length,
      counts: counts,
      results: results,
      aggregations: aggregations
    };
  }

  function excelSafe(h) {
    h = String(h == null ? "" : h);
    if (!h) return h;
    if (/^[\t\r\n]/.test(h)) return "'" + h;
    var trimmed = h.replace(/^[ \u00A0]+/, "");
    if (!trimmed) return h;
    var first = trimmed[0];
    if (first === "=" || first === "+" || first === "@" || (first === "-" && (trimmed !== h || !/^-?[\d.,]+$/.test(trimmed)))) {
      return "'" + h;
    }
    return h;
  }
  function csvCell(h) {
    h = excelSafe(h);
    if (/[";\r\n\t]/.test(h)) return '"' + h.replace(/"/g, '""') + '"';
    return h;
  }

  function exportBatchCsv(summary) {
    var header = ["satir_no", "musteri_no", "ad_soyad", "karar", "kural_sayisi", "tetiklenen_kurallar", "en_yuksek_onem", "skor", "gerekce", "istenecek_belgeler", "cure_durum"];
    var lines = [header.join(";")];
    (summary && summary.results || []).forEach(function (r) {
      var gerekce = r.findings.map(function (f) { return "[" + f.id + "/" + f.severity + "] " + f.msg; }).join(" | ");
      var belgeler = r.docs.map(function (d) { return d.id + ": " + d.doc; }).join(" | ");
      var karar = r.scope === "entity" ? "Manuel inceleme" : r.verdict.label;
      var ct = r.cureTracker;
      var cureDurum = (ct && ct.active) ? (ct.state + " (" + ct.daysRemaining + "g / " + ct.deadlineDate + ")") : (ct && ct.state === "CURED_PENDING_SIGHT" ? "CURED_PENDING_SIGHT" : "-");
      lines.push([
        r.rowIndex, r.musteriNo, r.fullName, karar, r.ruleIds.length, r.ruleIds.join("; "),
        r.highest, r.score, gerekce, belgeler, cureDurum
      ].map(csvCell).join(";"));
    });
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  function setReportableList(codes) {
    REPORTABLE = new Set();
    (codes || []).forEach(function (c) {
      var u = String(c || "").trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(u)) REPORTABLE.add(u);
    });
  }
  function getReportableList() { return Array.from(REPORTABLE); }

  function loadIrsFfiCsv(csvText, sourceLabel) {
    var map = new Map();
    var lines = String(csvText || "").split(/\r?\n/);
    for (var li = 0; li < lines.length; li++) {
      var rawLine = lines[li];
      if (!rawLine || rawLine.length < 19) continue;
      var cells = rawLine.split(/[,;]/).map(function (c) { return c.trim().replace(/^"|"$/g, ""); });
      var giin = "";
      var giinIdx = -1;
      for (var i = 0; i < Math.min(cells.length, 4); i++) {
        var cand = cells[i].toUpperCase();
        if (GIIN_RE.test(cand)) { giin = cand; giinIdx = i; break; }
      }
      if (!giin) continue;
      map.set(giin, { giin: giin, name: cells[giinIdx + 1] || "", country: cells[giinIdx + 2] || "" });
    }
    REF_STATE.ffiMap = map;
    REF_STATE.ffiSource = map.size > 0 ? String(sourceLabel || "IRS FFI CSV") : "";
    REF_STATE.lastFfiMatch = null;
    return { loaded: map.size, source: REF_STATE.ffiSource };
  }

  function loadCustomCrsPartners(text, versionLabel) {
    if (!REF_STATE.defaultReportable) REF_STATE.defaultReportable = Array.from(REPORTABLE);
    var raw = String(text || "").trim();
    var set = [];
    if (raw.charAt(0) === "[") {
      try {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          arr.forEach(function (item) {
            var code = String(item || "").trim().toUpperCase();
            if (/^[A-Z]{2}$/.test(code) && set.indexOf(code) === -1) set.push(code);
          });
        }
      } catch (_) { /* ignore */ }
    }
    if (!set.length) {
      raw.split(/[\s,;"'[\]]+/).forEach(function (tok) {
        var code = tok.trim().toUpperCase();
        if (/^[A-Z]{2}$/.test(code) && set.indexOf(code) === -1) set.push(code);
      });
    }
    if (set.length) {
      setReportableList(set);
      REF_STATE.partnersCustom = true;
      REF_STATE.partnersVersion = String(versionLabel || "Özel Liste") + " (" + set.length + " ülke)";
    }
    return { loaded: set.length, version: REF_STATE.partnersVersion };
  }

  function clearReferencePacks() {
    REF_STATE.ffiMap = new Map();
    REF_STATE.ffiSource = "";
    REF_STATE.lastFfiMatch = null;
    if (REF_STATE.defaultReportable) setReportableList(REF_STATE.defaultReportable);
    REF_STATE.partnersCustom = false;
    REF_STATE.partnersVersion = "Yerleşik 2023 GİB";
  }

  function getReferenceStatus() {
    return {
      ffiCount: REF_STATE.ffiMap.size,
      ffiSource: REF_STATE.ffiSource,
      partnersCustom: REF_STATE.partnersCustom,
      partnersCount: REPORTABLE.size,
      partnersVersion: REF_STATE.partnersVersion,
      lastFfiMatch: REF_STATE.lastFfiMatch
    };
  }

  function xmlEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function validateCrsXmlRecord(rec, opts) {
    rec = rec || {};
    opts = opts || {};
    var missing = [];
    var warnings = [];
    var isEnt = tuzelMi(rec.musteriTipi);
    var resCodes = [];
    (rec.slots || []).forEach(function (s) {
      var c = ulkeCoz(s.ulke);
      if (c && resCodes.indexOf(c) === -1) resCodes.push(c);
    });
    var acctNo = String(rec.musteriNo || opts.accountNumber || "").trim();
    var fullName = String(rec.fullName || "").trim();
    var firstTin = "";
    for (var i = 0; i < (rec.slots || []).length; i++) {
      if (String(rec.slots[i].tin || "").trim()) { firstTin = String(rec.slots[i].tin).trim(); break; }
    }
    var balNum = parseAmount(rec.bakiye);
    var balCur = currencyCode(rec.bakiyePara) || "USD";

    if (!acctNo) missing.push("AccountReport.AccountNumber");
    if (fullName.length < 2) missing.push("AccountHolder.Name");
    if (!resCodes.length) missing.push("AccountHolder.ResCountryCode");
    if (!firstTin) warnings.push("AccountHolder.TIN (eksik — geçerli neden kodu veya TIN gerekli)");
    if (!isEnt && !tarihCoz(rec.dateOfBirth)) warnings.push("Individual.BirthInfo.BirthDate");
    if (balNum == null) warnings.push("AccountReport.AccountBalance (0.00 varsayıldı)");
    if (!/^[A-Z]{3}$/.test(balCur)) missing.push("AccountBalance.@currCode");
    if (rec.isJointAccount === true) {
      var jc = Number(String(rec.jointHolderCount || "").trim());
      if (!Number.isInteger(jc) || jc < 2) missing.push("AccountReport.JointAccountNumber");
    }
    if (isEnt && rec.entityClassification === "passive_nfe") {
      var cps = parseControllingPersons(rec.controllingPersonsList);
      if (!cps.length) {
        if (!String(rec.controllingPersonRole || "").trim()) missing.push("ControllingPerson.CtrlgPersonType");
        var cpList = ulkeListesi(rec.controllingPersonCountries || "").codes;
        if (!cpList.length) missing.push("ControllingPerson.ResCountryCode");
      } else if (cps.some(function (c) { return !c.roleValid || !c.country; })) {
        missing.push("ControllingPerson.RoleOrCountry");
      }
    }
    return { ready: missing.length === 0, missingPaths: missing, warnings: warnings, resCodes: resCodes };
  }

  function buildCrsXmlV3(records, meta) {
    meta = meta || {};
    var list = Array.isArray(records) ? records : [];
    var fiName = String(meta.fiName || "Raporlayan Finansal Kurum A.S.").trim();
    var fiIn = String(meta.fiIn || "0000000000").trim();
    var txCountry = ulkeCoz(meta.transmittingCountry || "TR") || "TR";
    var rxCountry = ulkeCoz(meta.receivingCountry || "DE") || "DE";
    var year = String(meta.reportingYear || new Date().getFullYear());
    var ts = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    var msgRef = txCountry + year + "-" + fiIn.replace(/[^A-Za-z0-9]/g, "") + "-CRS3-001";

    var readyCount = 0;
    var issues = [];
    var acctXml = [];

    list.forEach(function (item, idx) {
      var rec = item && item.slots ? item : formToRecord(item || {});
      var check = validateCrsXmlRecord(rec, { accountNumber: item && item.accountNumber });
      if (check.ready) readyCount++;
      else issues.push({ index: idx + 1, name: rec.fullName || ("#" + (idx + 1)), missingPaths: check.missingPaths });

      var isEnt = tuzelMi(rec.musteriTipi);
      var docRef = msgRef + "-AR-" + String(idx + 1).padStart(4, "0");
      var acctNo = String(rec.musteriNo || (item && item.accountNumber) || ("ACCT-" + (idx + 1))).trim();
      var balNum = parseAmount(rec.bakiye);
      var balStr = balNum != null ? balNum.toFixed(2) : "0.00";
      var cur = currencyCode(rec.bakiyePara);
      if (!/^[A-Z]{3}$/.test(cur)) cur = "USD";
      var resList = check.resCodes.length ? check.resCodes : [txCountry];
      var firstTin = "";
      var firstTinCc = resList[0];
      for (var s = 0; s < (rec.slots || []).length; s++) {
        if (String(rec.slots[s].tin || "").trim()) {
          firstTin = String(rec.slots[s].tin).trim();
          firstTinCc = ulkeCoz(rec.slots[s].ulke) || firstTinCc;
          break;
        }
      }
      var nameParts = String(rec.fullName || "Isimsiz").trim().split(/\s+/);
      var firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : "NFN";
      var lastName = nameParts[nameParts.length - 1] || "Isimsiz";
      var dob = tarihCoz(rec.dateOfBirth);
      var dobStr = dob ? (String(Math.floor(dob / 10000)) + "-" + pad(Math.floor((dob % 10000) / 100)) + "-" + pad(dob % 100)) : "";

      var block = [];
      block.push("      <crs:AccountReport>");
      block.push("        <crs:DocSpec><stf:DocTypeIndic>OECD1</stf:DocTypeIndic><stf:DocRefId>" + xmlEsc(docRef) + "</stf:DocRefId></crs:DocSpec>");
      block.push("        <crs:AccountNumber>" + xmlEsc(acctNo) + "</crs:AccountNumber>");
      if (rec.productCategory === "emoney") {
        block.push("        <!-- CRS 2.0 SEMP/CBDC Account -->");
      } else if (rec.productCategory === "crypto_carf") {
        block.push("        <!-- OECD CARF Crypto-Asset / RCASP Account -->");
      }
      if (rec.isJointAccount === true) {
        var jc = Number(String(rec.jointHolderCount || "2").trim()) || 2;
        block.push("        <crs:JointAccount>true</crs:JointAccount>");
        block.push("        <crs:JointAccountNumber>" + xmlEsc(String(jc)) + "</crs:JointAccountNumber>");
      }
      block.push("        <crs:AccountHolder>");
      if (isEnt) {
        var holderType = rec.entityClassification === "passive_nfe" ? "CRS101" : "CRS103";
        block.push("          <crs:Organisation>");
        resList.forEach(function (rc) { block.push("            <crs:ResCountryCode>" + xmlEsc(rc) + "</crs:ResCountryCode>"); });
        if (firstTin) block.push('            <crs:IN issuedBy="' + xmlEsc(firstTinCc) + '">' + xmlEsc(firstTin) + "</crs:IN>");
        block.push("            <crs:Name>" + xmlEsc(rec.fullName || "Tuzel Musteri") + "</crs:Name>");
        block.push("          </crs:Organisation>");
        block.push("          <crs:AcctHolderType>" + holderType + "</crs:AcctHolderType>");
      } else {
        block.push("          <crs:Individual>");
        resList.forEach(function (rc) { block.push("            <crs:ResCountryCode>" + xmlEsc(rc) + "</crs:ResCountryCode>"); });
        if (firstTin) block.push('            <crs:TIN issuedBy="' + xmlEsc(firstTinCc) + '">' + xmlEsc(firstTin) + "</crs:TIN>");
        block.push("            <crs:Name><crs:FirstName>" + xmlEsc(firstName) + "</crs:FirstName><crs:LastName>" + xmlEsc(lastName) + "</crs:LastName></crs:Name>");
        if (dobStr) block.push("            <crs:BirthInfo><crs:BirthDate>" + xmlEsc(dobStr) + "</crs:BirthDate></crs:BirthInfo>");
        block.push("          </crs:Individual>");
      }
      block.push("        </crs:AccountHolder>");

      if (isEnt && rec.entityClassification === "passive_nfe") {
        var cpEntries = parseControllingPersons(rec.controllingPersonsList);
        if (cpEntries.length) {
          cpEntries.forEach(function (cp) {
            var cpParts = String(cp.name || "Kontrol EdenKisi").trim().split(/\s+/);
            var cpFirst = cpParts.length > 1 ? cpParts.slice(0, -1).join(" ") : "NFN";
            var cpLast = cpParts[cpParts.length - 1] || "EdenKisi";
            var cpCc = cp.country || resList[0];
            block.push("        <crs:ControllingPerson>");
            block.push("          <crs:Individual>");
            block.push("            <crs:ResCountryCode>" + xmlEsc(cpCc) + "</crs:ResCountryCode>");
            if (cp.tin) block.push('            <crs:TIN issuedBy="' + xmlEsc(cpCc) + '">' + xmlEsc(cp.tin) + "</crs:TIN>");
            block.push("            <crs:Name><crs:FirstName>" + xmlEsc(cpFirst) + "</crs:FirstName><crs:LastName>" + xmlEsc(cpLast) + "</crs:LastName></crs:Name>");
            var cpDob = tarihCoz(cp.dob);
            if (cpDob) block.push("            <crs:BirthInfo><crs:BirthDate>" + xmlEsc(String(Math.floor(cpDob / 10000)) + "-" + pad(Math.floor((cpDob % 10000) / 100)) + "-" + pad(cpDob % 100)) + "</crs:BirthDate></crs:BirthInfo>");
            block.push("          </crs:Individual>");
            block.push("          <crs:CtrlgPersonType>" + xmlEsc(cp.role || "CRS801") + "</crs:CtrlgPersonType>");
            block.push("        </crs:ControllingPerson>");
          });
        } else {
          var cpRole = String(rec.controllingPersonRole || "CRS801").trim().toUpperCase();
          var cpCodes = ulkeListesi(rec.controllingPersonCountries || "").codes;
          if (!cpCodes.length) cpCodes = [resList[0]];
          block.push("        <crs:ControllingPerson>");
          block.push("          <crs:Individual>");
          cpCodes.forEach(function (cc) { block.push("            <crs:ResCountryCode>" + xmlEsc(cc) + "</crs:ResCountryCode>"); });
          block.push("            <crs:Name><crs:FirstName>Kontrol</crs:FirstName><crs:LastName>EdenKisi</crs:LastName></crs:Name>");
          block.push("          </crs:Individual>");
          block.push("          <crs:CtrlgPersonType>" + xmlEsc(cpRole) + "</crs:CtrlgPersonType>");
          block.push("        </crs:ControllingPerson>");
        }
      }

      block.push('        <crs:AccountBalance currCode="' + xmlEsc(cur) + '">' + xmlEsc(balStr) + "</crs:AccountBalance>");
      block.push("      </crs:AccountReport>");
      acctXml.push(block.join("\n"));
    });

    var xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<crs:CRS_OECD version="3.0" xmlns:crs="urn:oecd:ties:crs:v3" xmlns:stf="urn:oecd:ties:crsstf:v5">',
      "  <crs:MessageSpec>",
      "    <crs:SendingCompanyIN>" + xmlEsc(fiIn) + "</crs:SendingCompanyIN>",
      "    <crs:TransmittingCountry>" + xmlEsc(txCountry) + "</crs:TransmittingCountry>",
      "    <crs:ReceivingCountry>" + xmlEsc(rxCountry) + "</crs:ReceivingCountry>",
      "    <crs:MessageType>CRS</crs:MessageType>",
      "    <crs:MessageRefId>" + xmlEsc(msgRef) + "</crs:MessageRefId>",
      "    <crs:MessageTypeIndic>CRS701</crs:MessageTypeIndic>",
      "    <crs:ReportingPeriod>" + xmlEsc(year) + "-12-31</crs:ReportingPeriod>",
      "    <crs:Timestamp>" + xmlEsc(ts) + "</crs:Timestamp>",
      "  </crs:MessageSpec>",
      "  <crs:CrsBody>",
      "    <crs:ReportingFI>",
      "      <crs:ResCountryCode>" + xmlEsc(txCountry) + "</crs:ResCountryCode>",
      '      <crs:IN issuedBy="' + xmlEsc(txCountry) + '">' + xmlEsc(fiIn) + "</crs:IN>",
      "      <crs:Name>" + xmlEsc(fiName) + "</crs:Name>",
      "      <crs:DocSpec><stf:DocTypeIndic>OECD1</stf:DocTypeIndic><stf:DocRefId>" + xmlEsc(msgRef + "-FI") + "</stf:DocRefId></crs:DocSpec>",
      "    </crs:ReportingFI>",
      "    <crs:ReportingGroup>",
      acctXml.join("\n"),
      "    </crs:ReportingGroup>",
      "  </crs:CrsBody>",
      "</crs:CRS_OECD>"
    ].join("\n");

    return {
      xml: xml,
      reportCount: list.length,
      readyCount: readyCount,
      notReadyCount: list.length - readyCount,
      issues: issues
    };
  }

  function validateCarfXmlRecord(rec) {
    rec = rec || {};
    var missing = [];
    var warnings = [];
    var isEnt = tuzelMi(rec.musteriTipi);
    var resCodes = [];
    (rec.slots || []).forEach(function (s) {
      var c = ulkeCoz(s.ulke);
      if (c && resCodes.indexOf(c) === -1) resCodes.push(c);
    });
    var fullName = String(rec.fullName || "").trim();
    var firstTin = "";
    for (var i = 0; i < (rec.slots || []).length; i++) {
      if (String(rec.slots[i].tin || "").trim()) { firstTin = String(rec.slots[i].tin).trim(); break; }
    }
    if (fullName.length < 2) missing.push("CryptoUser.Name");
    if (!resCodes.length) missing.push("CryptoUser.ResCountryCode");
    if (rec.signed === false) missing.push("CryptoUser.SelfCertificationSigned");
    if (!firstTin) warnings.push("CryptoUser.TIN (eksik — geçerli neden kodu veya TIN gerekli)");
    if (!isEnt && !tarihCoz(rec.dateOfBirth)) warnings.push("CryptoUser.Individual.BirthDate");
    if (isEnt && rec.entityClassification === "passive_nfe") {
      var cps = parseControllingPersons(rec.controllingPersonsList);
      var cpCodes = ulkeListesi(rec.controllingPersonCountries || "").codes;
      if (!cps.length && !cpCodes.length) missing.push("CryptoUser.ControllingPerson");
    }
    return { ready: missing.length === 0, missingPaths: missing, warnings: warnings, resCodes: resCodes };
  }

  function buildCarfXmlV2(records, meta) {
    meta = meta || {};
    var list = Array.isArray(records) ? records : [];
    var rcaspName = String(meta.fiName || "Raporlayan KVHS A.S.").trim();
    var rcaspIn = String(meta.fiIn || "0000000000").trim();
    var txCountry = ulkeCoz(meta.transmittingCountry || "TR") || "TR";
    var rxCountry = ulkeCoz(meta.receivingCountry || "DE") || "DE";
    var year = String(meta.reportingYear || new Date().getFullYear());
    var ts = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    var msgRef = txCountry + year + "-" + rcaspIn.replace(/[^A-Za-z0-9]/g, "") + "-CARF2-001";

    var readyCount = 0;
    var issues = [];
    var userBlocks = [];

    list.forEach(function (item, idx) {
      var rec = item && item.slots ? item : formToRecord(item || {});
      var check = validateCarfXmlRecord(rec);
      if (check.ready) readyCount++;
      else issues.push({ index: idx + 1, name: rec.fullName || ("#" + (idx + 1)), missingPaths: check.missingPaths });

      var isEnt = tuzelMi(rec.musteriTipi);
      var docRef = msgRef + "-CU-" + String(idx + 1).padStart(4, "0");
      var resList = check.resCodes.length ? check.resCodes : [txCountry];
      var firstTin = "";
      var firstTinCc = resList[0];
      for (var s = 0; s < (rec.slots || []).length; s++) {
        if (String(rec.slots[s].tin || "").trim()) {
          firstTin = String(rec.slots[s].tin).trim();
          firstTinCc = ulkeCoz(rec.slots[s].ulke) || firstTinCc;
          break;
        }
      }
      var balNum = parseAmount(rec.bakiye);
      var balStr = balNum != null ? balNum.toFixed(2) : "0.00";
      var cur = currencyCode(rec.bakiyePara);
      if (!/^[A-Z]{3}$/.test(cur)) cur = "USD";
      var nameParts = String(rec.fullName || "Isimsiz").trim().split(/\s+/);
      var firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : "NFN";
      var lastName = nameParts[nameParts.length - 1] || "Isimsiz";
      var dob = tarihCoz(rec.dateOfBirth);
      var dobStr = dob ? (String(Math.floor(dob / 10000)) + "-" + pad(Math.floor((dob % 10000) / 100)) + "-" + pad(dob % 100)) : "";

      var b = [];
      b.push("      <carf:CARFReport>");
      b.push("        <carf:DocSpec><stf:DocTypeIndic>OECD1</stf:DocTypeIndic><stf:DocRefId>" + xmlEsc(docRef) + "</stf:DocRefId></carf:DocSpec>");
      b.push("        <carf:CryptoUser>");
      if (isEnt) {
        b.push("          <carf:Entity>");
        resList.forEach(function (rc) { b.push("            <carf:ResCountryCode>" + xmlEsc(rc) + "</carf:ResCountryCode>"); });
        if (firstTin) b.push('            <carf:IN issuedBy="' + xmlEsc(firstTinCc) + '">' + xmlEsc(firstTin) + "</carf:IN>");
        b.push("            <carf:Name>" + xmlEsc(rec.fullName || "Tuzel Kullanici") + "</carf:Name>");
        b.push("          </carf:Entity>");
      } else {
        b.push("          <carf:Individual>");
        resList.forEach(function (rc) { b.push("            <carf:ResCountryCode>" + xmlEsc(rc) + "</carf:ResCountryCode>"); });
        if (firstTin) b.push('            <carf:TIN issuedBy="' + xmlEsc(firstTinCc) + '">' + xmlEsc(firstTin) + "</carf:TIN>");
        b.push("            <carf:Name><carf:FirstName>" + xmlEsc(firstName) + "</carf:FirstName><carf:LastName>" + xmlEsc(lastName) + "</carf:LastName></carf:Name>");
        if (dobStr) b.push("            <carf:BirthInfo><carf:BirthDate>" + xmlEsc(dobStr) + "</carf:BirthDate></carf:BirthInfo>");
        b.push("          </carf:Individual>");
      }
      if (isEnt && rec.entityClassification === "passive_nfe") {
        var cps = parseControllingPersons(rec.controllingPersonsList);
        cps.forEach(function (cp) {
          var cpParts = String(cp.name || "Kontrol EdenKisi").trim().split(/\s+/);
          var cpF = cpParts.length > 1 ? cpParts.slice(0, -1).join(" ") : "NFN";
          var cpL = cpParts[cpParts.length - 1] || "EdenKisi";
          var cpCc = cp.country || resList[0];
          b.push("          <carf:ControllingPerson>");
          b.push("            <carf:Individual>");
          b.push("              <carf:ResCountryCode>" + xmlEsc(cpCc) + "</carf:ResCountryCode>");
          if (cp.tin) b.push('              <carf:TIN issuedBy="' + xmlEsc(cpCc) + '">' + xmlEsc(cp.tin) + "</carf:TIN>");
          b.push("              <carf:Name><carf:FirstName>" + xmlEsc(cpF) + "</carf:FirstName><carf:LastName>" + xmlEsc(cpL) + "</carf:LastName></carf:Name>");
          b.push("            </carf:Individual>");
          b.push("            <carf:CtrlgPersonType>" + xmlEsc(cp.role || "CRS801") + "</carf:CtrlgPersonType>");
          b.push("          </carf:ControllingPerson>");
        });
      }
      b.push("        </carf:CryptoUser>");
      b.push("        <carf:RelevantTransactions>");
      b.push("          <carf:TransactionSummary>");
      b.push("            <carf:AssetCategory>" + xmlEsc(rec.productCategory === "emoney" ? "CARF_EMONEY" : "CARF_CRYPTO") + "</carf:AssetCategory>");
      b.push('            <carf:AggregateFairMarketValue currCode="' + xmlEsc(cur) + '">' + xmlEsc(balStr) + "</carf:AggregateFairMarketValue>");
      b.push("          </carf:TransactionSummary>");
      b.push("        </carf:RelevantTransactions>");
      b.push("      </carf:CARFReport>");
      userBlocks.push(b.join("\n"));
    });

    var xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<carf:CARF_OECD version="2.0" xmlns:carf="urn:oecd:ties:carf:v2" xmlns:stf="urn:oecd:ties:carfstf:v5">',
      "  <carf:MessageSpec>",
      "    <carf:SendingCompanyIN>" + xmlEsc(rcaspIn) + "</carf:SendingCompanyIN>",
      "    <carf:TransmittingCountry>" + xmlEsc(txCountry) + "</carf:TransmittingCountry>",
      "    <carf:ReceivingCountry>" + xmlEsc(rxCountry) + "</carf:ReceivingCountry>",
      "    <carf:MessageType>CARF</carf:MessageType>",
      "    <carf:MessageRefId>" + xmlEsc(msgRef) + "</carf:MessageRefId>",
      "    <carf:MessageTypeIndic>CARF701</carf:MessageTypeIndic>",
      "    <carf:ReportingPeriod>" + xmlEsc(year) + "-12-31</carf:ReportingPeriod>",
      "    <carf:Timestamp>" + xmlEsc(ts) + "</carf:Timestamp>",
      "  </carf:MessageSpec>",
      "  <carf:CARFBody>",
      "    <carf:ReportingRCASP>",
      "      <carf:ResCountryCode>" + xmlEsc(txCountry) + "</carf:ResCountryCode>",
      '      <carf:IN issuedBy="' + xmlEsc(txCountry) + '">' + xmlEsc(rcaspIn) + "</carf:IN>",
      "      <carf:Name>" + xmlEsc(rcaspName) + "</carf:Name>",
      "      <carf:DocSpec><stf:DocTypeIndic>OECD1</stf:DocTypeIndic><stf:DocRefId>" + xmlEsc(msgRef + "-RCASP") + "</stf:DocRefId></carf:DocSpec>",
      "    </carf:ReportingRCASP>",
      "    <carf:ReportingGroup>",
      userBlocks.join("\n"),
      "    </carf:ReportingGroup>",
      "  </carf:CARFBody>",
      "</carf:CARF_OECD>"
    ].join("\n");

    return {
      xml: xml,
      reportCount: list.length,
      readyCount: readyCount,
      notReadyCount: list.length - readyCount,
      issues: issues
    };
  }

  function validateFatcaXmlRecord(rec, opts) {
    rec = rec || {};
    opts = opts || {};
    var missing = [];
    var warnings = [];
    var isEnt = tuzelMi(rec.musteriTipi);
    var acctNo = String(rec.musteriNo || opts.accountNumber || "").trim();
    var fullName = String(rec.fullName || "").trim();
    var usTin = "";
    (rec.slots || []).forEach(function (s) {
      if (!usTin && s && s.tin && usTinTur(s.tin)) usTin = String(s.tin).trim();
    });
    var giinVal = String(opts.fiGiin || rec.giin || "").trim().toUpperCase();
    if (!acctNo) missing.push("AccountReport.AccountNumber");
    if (fullName.length < 2) missing.push("AccountHolder.Name");
    if (giinVal && !GIIN_RE.test(giinVal)) missing.push("ReportingFI.TIN(GIIN)");
    if (!usTin) warnings.push("AccountHolder.US_TIN (9xA/SSN/EIN veya IRS Notice 2023-11 kodu gerekir)");
    if (!isEnt && !tarihCoz(rec.dateOfBirth)) warnings.push("Individual.BirthInfo.BirthDate");
    return { ready: missing.length === 0, missingPaths: missing, warnings: warnings, usTin: usTin };
  }

  function buildFatcaXmlV2(records, meta) {
    meta = meta || {};
    var list = Array.isArray(records) ? records : [];
    var fiName = String(meta.fiName || "Raporlayan Finansal Kurum A.S.").trim();
    var fiGiin = String(meta.fiGiin || meta.fiIn || "000000.00000.LE.792").trim().toUpperCase();
    var txCountry = ulkeCoz(meta.transmittingCountry || "TR") || "TR";
    var year = String(meta.reportingYear || new Date().getFullYear());
    var ts = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    var msgRef = txCountry + year + "-" + fiGiin.replace(/[^A-Za-z0-9]/g, "") + "-FATCA2-001";

    var readyCount = 0;
    var issues = [];
    var acctBlocks = [];

    list.forEach(function (item, idx) {
      var rec = item && item.slots ? item : formToRecord(item || {});
      var check = validateFatcaXmlRecord(rec, { accountNumber: item && item.accountNumber, fiGiin: fiGiin });
      if (check.ready) readyCount++;
      else issues.push({ index: idx + 1, name: rec.fullName || ("#" + (idx + 1)), missingPaths: check.missingPaths });

      var isEnt = tuzelMi(rec.musteriTipi);
      var docRef = msgRef + "-AR-" + String(idx + 1).padStart(4, "0");
      var acctNo = String(rec.musteriNo || (item && item.accountNumber) || ("FATCA-" + (idx + 1))).trim();
      var balNum = parseAmount(rec.bakiye);
      var balCur = currencyCode(rec.bakiyePara) || "USD";
      var usdBal = balNum != null ? convertToUsd(balNum, balCur) : null;
      var outBal = usdBal != null ? usdBal.toFixed(2) : (balNum != null ? balNum.toFixed(2) : "0.00");
      var outCur = usdBal != null ? "USD" : (/^[A-Z]{3}$/.test(balCur) ? balCur : "USD");
      var nameParts = String(rec.fullName || "Isimsiz").trim().split(/\s+/);
      var firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : "NFN";
      var lastName = nameParts[nameParts.length - 1] || "Isimsiz";
      var dob = tarihCoz(rec.dateOfBirth);
      var dobStr = dob ? (String(Math.floor(dob / 10000)) + "-" + pad(Math.floor((dob % 10000) / 100)) + "-" + pad(dob % 100)) : "";
      var tinVal = check.usTin || "222222222";

      var b = [];
      b.push("      <ftc:AccountReport>");
      b.push("        <ftc:DocSpec><stf:DocTypeIndic>FATCA1</stf:DocTypeIndic><stf:DocRefId>" + xmlEsc(docRef) + "</stf:DocRefId></ftc:DocSpec>");
      b.push("        <ftc:AccountNumber>" + xmlEsc(acctNo) + "</ftc:AccountNumber>");
      b.push("        <ftc:AccountHolder>");
      if (isEnt) {
        var fType = rec.entityClassification === "passive_nfe" ? "FATCA102" : "FATCA104";
        b.push("          <ftc:Organisation>");
        b.push("            <ftc:ResCountryCode>" + xmlEsc(txCountry) + "</ftc:ResCountryCode>");
        b.push('            <ftc:TIN issuedBy="US">' + xmlEsc(tinVal) + "</ftc:TIN>");
        b.push("            <ftc:Name>" + xmlEsc(rec.fullName || "Tuzel Musteri") + "</ftc:Name>");
        b.push("          </ftc:Organisation>");
        b.push("          <ftc:AcctHolderType>" + fType + "</ftc:AcctHolderType>");
      } else {
        b.push("          <ftc:Individual>");
        b.push("            <ftc:ResCountryCode>US</ftc:ResCountryCode>");
        b.push('            <ftc:TIN issuedBy="US">' + xmlEsc(tinVal) + "</ftc:TIN>");
        b.push("            <ftc:Name><ftc:FirstName>" + xmlEsc(firstName) + "</ftc:FirstName><ftc:LastName>" + xmlEsc(lastName) + "</ftc:LastName></ftc:Name>");
        if (dobStr) b.push("            <ftc:BirthInfo><ftc:BirthDate>" + xmlEsc(dobStr) + "</ftc:BirthDate></ftc:BirthInfo>");
        b.push("          </ftc:Individual>");
      }
      b.push("        </ftc:AccountHolder>");
      if (isEnt && rec.entityClassification === "passive_nfe") {
        var owners = parseControllingPersons(rec.controllingPersonsList);
        owners.forEach(function (cp) {
          var cpParts = String(cp.name || "Substantial Owner").trim().split(/\s+/);
          var cpF = cpParts.length > 1 ? cpParts.slice(0, -1).join(" ") : "NFN";
          var cpL = cpParts[cpParts.length - 1] || "Owner";
          b.push("        <ftc:SubstantialOwner>");
          b.push("          <ftc:Individual>");
          b.push("            <ftc:ResCountryCode>" + xmlEsc(cp.country || "US") + "</ftc:ResCountryCode>");
          if (cp.tin) b.push('            <ftc:TIN issuedBy="' + xmlEsc(cp.country || "US") + '">' + xmlEsc(cp.tin) + "</ftc:TIN>");
          b.push("            <ftc:Name><ftc:FirstName>" + xmlEsc(cpF) + "</ftc:FirstName><ftc:LastName>" + xmlEsc(cpL) + "</ftc:LastName></ftc:Name>");
          b.push("          </ftc:Individual>");
          b.push("        </ftc:SubstantialOwner>");
        });
      }
      b.push('        <ftc:AccountBalance currCode="' + xmlEsc(outCur) + '">' + xmlEsc(outBal) + "</ftc:AccountBalance>");
      b.push("      </ftc:AccountReport>");
      acctBlocks.push(b.join("\n"));
    });

    var xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<ftc:FATCA_OECD version="2.0" xmlns:ftc="urn:oecd:ties:fatca:v2" xmlns:stf="urn:oecd:ties:stffatcatypes:v2">',
      "  <ftc:MessageSpec>",
      "    <ftc:SendingCompanyIN>" + xmlEsc(fiGiin) + "</ftc:SendingCompanyIN>",
      "    <ftc:TransmittingCountry>" + xmlEsc(txCountry) + "</ftc:TransmittingCountry>",
      "    <ftc:ReceivingCountry>US</ftc:ReceivingCountry>",
      "    <ftc:MessageType>FATCA</ftc:MessageType>",
      "    <ftc:MessageRefId>" + xmlEsc(msgRef) + "</ftc:MessageRefId>",
      "    <ftc:ReportingPeriod>" + xmlEsc(year) + "-12-31</ftc:ReportingPeriod>",
      "    <ftc:Timestamp>" + xmlEsc(ts) + "</ftc:Timestamp>",
      "  </ftc:MessageSpec>",
      "  <ftc:FATCA>",
      "    <ftc:ReportingFI>",
      "      <ftc:ResCountryCode>" + xmlEsc(txCountry) + "</ftc:ResCountryCode>",
      '      <ftc:TIN issuedBy="US">' + xmlEsc(fiGiin) + "</ftc:TIN>",
      "      <ftc:Name>" + xmlEsc(fiName) + "</ftc:Name>",
      "      <ftc:DocSpec><stf:DocTypeIndic>FATCA1</stf:DocTypeIndic><stf:DocRefId>" + xmlEsc(msgRef + "-FI") + "</ftc:DocRefId></ftc:DocSpec>",
      "    </ftc:ReportingFI>",
      "    <ftc:ReportingGroup>",
      acctBlocks.join("\n"),
      "    </ftc:ReportingGroup>",
      "  </ftc:FATCA>",
      "</ftc:FATCA_OECD>"
    ].join("\n");

    return {
      xml: xml,
      reportCount: list.length,
      readyCount: readyCount,
      notReadyCount: list.length - readyCount,
      issues: issues
    };
  }

  function exportAuditLedgerCsv(entries) {
    var header = ["kayit_no", "zaman_utc", "vaka_ref", "karar", "en_yuksek_onem", "skor", "tetiklenen_kurallar", "cure_durum"];
    var lines = [header.join(";")];
    (entries || []).forEach(function (e, idx) {
      lines.push([
        idx + 1,
        e.timestamp || "",
        e.caseRef || "",
        e.verdict || "",
        e.highest || "-",
        e.score != null ? e.score : 0,
        Array.isArray(e.ruleIds) ? e.ruleIds.join(", ") : String(e.ruleIds || ""),
        e.cureStatus || "-"
      ].map(csvCell).join(";"));
    });
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  var TIN_HINTS = {
    TR: "11 hane TCKN (ilk hane 0 olamaz, kontrol haneli) veya 10 hane VKN (kontrol haneli).",
    US: "SSN xxx-xx-xxxx, ITIN 9xx-xx-xxxx veya EIN xx-xxxxxxx.",
    DE: "11 hane IdNr (ilk hane 0 olamaz, ISO 7064 kontrol hanesi).",
    NL: "9 hane BSN (11-kontrolü).",
    GB: "10 hane UTR veya NINO (iki harf, altı rakam, A–D).",
    FR: "13 hane, ilk hane 0–3.",
    AZ: "10 hane VÖEN (son hane 1 veya 2) veya 7 karakter PIN.",
    RU: "10 hane (tüzel) veya 12 hane (gerçek) INN.",
    UA: "10 hane RNOKPP veya 8 hane EDRPOU."
  };
  function getTinFormatGuide(code) {
    var c = ulkeCoz(code) || String(code || "").trim().toUpperCase();
    if (has(TIN_HINTS, c)) return { country: c, known: true, formatInfo: TIN_HINTS[c] };
    var lib = tinRules();
    if (lib && lib.COUNTRY_TABLE) {
      var hit = lib.COUNTRY_TABLE.filter(function (x) { return x.code === c; })[0];
      if (hit) return { country: c, known: true, formatInfo: hit.formatInfo || (c + " biçimi tabloda var.") };
    }
    return { country: c, known: false, formatInfo: "Bu ülke için özel biçim yok. 4–20 harf veya rakam genel kontrolü uygulanır." };
  }

  function sanitizePlainObj(val) {
    if (Array.isArray(val)) return val.map(sanitizePlainObj);
    if (val && typeof val === "object") {
      var out = {};
      Object.keys(val).sort().forEach(function (k) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") return;
        out[k] = sanitizePlainObj(val[k]);
      });
      return out;
    }
    return val;
  }

  function canonicalJson(val) {
    return JSON.stringify(sanitizePlainObj(val));
  }

  function buildCaseBundle(formState, evaluation, meta) {
    meta = meta || {};
    var payload = {
      schema: "fatca-crs-case-v1",
      toolVersion: "3.2",
      exportedAt: meta.exportedAt || new Date().toISOString().slice(0, 19) + "Z",
      reviewerNote: String(meta.reviewerNote || "").slice(0, 500),
      fxRates: getFxRates().rates,
      form: sanitizePlainObj(formState || {}),
      summary: evaluation ? {
        verdict: evaluation.verdict && evaluation.verdict.code || "",
        highest: evaluation.highest || "-",
        score: evaluation.score || 0,
        ruleIds: (evaluation.findings || []).map(function (f) { return f.id; }),
        cureTracker: evaluation.cureTracker || null
      } : null
    };
    return {
      payload: payload,
      canonicalPayload: canonicalJson(payload)
    };
  }

  function parseCaseBundle(jsonText) {
    var parsed;
    try {
      parsed = JSON.parse(String(jsonText || ""));
    } catch (e) {
      return { ok: false, error: "Geçersiz JSON biçimi." };
    }
    if (!parsed || typeof parsed !== "object" || !parsed.payload || parsed.payload.schema !== "fatca-crs-case-v1") {
      return { ok: false, error: "Beklenen vaka şeması (fatca-crs-case-v1) bulunamadı." };
    }
    var cleanPayload = sanitizePlainObj(parsed.payload);
    var declaredHash = typeof parsed.sha256 === "string" ? parsed.sha256.trim().toLowerCase() : "";
    return {
      ok: true,
      payload: cleanPayload,
      canonicalPayload: canonicalJson(cleanPayload),
      declaredHash: declaredHash
    };
  }

  function buildCustomerNotice(rec, evaluation, lang) {
    rec = rec || {};
    evaluation = evaluation || {};
    var isEn = lang === "en";
    var docs = evaluation.docs || [];
    var ct = evaluation.cureTracker || null;
    var verdict = evaluation.verdict || {};
    var lines = [];
    if (isEn) {
      lines.push("Subject: FATCA / CRS Self-Certification Document Request");
      lines.push("");
      lines.push("Dear Account Holder,");
      lines.push("");
      if (!docs.length && verdict.code === "ok") {
        lines.push("Your FATCA / CRS self-certification pre-check is complete and no additional documents are currently required.");
      } else {
        lines.push("During our FATCA / CRS / CARF reasonableness pre-check, items requiring supporting documentation were identified.");
        if (ct && ct.active) {
          lines.push("Cure window: 90 calendar days (Deadline: " + (ct.deadlineDate || "-") + ", remaining: " + ct.daysRemaining + " day(s), status: " + ct.state + ").");
        }
        if (docs.length) {
          lines.push("");
          lines.push("Requested Documents:");
          docs.forEach(function (d, idx) {
            lines.push((idx + 1) + ". [" + d.id + "] " + (d.docEn || d.doc));
          });
        }
        lines.push("");
        lines.push("Please submit the signed documentation through our secure branch or digital channel. Note: do not send sensitive tax numbers via unencrypted email.");
      }
      lines.push("");
      lines.push("Compliance & Tax Reporting Unit (Draft — Review before sending)");
    } else {
      lines.push("Konu: FATCA / CRS Öz Beyan Belge Tamamlama Talebi");
      lines.push("");
      lines.push("Sayın Müşterimiz,");
      lines.push("");
      if (!docs.length && verdict.code === "ok") {
        lines.push("FATCA / CRS öz beyan ön kontrolünüz tamamlanmıştır; bu aşamada ek belge talebi bulunmamaktadır.");
      } else {
        lines.push("FATCA / CRS / CARF makullük ön kontrolü kapsamında beyanınızı destekleyen aşağıdaki belgelerin iletilmesi gerekmektedir.");
        if (ct && ct.active) {
          lines.push("90 Günlük Belge Tamamlama (Cure) Süresi: Son tarih " + (ct.deadlineDate || "-") + " (Kalan: " + ct.daysRemaining + " gün · Durum: " + ct.state + ").");
        }
        if (docs.length) {
          lines.push("");
          lines.push("Talep Edilen Belgeler:");
          docs.forEach(function (d, idx) {
            lines.push((idx + 1) + ". [" + d.id + "] " + d.doc);
          });
        }
        lines.push("");
        lines.push("İmzalı belgelerinizi şubeniz veya güvenli dijital kanallarımız üzerinden iletmenizi rica ederiz. (Güvenlik notu: şifresiz e-posta ile vergi kimlik numarası paylaşmayınız.)");
      }
      lines.push("");
      lines.push("Uyum ve Vergi Raporlama Birimi (Taslak — Gönderim öncesi uzman onayı gerekir)");
    }
    return {
      lang: isEn ? "en" : "tr",
      docCount: docs.length,
      cureActive: !!(ct && ct.active),
      text: lines.join("\n")
    };
  }

  function summarizeBatchMetrics(summary) {
    summary = summary || {};
    var results = summary.results || [];
    var total = results.length;
    var counts = summary.counts || { ok: 0, man: 0, bad: 0, entity: 0 };
    var ruleFreq = Object.create(null);
    var cureActive = 0;
    var cureUrgent = 0;
    var cureOverdue = 0;
    results.forEach(function (r) {
      (r.ruleIds || []).forEach(function (id) {
        if (id === "__proto__" || id === "constructor" || id === "prototype") return;
        ruleFreq[id] = (ruleFreq[id] || 0) + 1;
      });
      var ct = r.cureTracker;
      if (ct && ct.active) {
        cureActive++;
        if (ct.state === "URGENT") cureUrgent++;
        if (ct.state === "OVERDUE") cureOverdue++;
      }
    });
    var topRules = Object.keys(ruleFreq).map(function (id) {
      return { id: id, count: ruleFreq[id] };
    }).sort(function (a, b) {
      return b.count - a.count || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    }).slice(0, 5);

    var aggs = summary.aggregations || [];
    var aggHighValueCount = aggs.filter(function (a) { return a.thresholdFlag === "HIGH_VALUE_1M"; }).length;
    var aggTotalUsd = Math.round(aggs.reduce(function (acc, a) { return acc + (a.totalUsd || 0); }, 0) * 100) / 100;

    return {
      total: total,
      okPct: total ? Math.round(((counts.ok || 0) / total) * 100) : 0,
      manPct: total ? Math.round((((counts.man || 0) + (counts.entity || 0)) / total) * 100) : 0,
      badPct: total ? Math.round(((counts.bad || 0) / total) * 100) : 0,
      cureActive: cureActive,
      cureUrgent: cureUrgent,
      cureOverdue: cureOverdue,
      topRules: topRules,
      aggCustomerCount: aggs.length,
      aggHighValueCount: aggHighValueCount,
      aggTotalUsd: aggTotalUsd
    };
  }

  function computeReportingRouting(rec, evaluation) {
    rec = rec || {};
    evaluation = evaluation || {};
    var findings = evaluation.findings || [];
    var ids = findings.map(function (f) { return f.id; });
    var ct = evaluation.cureTracker || null;
    var isEnt = tuzelMi(rec.musteriTipi);

    var resCodes = [];
    (rec.slots || []).forEach(function (s) {
      var c = ulkeCoz(s && s.ulke);
      if (c && resCodes.indexOf(c) === -1) resCodes.push(c);
    });
    var cpCountries = [];
    if (isEnt && rec.entityClassification === "passive_nfe") {
      ulkeListesi(rec.controllingPersonCountries || "").codes.forEach(function (c) {
        if (cpCountries.indexOf(c) === -1) cpCountries.push(c);
      });
      parseControllingPersons(rec.controllingPersonsList).forEach(function (cp) {
        if (cp.country && cpCountries.indexOf(cp.country) === -1) cpCountries.push(cp.country);
      });
    }
    var allRes = uniq(resCodes.concat(cpCountries));

    var usDeclared = rec.usPersonDeclared === true || ids.indexOf("F09") !== -1 || ids.indexOf("F12") !== -1;
    var hasUsIndicia = ids.some(function (id) { return /^F0[1-7]$|^F11$/.test(id); });
    var fatcaStatus = usDeclared
      ? "REPORTABLE_US"
      : (hasUsIndicia ? ((ct && ct.active && ct.state === "OVERDUE") ? "REPORTABLE_US_OVERDUE" : "CURE_REQUIRED") : "NON_US");

    var crsReportable = allRes.filter(function (c) { return c !== "TR" && c !== "US" && REPORTABLE.has(c); }).sort();
    var crsNonPartner = allRes.filter(function (c) { return c !== "TR" && c !== "US" && !REPORTABLE.has(c); }).sort();
    var carfInScope = rec.productCategory === "crypto_carf" || rec.productCategory === "emoney";

    var verdictCode = evaluation.verdict && evaluation.verdict.code || "ok";
    var actionStatus = verdictCode === "bad"
      ? (ct && ct.active ? "CURE_90D" : "BLOCK_OR_ESCALATE")
      : (fatcaStatus === "REPORTABLE_US" || crsReportable.length > 0 || carfInScope ? "REPORT_READY" : "NO_REPORT");

    return {
      fatcaStatus: fatcaStatus,
      crsReportable: crsReportable,
      crsNonPartner: crsNonPartner,
      carfStatus: carfInScope ? (crsReportable.length || fatcaStatus === "REPORTABLE_US" ? "IN_SCOPE_REPORTABLE" : "IN_SCOPE_MONITOR") : "OUT_OF_SCOPE",
      actionStatus: actionStatus
    };
  }

  function diffCaseStates(baseForm, currentForm) {
    baseForm = baseForm || {};
    currentForm = currentForm || {};
    var keys = uniq(Object.keys(baseForm).concat(Object.keys(currentForm))).sort();
    var sensitiveRe = /tin|giin/i;
    var diffs = [];
    keys.forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      if (k === "batchCsv" || k === "liveEval" || k === "ffiCsvFile" || k === "crsPartnersFile" || k === "importCaseFile") return;
      var a = baseForm[k] == null ? "" : String(baseForm[k]);
      var b = currentForm[k] == null ? "" : String(currentForm[k]);
      if (a === b) return;
      var mask = sensitiveRe.test(k);
      diffs.push({
        field: k,
        before: mask ? (a ? "***" : "") : a.slice(0, 60),
        after: mask ? (b ? "***" : "") : b.slice(0, 60)
      });
    });
    return diffs;
  }

  function buildAuditMarkdown(rec, evaluation, routing) {
    rec = rec || {};
    evaluation = evaluation || {};
    routing = routing || computeReportingRouting(rec, evaluation);
    var v = evaluation.verdict || {};
    var ct = evaluation.cureTracker || null;
    var lines = [];
    lines.push("## FATCA / CRS 2.0 & CARF Ön Kontrol Raporu (v6.0)");
    lines.push("");
    lines.push("- **Karar:** " + (v.label || "-") + " · **En Yüksek Önem:** " + (evaluation.highest || "-") + " · **Skor:** " + (evaluation.score || 0) + "/100");
    lines.push("- **Yönlendirme:** FATCA `" + routing.fatcaStatus + "` · CRS Raporlanabilir: `" + (routing.crsReportable.join(", ") || "Yok") + "` · CARF `" + routing.carfStatus + "` · Aksiyon: `" + routing.actionStatus + "`");
    if (ct && ct.active) {
      lines.push("- **90 Günlük Cure:** `" + ct.state + "` (Kalan: " + ct.daysRemaining + " gün · Son Tarih: " + (ct.deadlineDate || "-") + " · Kurallar: " + ct.triggerIds.join(", ") + ")");
    }
    lines.push("");
    var findings = evaluation.findings || [];
    if (findings.length) {
      lines.push("### Bulgular (" + findings.length + ")");
      lines.push("| Kural | Önem | Özet |");
      lines.push("|---|---|---|");
      findings.forEach(function (f) {
        lines.push("| `" + f.id + "` | " + f.severity + " | " + String(f.msg || "").replace(/\|/g, "/") + " |");
      });
      lines.push("");
    }
    var docs = evaluation.docs || [];
    if (docs.length) {
      lines.push("### İstenecek Belgeler (" + docs.length + ")");
      docs.forEach(function (d) {
        lines.push("- **" + d.id + ":** " + d.doc);
      });
      lines.push("");
    }
    lines.push("_Not: Bu rapor karar destek amaçlıdır; ham TIN ve kimlik numarası içermez._");
    return lines.join("\n");
  }

  return {
    RULES: RULES,
    KAYNAK: KAYNAK,
    STD: STD,
    MAX_CSV_BYTES: MAX_CSV_BYTES,
    MAX_CSV_ROWS: MAX_CSV_ROWS,
    evaluate: evaluate,
    evaluateRow: evaluateRow,
    checkForm: checkForm,
    formToRecord: formToRecord,
    rowToRecord: rowToRecord,
    screenCsv: screenCsv,
    exportBatchCsv: exportBatchCsv,
    excelSafe: excelSafe,
    csvCell: csvCell,
    parseCsv: parseCsv,
    isBlankRecord: isBlankRecord,
    setReportableList: setReportableList,
    getReportableList: getReportableList,
    loadIrsFfiCsv: loadIrsFfiCsv,
    loadCustomCrsPartners: loadCustomCrsPartners,
    clearReferencePacks: clearReferencePacks,
    getReferenceStatus: getReferenceStatus,
    xmlEsc: xmlEsc,
    validateCrsXmlRecord: validateCrsXmlRecord,
    buildCrsXmlV3: buildCrsXmlV3,
    parseControllingPersons: parseControllingPersons,
    validateCarfXmlRecord: validateCarfXmlRecord,
    buildCarfXmlV2: buildCarfXmlV2,
    validateFatcaXmlRecord: validateFatcaXmlRecord,
    buildFatcaXmlV2: buildFatcaXmlV2,
    exportAuditLedgerCsv: exportAuditLedgerCsv,
    computeCureTracker: computeCureTracker,
    setFxRates: setFxRates,
    clearFxRates: clearFxRates,
    getFxRates: getFxRates,
    convertToUsd: convertToUsd,
    canonicalJson: canonicalJson,
    buildCaseBundle: buildCaseBundle,
    parseCaseBundle: parseCaseBundle,
    buildCustomerNotice: buildCustomerNotice,
    summarizeBatchMetrics: summarizeBatchMetrics,
    computeReportingRouting: computeReportingRouting,
    diffCaseStates: diffCaseStates,
    buildAuditMarkdown: buildAuditMarkdown,
    getTinFormatGuide: getTinFormatGuide,
    ulkeCoz: ulkeCoz,
    telefonUlkeleri: telefonUlkeleri,
    tcknGecerli: tcknGecerli,
    vknGecerli: vknGecerli,
    deTinGecerli: deTinGecerli,
    nlTinGecerli: nlTinGecerli,
    gbTinGecerli: gbTinGecerli,
    frTinGecerli: frTinGecerli,
    azTinGecerli: azTinGecerli,
    ruTinGecerli: ruTinGecerli,
    uaTinGecerli: uaTinGecerli,
    usTinTur: usTinTur,
    tinDogrula: tinDogrula,
    tinYerTutucu: tinYerTutucu,
    NANP: NANP,
    CBI: CBI
  };
});
