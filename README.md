# 유공압 가상 실습실

브라우저에서 유압·공압·전기 회로를 조립하고 돌려 보는 교육용 시뮬레이터입니다. 설치와 로그인이 필요 없습니다.

## 실행

**https://haewoonchoifamily.github.io/hydraulics/** 를 엽니다. PC의 Chrome이나 Edge를 권합니다.

화면 오른쪽 위의 **한국어 / English / Oʻzbekcha**로 언어를 바꿉니다. 주소 뒤에 `?lang=en`이나 `?lang=uz`를 붙이면 처음부터 그 언어로 열립니다(`https://haewoonchoifamily.github.io/hydraulics/?lang=uz`). 우즈벡어 번역은 원어민 검토를 거치지 않았습니다.

인터넷 없이 쓰려면 저장소를 내려받아(Code → Download ZIP) 압축을 풀고 `index.html`을 더블클릭합니다.

## 실습 방식

| 방식 | 하는 일 |
|---|---|
| 부품 실습 | 부품 38종을 하나씩 조작합니다. 시험 회로와 할 일이 준비되어 있고, 일부 부품은 단면 그림과 특성 곡선도 나옵니다. |
| 2D 회로도 | 기호를 놓고 포트를 이어 회로를 만듭니다. |
| 3D 실습대 | 같은 회로를 입체 실습대에서 조립하고 조작합니다. |

2D와 3D는 같은 회로를 함께 씁니다. 과제 8개는 **완성 확인**을 누르면 회로를 실제로 돌려 판정하고, 자유 실습도 할 수 있습니다. 회로는 파일로 저장하고 다시 불러올 수 있습니다.

## 계산 범위

압력, 유량, 실린더 속도와 힘을 근사 계산합니다. 온도, 관로 길이, 충격 압력은 계산하지 않으므로 실제 설비 설계나 안전 판단에는 쓰지 마세요.

## 개발

```
npm install
npm test        # 계산, 과제, 부품 실습 시험
npm run build   # src/ 를 app.js 로 묶기
```

`src/`를 고친 뒤에는 `npm run build`로 `app.js`를 다시 만들어 함께 커밋합니다. 화면 문구는 코드에 한국어로 쓰고 영어는 `src/en.js`, 우즈벡어는 `src/uz.js`에 넣습니다. 번역이 빠지면 `npm test`가 알려 줍니다. 구조와 계산 모델은 [docs/design.md](docs/design.md)에 있습니다.

---

Programmed by Prof. H. Choi, Ver. 1.0, Provided to TIIAME supported by Keimyung College of Univ.
