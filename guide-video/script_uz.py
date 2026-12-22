"""우즈벡어(라틴 문자) 대본. 한 줄 = (자막, 읽을 말). 읽을 말이 None이면 자막을 그대로 읽는다."""
VOICE = 'uz-UZ-SardorNeural'
RATE = '-3%'
URL = 'haewoonchoifamily.github.io/hydraulics'
CREDIT = 'Programmed by Prof. H. Choi, Ver. 1.0\nProvided to TIIAME supported by Keimyung College of Univ.'
TITLE = 'Virtual gidropnevmatika laboratoriyasi'
SUBTITLE = 'Foydalanish boʻyicha qoʻllanma'

# 촬영할 앱 언어와, 화면에서 찾을 이름(앱 사전의 문구와 같아야 한다)
APP = 'uz'
UI = dict(lever='5/2 richagli klapan', relief='Saqlagich klapan', air='Siqilgan havo', service='Havo tayyorlash', push='3/2 tugmali', single='Bir tomonlama pnevmatik', solution='Yechimni koʻrish')

SCENES = [
    ('intro', '', [
        ('Assalomu alaykum! Bu videoda virtual gidravlika va pnevmatika laboratoriyasidan qanday foydalanishni koʻrsatamiz.', None),
        ('Dasturni oʻrnatish shart emas. Ekrandagi manzilni brauzerda oching.', None),
    ]),
    ('lang', 'Tilni tanlash', [
        ('Avval yuqori oʻng burchakda tilni tanlang. Bu videoda oʻzbek tilidan foydalanamiz.', None),
    ]),
    ('modes', 'Uch xil mashq usuli', [
        ('Mashq qilishning uch xil usuli bor. Birinchisi qismlar laboratoriyasi. Unda har bir qism alohida oʻrganiladi.',
         'Mashq qilishning uch xil usuli bor. Birinchisi qismlar laboratoriyasi. Unda har bir qism alohida oʻrganiladi.'),
        ('Ikkinchisi ikki oʻlchamli sxema (2D sxema). Unda belgilarni ulab, sxema tuziladi.',
         'Ikkinchisi ikki oʻlchamli sxema. Unda belgilarni ulab, sxema tuziladi.'),
        ('Uchinchisi uch oʻlchamli stend (3D stend). Unda haqiqiy laboratoriyadagi kabi ishlanadi.',
         'Uchinchisi uch oʻlchamli stend. Unda haqiqiy laboratoriyadagi kabi ishlanadi.'),
    ]),
    ('lab', 'Qismlar laboratoriyasi', [
        ('Qismlar laboratoriyasini ochamiz va chapdagi roʻyxatdan kerakli qismni tanlaymiz.', None),
        ('Bu yerda qismning uch oʻlchamli modeli, kesimi va sinov sxemasi koʻrinadi.', None),
        ('Boshqaruv panelida richagni bossak, silindr oldinga chiqadi. Yana bossak, orqaga qaytadi.', None),
        ('Oʻng tomondagi vazifalarni bajarsangiz, ular belgilab boriladi.', None),
    ]),
    ('curve', 'Xarakteristika egri chizigʻi', [
        ('Baʼzi qismlarda xarakteristika egri chizigʻini ham oʻlchash mumkin. Bu yerda saqlagich klapanni tanladik.', None),
        ('Sozlamani oʻzgartirsangiz, bosim darhol oʻzgaradi.', None),
        ('Oʻlchash tugmasini bosing. Har bir nuqta sinov sxemasini ishga tushirib olinadi.',
         'Oʻlchash tugmasini bosing. Har bir nuqta sinov sxemasini ishga tushirib olinadi.'),
    ]),
    ('build', 'Sxema tuzish', [
        ('Endi sxema tuzamiz. Ikki oʻlchamli sxemani ochib, birinchi topshiriqni tanlaymiz.', None),
        ('Kerakli qismlarni chapdagi qutidan ish maydoniga sudrab olib kelamiz.', None),
        ('Ikkita portni ketma-ket bossak, ular shlang bilan ulanadi.', None),
        ('Havo manbaini tayyorlash blokiga, blokni klapanga, klapanni esa silindrga ulaymiz.', None),
    ]),
    ('run', 'Sxemani ishga tushirish', [
        ('Ishga tushirish tugmasini bosamiz.', 'Ishga tushirish tugmasini bosamiz.'),
        ('Klapan tugmasini bosib tursak, silindr chiqadi. Qoʻyib yuborsak, prujina uni qaytaradi.', None),
        ('Shlang rangi qancha toʻq boʻlsa, bosim shuncha yuqori. Pastdagi grafik silindr holatini koʻrsatadi.', None),
    ]),
    ('check', 'Natijani tekshirish', [
        ('Tekshirish tugmasini bosing. Dastur sxemani oʻzi sinab koʻradi va xato boʻlsa, sababini aytadi.',
         'Tekshirish tugmasini bosing. Dastur sxemani oʻzi sinab koʻradi va xato boʻlsa, sababini aytadi.'),
        ('Qiyin boʻlsa, tayyor yechimni koʻring. Bekor qilish tugmasi oʻz sxemangizni qaytaradi.',
         'Qiyin boʻlsa, tayyor yechimni koʻring. Bekor qilish tugmasi oʻz sxemangizni qaytaradi.'),
    ]),
    ('bench', 'Uch oʻlchamli stend', [
        ('Shu sxemaning oʻzi uch oʻlchamli stendda ham tayyor turadi.', None),
        ('Boʻsh joyni sudrasangiz, koʻrinish aylanadi. Sichqoncha gʻildiragi bilan kattalashtiriladi.', None),
        ('Bu yerda ham sxemani ishga tushirib, tugmalarni bosish mumkin.', None),
    ]),
    ('save', 'Saqlash va ochish', [
        ('Tayyor sxemani faylga saqlab, keyin qayta ochishingiz mumkin.',
         'Tayyor sxemani faylga saqlab, keyin qayta ochishingiz mumkin.'),
    ]),
    ('end', '', [
        ('Eslatma: bu soddalashtirilgan oʻquv modeli. Undan haqiqiy uskunalarni loyihalashda foydalanmang.', None),
        ('Sakkizta topshiriqni tartib bilan bajaring. Omad tilaymiz!', None),
    ]),
]
