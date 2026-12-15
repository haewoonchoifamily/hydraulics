"""우즈벡어(라틴 문자) 대본. 한 줄 = (자막, 읽을 말). 읽을 말이 None이면 자막을 그대로 읽는다."""
VOICE = 'uz-UZ-SardorNeural'
RATE = '-3%'
URL = 'haewoonchoifamily.github.io/hydraulics'
CREDIT = 'Programed by Prof. Hae Woon Choi, Keimyung Univ.  Ver. 1.0'
TITLE = 'Virtual gidravlika va pnevmatika laboratoriyasi'
SUBTITLE = 'Foydalanish boʻyicha qoʻllanma'

SCENES = [
    ('intro', '', [
        ('Assalomu alaykum! Bu videoda virtual gidravlika va pnevmatika laboratoriyasidan qanday foydalanishni koʻrsatamiz.', None),
        ('Dasturni oʻrnatish shart emas. Ekrandagi manzilni brauzerda oching.', None),
    ]),
    ('lang', 'Tilni tanlash', [
        ('Avval yuqori oʻng burchakda tilni tanlang. Bu videoda ingliz tilidan foydalanamiz.', None),
    ]),
    ('modes', 'Uch xil mashq usuli', [
        ('Mashq qilishning uch xil usuli bor. Birinchisi qismlar laboratoriyasi (Component lab). Unda har bir qism alohida oʻrganiladi.',
         'Mashq qilishning uch xil usuli bor. Birinchisi qismlar laboratoriyasi. Unda har bir qism alohida oʻrganiladi.'),
        ('Ikkinchisi ikki oʻlchamli sxema (2D circuit). Unda belgilarni ulab, sxema tuziladi.',
         'Ikkinchisi ikki oʻlchamli sxema. Unda belgilarni ulab, sxema tuziladi.'),
        ('Uchinchisi uch oʻlchamli stend (3D bench). Unda haqiqiy laboratoriyadagi kabi ishlanadi.',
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
        ('Oʻlchash tugmasini (Measure) bosing. Har bir nuqta sinov sxemasini ishga tushirib olinadi.',
         'Oʻlchash tugmasini bosing. Har bir nuqta sinov sxemasini ishga tushirib olinadi.'),
    ]),
    ('build', 'Sxema tuzish', [
        ('Endi sxema tuzamiz. Ikki oʻlchamli sxemani ochib, birinchi topshiriqni tanlaymiz.', None),
        ('Kerakli qismlarni chapdagi qutidan ish maydoniga sudrab olib kelamiz.', None),
        ('Ikkita portni ketma-ket bossak, ular shlang bilan ulanadi.', None),
        ('Havo manbasini tayyorlash blokiga, blokni klapanga, klapanni esa silindrga ulaymiz.', None),
    ]),
    ('run', 'Sxemani ishga tushirish', [
        ('Ishga tushirish tugmasini (Run) bosamiz.', 'Ishga tushirish tugmasini bosamiz.'),
        ('Klapan tugmasini bosib tursak, silindr chiqadi. Qoʻyib yuborsak, prujina uni qaytaradi.', None),
        ('Shlang rangi qancha toʻq boʻlsa, bosim shuncha yuqori. Pastdagi grafik silindr holatini koʻrsatadi.', None),
    ]),
    ('check', 'Natijani tekshirish', [
        ('Tekshirish tugmasini (Check my circuit) bosing. Dastur sxemani oʻzi sinab koʻradi va xato boʻlsa, sababini aytadi.',
         'Tekshirish tugmasini bosing. Dastur sxemani oʻzi sinab koʻradi va xato boʻlsa, sababini aytadi.'),
        ('Qiyin boʻlsa, tayyor yechimni (Show solution) koʻring. Bekor qilish tugmasi (Undo) oʻz sxemangizni qaytaradi.',
         'Qiyin boʻlsa, tayyor yechimni koʻring. Bekor qilish tugmasi oʻz sxemangizni qaytaradi.'),
    ]),
    ('bench', 'Uch oʻlchamli stend', [
        ('Shu sxemaning oʻzi uch oʻlchamli stendda ham tayyor turadi.', None),
        ('Boʻsh joyni sudrasangiz, koʻrinish aylanadi. Sichqoncha gʻildiragi bilan kattalashtiriladi.', None),
        ('Bu yerda ham sxemani ishga tushirib, tugmalarni bosish mumkin.', None),
    ]),
    ('save', 'Saqlash va ochish', [
        ('Tayyor sxemani faylga saqlab (Save), keyin qayta ochishingiz (Open) mumkin.',
         'Tayyor sxemani faylga saqlab, keyin qayta ochishingiz mumkin.'),
    ]),
    ('end', '', [
        ('Eslatma: bu soddalashtirilgan oʻquv modeli. Undan haqiqiy uskunalarni loyihalashda foydalanmang.', None),
        ('Sakkizta topshiriqni tartib bilan bajaring. Omad tilaymiz!', None),
    ]),
]
