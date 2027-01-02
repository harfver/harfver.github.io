# Harf Ver

5×5 kutucuğa harf yerleştirip satır ve sütunlarda kelime kurduğun kelime oyunu. Tek başına (harfleri bilgisayar verir) ya da arkadaşlarınla internet üzerinden, oda koduyla oynanır.

## Nasıl oynanır?
- Sırası gelen oyuncu bir harf seçer, herkes o harfi kendi tablosunda boş bir kutuya koyar.
- İlk harfi kimin vereceği rastgele seçilir; sıra listedeki sırayla döner. Her yeni oyunda bir sonraki kişi başlar.
- Oda oyununda herkes **Ara ver**e basabilir; süre herkes için durur. Oyunu ara veren kişi ya da oda sahibi devam ettirir.
- Bir oyuncunun bağlantısı koparsa oyun kendiliğinden durur. Oyuncu dönünce kendiliğinden devam eder; oda sahibi isterse onu beklemeden devam ettirebilir (o zaman harfi oyun seçer, harfleri ilk boş kutuya konur). Oyuncu aynı kodla ya da ana ekrandaki **Oyuna dön** ile kaldığı yerden devam eder.
- Oda sahibi çıkarsa ya da bağlantısı koparsa oyun bitmez: sıradaki oyuncu kendiliğinden oda sahibi olur, oda kodu değişmez. Eski oda sahibi **Oyuna dön** ile oyuncu olarak devam eder.
- Oda oyununda puan eşitse en çok 5 harfli kelime yapan öne geçer; o da eşitse 4, 3 ve 2 harfli; hepsi eşitse ada göre alfabetik sıra.
- 25 harf yerleşince tablolar puanlanır: her satır ve sütunda yalnızca en uzun kelime sayılır. 2 harf 2, 3 harf 3, 4 harf 6, 5 harf 10 puan.
- **Günün oyunu:** Klasik usulündedir: o gün herkese aynı 25 harf aynı sırayla gelir, günde bir hak vardır. Puan eşitse oyunu daha kısa sürede bitiren öne geçer (yalnızca oyun ekranı açıkken geçen süre sayılır). Puanlar günlük sıralamaya girer; gün birincisinin adı ertesi gün ana ekranda ⭐ ile görünür. Sunucu `skor/` klasöründe (Cloudflare Worker + Durable Object); puanı sunucu hamlelerden kendisi hesaplar.
- Günün oyununu bitiren kendi tablosunu sıralama ekranında o gün ve ertesi gün (**Dün** sekmesi) görür. "Diğer oyuncular tablonu görsün mü?" sorusuna **Evet** derse tablosu herkese açılır; sıralamada adına dokunulur. Bugünün açık tablolarını yalnızca o günün oyununu bitirenler görebilir (harfler önceden görünmesin diye).
- **Genel** sekmesi: 1 Ocak 2027'den beri günün oyununu oynayanların sıralaması (gün şartı şimdilik yok). Herkes oynadığı günlerin ortalamasıyla sıralanır. Son 7 günde oynamayan listede görünmez. Seri (🔥) yalnızca **Bugün** sekmesinde, isimlerin yanında görünür: arka arkaya oynanan gün sayısı; bir gün oynanmazsa baştan başlar. Eşitlikte çok gün oynayan, sonra en yüksek tek gün puanı, sonra ad (A-Z) öne geçer. Puanlar bu yüzden sunucuda saklanır (40 günden eski tablolar silinir).
- Tek kişilik oyunda iki tür var: **Seçmeli** (her turda 3 harften birini seçersin, zor harfler gelmez) ve **Klasik** (tek harf gelir).
- Kelimeler satırlarda soldan sağa, sütunlarda yukarıdan aşağıya okunur.
- Harfi bir kutuya koyunca, **Yerleştir**'e basmadan önce kabul edilecek kelime yeşil yanar ve kaç puan getireceği yazar.
- Oda oyununda oyun bitince herkes kendi tablosunu görür. "Diğer oyuncular tablonu görsün mü?" sorusuna **Evet** diyenlerin tablosu herkese açılır; tablolar yeni oyun başlayana kadar görülebilir.
- Klasik'te sık harfler biraz daha sık, nadir harfler (Ğ, F, P, Ö…) biraz daha seyrek gelir.
- Günün oyununda ve tek kişilik Klasik'te 25 harfin 12'si sesli, 13'ü sessizdir. Bir harf en çok birkaç kez gelir (A en çok 4, E ve İ 3, sık ünsüzler 3, diğerleri 1–2 kez).

## Teknik
- Tek dosyalık web uygulaması (`index.html`), derleme gerekmez. Telefona uygulama olarak kurulabilir.
- Çevrim içi oyun PeerJS ile oyuncuları doğrudan birbirine bağlar; oda sahibinin telefonu oyunu yönetir ve oyunun durumunu diğer oyunculara da gönderir (oda sahibi giderse sıradaki oyuncu devralır).
- Sözlük: `words.txt` (2–5 harfli kelimeler, Türk Dil Kurumu Güncel Türkçe Sözlüğü'nden türetilmiş KeNet listesi). 2 harfliler yalnızca bilinen anlamlı kelimeler (ad, ev, su, üç…); ünlemler, nota adları ve soru ekleri sayılmaz.

## Lisanslar
- Oyun kodu: MIT (`LICENSE`).
- Kelime listesi StarlangSoftware'in Türkçe sözlüğünden türetildi (ISC), PeerJS: MIT. Ayrıntılar `NOTICE.md` dosyasında.
