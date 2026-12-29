# Қазақстан қалалары 3D

Қазақстанның 7 233 қаласы мен ауылының 3D беті: https://aday89.github.io/planet3d/

Сілтеменің соңындағы `#t<нөмір>` қай жер ашылатынын айтады. Нөмір — жердің `kz.json` ішіндегі орны (0-ден басталады). `#t2533-5272` екі жерді қатар ашады.

**Маңызды:** басылған QR-кодтар осы нөмірлер мен осы мекенжайға сүйенеді. `kz.json` тізімінің ретін, репозиторийдің атын және иесінің атын өзгертпеңіз.

## PLAN ET ойыны

Ойын: https://aday89.github.io/planet3d/game/ (`game/` папкасы). Барлық дереккөзі ойынның ішінде жазылған.

Voices: made with [elevenlabs.io](https://elevenlabs.io) (free plan, non-commercial).

Ойын интернет үзілсе де ашылады: бұрын жүктелген бет пен деңгей телефонда сақталады (`game/sw.js`).

Жаудың ЖИ-і: эволюциялық іздеу және шағын нейрожелі (18 кіріс, 12 нейрон, `game/mind.js`). Боттар ойнаған ойындардан үйренген, шабуылдан кейін болжамын ойыншыға қарай түзетеді. Жады тек телефонда сақталады.

Бірге ойнау мен ортақ карта: [Google Firebase](https://firebase.google.com). Код пен мәтін [Claude](https://claude.com) (Anthropic) көмегімен жазылды.

Жұлдыздың инфрақызыл суреті: [2MASS](https://irsa.ipac.caltech.edu/Missions/2mass.html) (Массачусетс университеті, IPAC/Caltech, NASA, NSF), CDS арқылы.

Анық спутник суреті ойында: [Esri World Imagery](https://www.esri.com) (Powered by Esri; Esri, Vantor, Airbus, Earthstar Geographics, GIS User Community), сақталмайды.

Аспан мен планеталар: [HYG 4.1](https://github.com/astronexus/HYG-Database) (CC BY-SA 4.0), [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT), [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD), [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu).

## Деректер мен лицензиялар

- Ғимараттар, көшелер, су, атаулар: [Overture Maps](https://overturemaps.org), © [OpenStreetMap](https://www.openstreetmap.org/copyright) қатысушылары (ODbL), Microsoft ML Buildings.
- Ғимарат биіктігі (`bh/`): [GHS-BUILT-H R2023A](https://registry.opendata.aws/ghs-built-h/), Еуропа комиссиясы, JRC (CC BY 4.0): 100 метрлік шаршының орташа биіктігі ірі үйлерге берілген, шағын үй ауданына қарап шамаланған. Файлдар өңделген.
- Түстер: Sentinel-2, ESA WorldCover 2021. Бедер: Copernicus DEM.
- Спутник орбиталары мен ауа райы: беттегі «Дерек» бөлімін қараңыз ([Open-Meteo](https://open-meteo.com), CelesTrak деректері). Есептеу: [satellite.js](https://github.com/shashwatak/satellite-js) (MIT).
- QR: qrcode-generator (MIT).
- Дабыл дерегі: `tools/alarm.py` NOAA-20, NOAA-21 спутниктері (VIIRS) мен GFS болжамының ашық деректерінен есептейді. `.github/workflows/alarm.yml` оны күніне 4 рет `alarm-data` тармағындағы `alarm.json` файлына жазады. Бұл ойынға арналған, ресми ескерту емес.

## Сауалнама

`pikir/` — ойынды сынаған оқушыларға арналған аты-жөнсіз сауалнама, `pikir/natije/` — жиынтығы (тек кілті бар сілтемемен ашылады). `pikir/#synaq` ешқандай жауап жібермейтін сынақ режимі.
