# Şehir Kapmaca

[Tarayıcıda oyna](https://iambatuw.github.io/sehir-kapmaca/)

Tek bilgisayarda veya çevrimiçi 2–6 kişi için Türkçe şehir ticareti oyunu.

**Oynamak için** `index.html` dosyasını tarayıcıda açın. Kurulum gerekmez. Lobide haritayı ve **Tek bilgisayar** seçeneğini seçin. 2–6 kişiden kaçının oynayacağını belirleyip isimleri yazın. Kayıtlı bir maçınız varsa aynı haritada **Devam et** ile geri dönebilirsiniz. Yeni oyunlarda tur sayısı sınırsızdır. İsterseniz 10, 20, 30 veya 50 tur sınırı seçebilirsiniz. Kayıtlı oyunlar eski tur sınırıyla devam eder.

## Kazanma koşulları

İki haritada da yedi renk grubu var. Kırmızı, turuncu, sarı, yeşil ve turkuaz üçer mülkten oluşur. Mavi ve mor ikişer mülkten oluşur. Herhangi üç grubun tüm mülklerini aynı anda elinde tutan oyuncu anında kazanır. İpotekli mülkler sahiplikten sayılır. İttifak üyelerinin mülkleri birleştirilmez.

İlk beş şehir sırasıyla 600 ₺, 700 ₺, 800 ₺, 850 ₺ ve 950 ₺. Sonraki şehirlerin fiyatı 1.000 ₺’den başlayarak 100 ₺ adımlarla artar.

Satın alma, ihale ve takas sonunda gruplar yeniden sayılır. Tek takasla iki oyuncu birden hedefi tamamlarsa zaferi paylaşırlar. Oyuncu adına tıklayarak eksik mülkleri ve sahiplerini görebilirsiniz.

## Tatil bölgeleri ve Serbest rota

Her kenarda bir pembe, palmiyeli tatil bölgesi bulunur. Dört bölgeyi aynı anda elinde tutan, renk grubu sayısından bağımsız olarak kazanır. Satış fiyatı 3.000 ₺, kira 150 ₺. Bayram tatilinde kira 300 ₺ olur. Bu bölgelerde inşaat ve ipotek yoktur. İhale ve takas yapılabilir.

Serbest rota karesinden başka bir kareye geçebilir veya yerinizde kalabilirsiniz. Varılan karenin normal işlemi uygulanır. Bu geçişte başlangıç parası ödenmez.

Sağ üst köşedeki **Ödül Kutusu** 250 ₺ veya 450 ₺ nakit, sonraki inşaatta 200 ₺ indirim ya da sahip olduğunuz her mülk için 5 yüzde puan kira bonusu verebilir. Kira bonusu birikir ve mülkle birlikte devredilir. Aynı oyuncuya art arda aynı ödül çıkmaz.

## Çevrimiçi oda

1. **Oda kur** seçeneğinden adınızı, haritayı, kişi sınırını ve tur sayısını seçin.
2. **Davet bağlantısını kopyala** ile arkadaşlarınıza özel davet gönderin. Bağlantı katılım ekranını kod doldurulmuş şekilde açar. Alternatif olarak **Odaya katıl** ile 12 karakterlik kod girilebilir.
3. Herkes geldiğinde oda sahibi **Oyunu başlat** düğmesine basar. Sıra veya karar kimdeyse onun ekranından işlem yapılır. Çevrimiçi maçta ödemeler onaylıdır.
4. Oda sahibi sekmesini açık tutmalıdır. Konuk koparsa maç bekler. Konuk aynı tarayıcı profilinden aynı kodla tekrar katılabilir. Oda sahibi ayrılırsa çevrimiçi maç biter. Yerel kayıtlar korunur.

Oyun, PeerJS 1.5.5 ile WebRTC bağlantısı kurar. Bağlantı kurulurken PeerJS'in genel sinyal hizmeti kullanılır. Arkadaşlar arasında doğrudan ağ bağlantısı IP adreslerini karşılıklı görünür kılabilir. Kısıtlı ağlarda bağlantı kurulamayabilir. Oyun durumu oda sahibinin tarayıcısında yönetilir. Ayrı bir oyun sunucusu veya çevrimiçi kayıt yoktur. Lisans için PeerJS-LICENSE.txt dosyasına bakın.

Doğrudan bağlantı kurulamazsa tarayıcılar MQTT.js ile HiveMQ ve EMQX genel WebSocket hizmetlerini dener. Oda kurarken iki aktarım kanalına da bağlanılır. Oda daveti keşif mesajlarını korur. Aktarılan oyun mesajları tarayıcıda TweetNaCl ile bağlantı başına şifrelenir. Aracılar bağlantı bilgilerini ve mesaj boyutunu görebilir. Oda davetini gizli tutun. Bu hizmetler kesintisiz çalışma garantisi vermez. Lisanslar mqtt-license.md ve nacl-license.txt dosyalarında.

## Banka ve gizli görevler

- 1.500 ₺ kredi beş taksitte ödenir. Normal faiz %9, tek kredinin normal taksiti 435 ₺ ve normal toplamı 2.175 ₺. Artış olayı daha sık gelir ve o tur faizi %12–22 arasına çıkarır. Daha seyrek çıkan indirimde faiz %2–8 olur. Her tur, aktif borcunuz varken de ek kredi alabilirsiniz. Kalan borç yeni krediyle birleşir ve beş yeni taksite bölünür. Taksit açığını acil krediyle de kapatabilirsiniz. Bu durumda önce eski taksit işlenir, ardından yeni borç eklenir.
- Nakit yetmezse seçtiğiniz ipoteksiz mülkü arsa ve yapı değerinin yarısına satabilir veya boş arsanızı liste fiyatının yarısına ipotek edebilirsiniz. İpoteği kaldırmak için alınan tutarın %110’u ödenir. İpotekliyken kira, inşaat ve ticaret durur. Ödeyemediğiniz banka taksitini kredi başına bir kez erteleyebilirsiniz. Ertelenen tutar dört katına çıkar ve en az 50 ₺ olur. Tutar, erteleme düğmesine basmadan önce ödeme ekranında görünür. İflası seçerseniz elenirsiniz ve kalan mülkleriniz bankaya döner.
- Nakit açığı ekranında acil kredi tutarını açık kadar veya daha yüksek seçebilirsiniz. Toplam faiz %125’tir ve borç en fazla beş taksite bölünür. Onay ekranı geri ödemeyi ve borcun ödendikten sonra cebinizde kalacak nakdi gösterir.
- Normal banka kredisinde sıradaki taksiti erken öderseniz 50 ₺ indirim alırsınız. Krediyi tamamen erken kapatırken indirim kalan taksit başına 50 ₺, en fazla 100 ₺ olur. Varsa gecikme bedeli eklenir. Erken ödenen taksit sonraki sırada yeniden kesilmez.
- Taksit için başka bir oyuncudan yardım istenebilir. Yardım ancak o oyuncunun onayıyla, eksik tutarı ve verenin nakdini aşmadan aktarılır. Yardım bir hediyedir. Faiz şoku olayında normal kredi faizi o tur %28–40 olur ve taksit 720–900 ₺’ye çıkar.
- Diyanet ek bütçe kesintisinde nakit yetmezse mevcut nakdinizi ödeyebilir veya en az açık tutarı kadar özel kredi alabilirsiniz. Tutarı siz belirlersiniz. Örneğin 5 ₺ kredi sonraki beş sırada 5’er ₺, toplam 25 ₺ olarak tahsil edilir. Özel kredi aktif banka kredisine ek olarak alınabilir.
- Her oyuncunun ayrı bir görevi vardır. Tek bilgisayarda görevini açmadan önce ekranı diğerlerinden sakla. Çevrimiçi maçlarda oda sahibinin tarayıcısı hakemdir ve tüm görevleri tutar. Konuklara maç bitene kadar yalnızca kendi görevleri gönderilir.
- Gizli hedef ilk kez tamamlandığında oyuncunun nakit bakiyesine hemen 1.000 ₺ eklenir. Sonuçlarda oyuncu satırını açarak ödemenin durumunu, kira, yapı, ihale ve borç bilgilerini görebilirsin.
- Yeni maçta oyunculara birbirinden farklı gizli hedefler dağıtılır. Oyuncuların en az yarısı etkin haritada belirli bir şehri edinmeye çalışır. Şehir hedefi satın alma, ihale veya takasla tamamlanabilir. Diğer hedefler arasında kafe zinciri kurmak ve bir tatil bölgesiyle birlikte şehir edinmek bulunur.

## Sürpriz ihale

Boş mülke geldiğinizde satın alabilir veya pas geçebilirsiniz. İhaleyi yalnızca banka başlatır. Şans karesinde %25 olasılıkla rastgele bir boş mülk için ihale otomatik açılır. Şans karesine gelen oyuncu dahil herkes teklif verebilir. Boş mülk kalmamışsa normal bir Şans kartı çekilir. Başlangıç fiyatı 100 ₺. Tutarı elle yazabilir, **+200** ile her basışta 200 ₺ artırabilir, yanındaki düğmelerle veya klavye oklarıyla 100 ₺ adımlarla ayarlayabilirsiniz. **Çekil** ücretsizdir ve o ihale için geçerlidir. **Tümü** ile tüm nakdinizi teklif edebilirsiniz.

**Çevrimiçi** maçlarda herkes aynı anda teklif verebilir. Ortak sayaç 30 saniyeden başlar. Son 5 saniyede kabul edilen her teklif süreye 5 saniye ekler. Oda sahibi teklifleri geliş sırasına göre değerlendirir. Eşit tekliflerde ilk ulaşan geçerlidir. Lider kendi teklifini artıramaz. Başka bir oyuncu daha yüksek teklif verirse tekrar teklif verebilir.

**Tek bilgisayarda** her teklif sırası 15 saniye sürer. Süreyi kaçıran o ihaleden çekilir. Toplam 90 saniye dolduğunda veya daha yüksek teklif verebilecek rakip kalmadığında en yüksek teklifi veren mülkü alır ve teklifini öder. Herkes çekilirse mülk bankada kalır.

## Haritalar ve hız

Üst menüden Tekirdağ veya İstanbul seçin. Tekirdağ tahtasında 11 ilçe ve çevredeki duraklar, İstanbul tahtasında önceki Türkiye şehirleri yer alır. İki kayıt birbirinden bağımsızdır. Yeni oyun yalnızca açık haritanın kaydını sıfırlar.

Saat düğmesi otomatik, 1×, 2× ve 4× arasında geçiş yapar. Otomatik modda 5. turda hız ikiye, 10. turda üçe çıkar. Hızlı modda nakit yeterliyse kira ve vergi doğrudan ödenir.

Hapis karesine gelince ücret ödemezsiniz. Sonraki iki sıranızda çift atmayı deneyebilir veya 3.000 ₺ kefalet ödeyip o sırada normal zar atabilirsiniz. Çift atarsanız zarların toplamı kadar ilerlersiniz. İki denemede de çift atamazsanız bir sonraki sıranızda normal oynarsınız.

## Yatırımlar ve ittifaklar

Her turun başında ortak bir olay seçilir. Deprem onarımı, vergi kesintisi, kriz, turizm sezonu, belediye desteği, alışveriş festivali, ihracat rekoru, girişim hibesi ve hafta sonu yoğunluğu farklı etkiler yaratır. Tahtadaki olay başlığına tıklayarak kişi başı dökümü açın.

Gece gaspı, zorla içki parası alınması, mahalle artistleri, korsan vale, Diyanet ek bütçesi, tipli gençlerle arbede ve kayıp cüzdan kesintileri yalnızca olay başladığında sırası gelen oyuncuya uygulanır. Üst sınırlar sırasıyla 400 ₺, 250 ₺, 300 ₺, 200 ₺, 200 ₺, 150 ₺ ve 150 ₺. Vergi, hafif sarsıntı ve su baskını kesintileri de yalnızca o oyuncuyu etkiler. Kesintiler eldeki nakitle sınırlıdır. Diyanet ek bütçesinde, eksik tutarı özel krediyle karşılamayı da seçebilirsiniz. Bu olayların, faiz değişikliklerinin ve bayram tatilinin açılır bildirimi tur başına bir kez görünür. Su baskınında etkilenen oyuncunun yapı bulunan her mülkü için 150 ₺ onarım gideri çıkar. Mahalle şenliği kafe ve stadyum gelirlerini, sağlık kampanyası ise kliniğin kira katkısını ikiye katlar.

Yanlış düğün 500 ₺, halay yarışması 350 ₺, kayıp kedinin bulunması 250 ₺ ve rakı parası olayı 100 ₺ kazandırır. Sürpriz ödülü, olay başladığında sırası gelen oyuncu bir kez alır. Olay kartında oyuncunun adı ve tutar, tur dökümünde ise olaydan etkilenen tüm oyuncular görünür.

Çorlu Belediye Başkanı Ahmet Sarıkurt’un oyun içi destek olayı ilk turdan sonra %1 ihtimalle çıkar ve oyunda kalan her oyuncuya 500 ₺ kazandırır. [Çorlu Belediyesi, Aralık 2026](https://www.corlu.bel.tr/haber/1/7033/vali-mustafa-masatli%60dan-corlu-belediyesine-ziyaret)

350 ₺’lik belediye desteği sınırsız maçta 5., 11. ve 18. turlarda verilir. Tur sınırı olan maçlarda destek, sürenin yaklaşık %25, %55 ve %85’i dolduğunda gelir. Maç daha erken biterse sonraki destekler verilmez.

İlk turdan sonra, oyunda en az bir yapı varsa yerel deprem olasılığı tur başına en fazla %1’dir. İki tur üst üste yerel deprem olmaz. Merkez seçilirken yapılı mülklerin ağırlığı 100’den başlar. İkinci ve üçüncü yapı 15’er puan, 2.000 ₺ üzerindeki mülk değeri ise her 100 ₺ için bir puan ekler. Değer etkisi 30 puanla sınırlıdır. Örneğin 5.000 ₺ değerinde üç yapılı bir mülkün ağırlığı 160 olur. Bina sahipleri arasında net serveti en yüksek olanların mülklerine ayrıca %25 ağırlık eklenir. Yalnızca merkezdeki rastgele bir yapı yıkılır. Olay kartında şehir, oyuncu ve yapı adı görünür.

Şans kartlarının para ödülleri eski tutarın %30–50’si arasında rastgele seçilir. Örneğin düğün kartı 600–1.000 ₺ verir. Bir kayıp kartının taban ödemesi en fazla 1.100 ₺’dir. Nakit yetmezse ödeme ekranı açığı ve kapatma seçeneklerini gösterir.

Şans destesindeki kayıp ve kazanç kartları normalde eşit ağırlıktadır. En az 8.000 ₺ nakdi veya 12.000 ₺ net serveti olanlarda kayıp ağırlığı 2’den 3’e çıkar ve kayıp tutarı %10 artar. En az 13.000 ₺ nakdi veya 18.000 ₺ net serveti olanlarda kayıp tutarı %15 artar. Ek kayıp en fazla 150 ₺’dir. Nakdi 2.500 ₺ ve net serveti 7.500 ₺ altında olanlarda kazanç ağırlığı 2’den 3’e çıkar.

Vergi olayında nakdi 2.500 ₺ ve net serveti 7.500 ₺ altında olan oyuncular %10 vergi öder. Diğer oyuncuların nakdinin ilk 8.000 ₺’sine %8, sonraki 5.000 ₺’sine %10, 13.000 ₺ üzerindeki kısmına %12 vergi uygulanır. Net servetin 10.000 ₺ üzerindeki bölümünün %10’u ek vergi olarak hesaplanır. Ek vergi eldeki nakdin %15’iyle sınırlıdır. İlk turdan sonra, uygun bir sahipli şehir varsa %1 ihtimalle bor veya petrol bulunur. Keşif arsanın taban değerini bir kez %8 artırır. Kaynak mülkle birlikte devredilir ve ayrıntılar şehir kartında görünür.

Fiyatlar 500 ₺ değerindeki boş arsa için verilmiştir. Her 100 ₺ ek arsa değeri yapı fiyatını 25 ₺ artırır. Arsadaki her mevcut yapı, sıradaki inşaata 300 ₺ ek maliyet getirir. Girişim hibesi şirket maliyetinden 150 ₺ düşürür. Sağlık kampanyası mevcut kliniklere 200 ₺ destek verir, kira katkılarını ikiye katlar ve yeni klinikleri 250 ₺ ucuzlatır. Mülk değerine yeni yapılar için ödenen tutar eklenir. Eski kayıtların yapı değerleri korunur.

Mülklerinizin toplamında ilk kez 4 farklı yapı türüne ulaştığınızda 350 ₺, 6 türe ulaştığınızda 550 ₺, 8 türün tamamına ulaştığınızda 800 ₺ nakit ödül alırsınız. İnşaat kataloğu yeni türleri ve sıradaki hedefi gösterir.

| Yapı | Taban fiyat | Ek kira | Normal tur geliri |
| --- | ---: | ---: | ---: |
| Konut | 600 ₺ | 400 ₺ | 0 ₺ |
| Şirket | 950 ₺ | 260 ₺ | 65 ₺ |
| Fabrika | 1.250 ₺ | 230 ₺ | 130 ₺ |
| AVM | 1.600 ₺ | 600 ₺ | 50 ₺ |
| Otel | 1.950 ₺ | 900 ₺ | 0 ₺ |
| Kafe | 900 ₺ | 130 ₺ | 105 ₺ |
| Klinik | 1.450 ₺ | 390 ₺ | 120 ₺ |
| Stadyum | 1.900 ₺ | 650 ₺ | 110 ₺ |

Tekirdağ haritasında her mülkün önerdiği yapı türü 100 ₺ ek kira getirir. Tur gelirleri sonraki tur başında mülkün o anki sahibine ödenir. Yıkım hakkı yalnızca Şans kartından kazanılır ve en son kurulan yapıyı kaldırır.

**Diğer** menüsünden bankaya, gizli görevine ve varsa yıkım hakkına ulaşabilirsin. **İttifak** ile tek bir oyuncuya davet gönderin. İttifak kira üzerinden en fazla 150 ₺ indirim verir ve ortaklar birbirinin yapısını yıkamaz. Net serveti en az 9.000 ₺ olan veya bir renk grubunu tamamlayan oyuncu güçlü sayılır. İki güçlü oyuncu ittifak kuramaz. Mevcut bir ittifakta ikisi de güçlü hâle gelirse avantajlar askıya alınır. **Ortak** düğmesiyle ayrılabilirsiniz.

Üstteki ay veya güneş düğmesiyle temayı değiştirin. Seçiminiz iki haritada da geçerli olur. Önceki sürümün kayıtlarındaki binalar konut olarak korunur.

## Masada

- Tilki, kedi, kurbağa, baykuş, arı ve tavşan farklı oyuncuları temsil eder. Oyuncu listesindeki bir ismin üzerine gelerek konumunu bulun. Renk şeridindeki numara mülkün sahibini gösterir. Kareye tıklayarak oradaki oyuncuları ve aynı renk grubunun sahiplerini görebilirsiniz.

- **İhale** açıldığında satıştaki mülkün karesi parlar. En az 100 ₺ artırın veya çekilin. En yüksek geçerli teklif kazanır.
- Pazarlık masasında iki tarafın vereceği mülkleri işaretleyin. Fiyat farkını ödeyen tarafa para ekleyin. Karşı taraf teklifi kabul edebilir, reddedebilir veya değiştirerek geri gönderebilir.

- Her oyuncu yeni maça 3.000 ₺ ile başlar. **Zar at** ile ilerleyin ve geldiğiniz karedeki işlemi tamamlayın. Zarla Başlangıç’a geldiğinizde veya üzerinden geçtiğinizde %75 ihtimalle 1.000 ₺, %25 ihtimalle 500 ₺ alırsınız.
- Bir şehir karesine tıklayarak sahibini ve kirayı görün. Oyuncu satırına tıklayarak serveti ve şehirleri inceleyin.
- **Ticaret** ile satış veya takas teklif edin. Nakit veren taraf bankaya %20 komisyon öder. Komisyon tam liraya yukarı yuvarlanır. Örneğin 500 ₺ teklif eden oyuncudan 600 ₺ düşer, karşı taraf 500 ₺ alır. Onay ekranında fareyi teklifin muhatabına verin.
- Her sıranızda **İnşa et** ile üzerinde durduğunuz ve size ait olan şehirde bir bina kurabilirsiniz. Şehir başına en fazla üç bina yapabilirsiniz. Eski kayıtlarda kurulmuş fazla yapılar korunur. **Yıkım** ile kazandığınız haklardan birini kullanıp rakibin bir binasını kaldırın.
- **Sırayı bitir** ile sonraki oyuncuya geçin. Tüm rakipler iflas ederse son oyuncu kazanır. Tur sınırı varsa ve kimse henüz kazanmadıysa son turdaki en yüksek net servet kazanır.

Kayıt tarayıcıda yerel olarak tutulur. Dosyadan açılan oyun ile yayınlanan site ayrı kayıtlar kullanır. Aynı oyunu birden fazla sekmede açmayın.

## GitHub Pages

Başarılı Pages yayınından sonra `clean-pages.yml` iş akışı, github-pages ortamındaki en son başarılı kaydı saklar ve eski etkin olmayan kayıtları temizler. Git geçmişi korunur.

1. GitHub'da bir depo oluşturun. Bu klasörün içeriğini `main` dalına yükleyin. `index.html` doğrudan depo kökünde olmalı.
2. Depoda **Settings → Pages → Build and deployment** bölümünü açın.
3. **Deploy from a branch** seçeneğini, ardından **main** ve **/ (root)** konumunu seçip kaydedin.
4. Yayın tamamlandığında Pages bölümünde görünen adresi açın.

Dosya yolları görecelidir. Derleme, sunucu veya API anahtarı gerekmez. Çevrimiçi maç için bağlantıyla birlikte oda kodunu paylaşın.

Nunito yazı tipi SIL Open Font License ile dağıtılır. Lisans metni `Nunito-LICENSE.txt` içindedir.
