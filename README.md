# Şehir Kapmaca

[Tarayıcıda oyna](https://iambatuw.github.io/sehir-kapmaca/)

Dört kişinin aynı bilgisayarda sırayla oynadığı Türkçe şehir ticareti oyunu.

**Oynamak için** `index.html` dosyasını tarayıcıda açın. Kurulum gerekmez. Sağ üstteki ayarlardan isimleri değiştirin. Standart oyun 20 tur sürer. 10, 30 veya 50 tur için süreyi seçip yeni oyun başlatın.

## Haritalar ve hız

Üst menüden Tekirdağ veya İstanbul seçin. Tekirdağ tahtasında 11 ilçe ve çevredeki duraklar, İstanbul tahtasında önceki Türkiye şehirleri yer alır. İki kayıt birbirinden bağımsızdır. Yeni oyun yalnızca açık haritanın kaydını sıfırlar.

Saat düğmesi otomatik, 1×, 2× ve 4× arasında geçiş yapar. Otomatik modda 5. turda hız ikiye, 10. turda üçe çıkar. Hızlı modda nakit yeterliyse kira, vergi ve hapis ücreti doğrudan ödenir.

## Yatırımlar ve ittifaklar

Her turun başında ortak bir olay seçilir. Deprem onarımı, vergi kesintisi, kriz, turizm sezonu, belediye desteği, alışveriş festivali, ihracat rekoru, girişim hibesi ve hafta sonu yoğunluğu farklı etkiler yaratır. Tahtadaki olay başlığına tıklayarak kişi başı dökümü açın.

| Yapı | Fiyat | Ek kira | Normal tur geliri |
| --- | ---: | ---: | ---: |
| Konut | 500 ₺ | 400 ₺ | 0 ₺ |
| Şirket | 650 ₺ | 200 ₺ | 65 ₺ |
| Fabrika | 900 ₺ | 150 ₺ | 130 ₺ |
| AVM | 1.050 ₺ | 520 ₺ | 50 ₺ |
| Otel | 1.200 ₺ | 850 ₺ | 0 ₺ |

Tekirdağ haritasında her mülkün önerdiği yapı türü 100 ₺ ek kira getirir. Tur gelirleri sonraki tur başında mülkün o anki sahibine ödenir. Yıkım hakkı en son kurulan yapıyı kaldırır.

**İttifak** ile tek bir oyuncuya davet gönderin. Kabul edilirse iki oyuncu birbirine yarı kira öder ve birbirinin yapılarını yıkamaz. **Ortak** düğmesiyle ayrılabilirsiniz. Kazanan bireysel servet üzerinden belirlenir.

Üstteki ay veya güneş düğmesiyle temayı değiştirin. Seçiminiz iki haritada da geçerli olur. Önceki sürümün kayıtlarındaki binalar konut olarak korunur.

## Masada

- Boş mülkü **İhale** ile açık artırmaya çıkarın. En az 100 ₺ artırın veya çekilin. Son teklifi veren kazanır.
- Pazarlık masasında iki tarafın vereceği mülkleri işaretleyin. Fiyat farkını ödeyen tarafa para ekleyin. Karşı taraf teklifi kabul edebilir, reddedebilir veya değiştirerek geri gönderebilir.

- Her oyuncu 5.000 ₺ ile başlar. **Zar at** ile ilerleyin ve geldiğiniz karedeki işlemi tamamlayın.
- Bir şehir karesine tıklayarak sahibini ve kirayı görün. Oyuncu satırına tıklayarak serveti ve şehirleri inceleyin.
- **Ticaret** ile satış veya takas teklif edin. Onay ekranında fareyi teklifin muhatabına verin.
- **İnşa et** ile bir şehre en fazla üç bina kurun. **Yıkım** ile kazandığınız haklardan birini kullanıp rakibin bir binasını kaldırın.
- **Sırayı bitir** ile sonraki oyuncuya geçin. Son turdaki toplam servet veya rakiplerin iflası kazananı belirler.

Kayıt tarayıcıda yerel olarak tutulur. Dosyadan açılan oyun ile yayınlanan site ayrı kayıtlar kullanır. Aynı oyunu birden fazla sekmede açmayın.

## GitHub Pages

1. GitHub'da bir depo oluşturun. Bu klasörün içeriğini `main` dalına yükleyin. `index.html` doğrudan depo kökünde olmalı.
2. Depoda **Settings → Pages → Build and deployment** bölümünü açın.
3. **Deploy from a branch** seçeneğini, ardından **main** ve **/ (root)** konumunu seçip kaydedin.
4. Yayın tamamlandığında Pages bölümünde görünen adresi açın.

Dosya yolları görecelidir. Derleme, sunucu veya API anahtarı gerekmez. Adresi paylaşmak çevrimiçi çok oyunculu bir oturum oluşturmaz.

Nunito yazı tipi SIL Open Font License ile dağıtılır. Lisans metni `Nunito-LICENSE.txt` içindedir.
