# 익산 날씨 홈페이지

기상청 공공데이터포털(data.go.kr)의 공식 API를 사용하여 익산 지역의 날씨 정보를 실시간으로 보여주는 웹 애플리케이션입니다.

## 주요 기능

- 🌤️ **현재 날씨 정보**: 온도, 체감온도, 습도, 강수확률, 풍속 등
- ⏰ **시간별 예보**: 향후 12시간의 시간별 날씨 예보
- 📅 **일별 예보**: 최대 3일간의 일별 날씨 예보
- 📱 **반응형 디자인**: 모바일, 태블릿, 데스크톱 모든 기기에서 최적화
- 🎨 **모던한 UI**: 그라데이션 배경과 카드 기반 디자인

## 설치 및 설정

### 1. API 키 발급

**공공데이터포털 주소: https://www.data.go.kr**

1. 위 주소로 접속하여 회원가입/로그인
2. 검색창에 **"기상청_단기예보 ((구)_동네예보) 조회서비스"** 검색
3. 해당 서비스 신청 (무료)
4. 마이페이지 > 개발계정 > 인증키(Service Key) 복사

**또는 직접 링크:**
- 서비스 목록: https://www.data.go.kr/tcs/dss/selectApiDataDetailView.do?publicDataPk=15084084

### 2. API 키 설정

`script.js` 파일을 열어서 다음 부분을 수정하세요:

```javascript
const SERVICE_KEY = 'YOUR_SERVICE_KEY_HERE';
```

위 부분을 발급받은 실제 API 키로 변경하세요:

```javascript
const SERVICE_KEY = '발급받은-실제-API-키';
```

### 3. 실행

**서버 없이 사용 가능합니다!** (대부분의 경우)

1. **간단한 방법**: `index.html` 파일을 더블클릭하거나 브라우저로 직접 열기
   - 파일 경로: `/Users/vitus.axz-pc/Desktop/익산 날씨/index.html`
   - 또는 Finder에서 파일을 찾아서 브라우저로 드래그

2. **서버가 필요한 경우** (CORS 오류가 발생하면):
   - 터미널에서 프로젝트 폴더로 이동
   ```bash
   cd "/Users/vitus.axz-pc/Desktop/익산 날씨"
   python -m http.server 8000
   ```
   - 브라우저에서 `http://localhost:8000` 접속

**참고**: 최신 브라우저(Chrome, Firefox, Safari)에서는 대부분 서버 없이도 작동합니다. 만약 "CORS 오류"가 발생하면 위의 로컬 서버 방법을 사용하세요.

## 파일 구조

```
익산 날씨/
├── index.html      # 메인 HTML 파일
├── style.css       # 스타일시트
├── script.js       # JavaScript 로직 및 API 연동
└── README.md       # 이 파일
```

## 사용된 API

- **기상청 단기예보 조회서비스** (VilageFcstInfoService_2.0)
  - API 문서: https://www.data.go.kr/tcs/dss/selectApiDataDetailView.do?publicDataPk=15084084

## 기술 스택

- HTML5
- CSS3 (Grid, Flexbox, 애니메이션)
- Vanilla JavaScript (ES6+)
- 기상청 공공데이터 API

## 주요 특징

- **실시간 업데이트**: 10분마다 자동으로 날씨 정보 갱신
- **직관적인 UI**: 아이콘과 색상을 활용한 시각적 표현
- **부드러운 애니메이션**: 페이드인, 호버 효과 등
- **에러 처리**: API 호출 실패 시 사용자에게 명확한 메시지 표시

## 브라우저 호환성

- Chrome (권장)
- Firefox
- Safari
- Edge

## 라이선스

이 프로젝트는 교육 및 개인 사용 목적으로 제작되었습니다.

## 데이터 출처

- **기상청** (Korea Meteorological Administration)
- **공공데이터포털** (data.go.kr)

---

문제가 발생하거나 개선 사항이 있으면 이슈를 등록해주세요!
