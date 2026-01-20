// 기상청 공공데이터 API 설정
// ⚠️ 중요: 아래 SERVICE_KEY를 공공데이터포털(data.go.kr)에서 발급받은 키로 변경하세요!
// 또는 페이지에서 직접 입력할 수 있습니다.
let SERVICE_KEY = localStorage.getItem('weather_api_key') || '0DLJ6yf5JtB%2Bcivbpv0WW3MqNT3agDfOu8qHWIE3cS3ti9yWLqpXfo8%2FsUmumDAfiIkFgkk7JB7tQYX7%2Bx3AMw%3D%3D';

// 익산 지역 좌표 (기상청 단기예보 API 기준)
// 익산시 위경도: 위도 35.9°~36.0°, 경도 126.9°~127.1°
// 익산시 중심 좌표: 위도 약 35.94°, 경도 약 126.95°
// 기상청 격자 좌표로 변환: nx=60, ny=127
const IKSAN_NX = 60;  // 익산 격자 X 좌표
const IKSAN_NY = 127; // 익산 격자 Y 좌표

// 기상청 단기예보 API URL (HTTPS 사용)
const FORECAST_API_URL = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst';

// 디버그 모드 (콘솔에 상세 정보 출력)
const DEBUG_MODE = true;

// 현재 시간 기준으로 base_date와 base_time 계산
function getBaseDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    
    // 기상청 API는 하루에 여러 번 업데이트됩니다 (0200, 0500, 0800, 1100, 1400, 1700, 2000, 2300)
    // 현재 시간보다 이전의 가장 최근 업데이트 시간을 찾아야 합니다
    const hours = now.getHours();
    let baseHour;
    
    if (hours < 2) {
        // 전날 23시 데이터 사용
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
            base_date: `${yesterday.getFullYear()}${String(yesterday.getMonth() + 1).padStart(2, '0')}${String(yesterday.getDate()).padStart(2, '0')}`,
            base_time: '2300'
        };
    } else if (hours < 5) {
        baseHour = '0200';
    } else if (hours < 8) {
        baseHour = '0500';
    } else if (hours < 11) {
        baseHour = '0800';
    } else if (hours < 14) {
        baseHour = '1100';
    } else if (hours < 17) {
        baseHour = '1400';
    } else if (hours < 20) {
        baseHour = '1700';
    } else if (hours < 23) {
        baseHour = '2000';
    } else {
        baseHour = '2300';
    }
    
    return {
        base_date: `${year}${month}${day}`,
        base_time: baseHour
    };
}

// 날씨 아이콘 매핑
function getWeatherIcon(category, value) {
    if (category === 'SKY') {
        // 하늘상태: 1=맑음, 3=구름많음, 4=흐림
        if (value === '1') return '☀️';
        if (value === '3') return '⛅';
        if (value === '4') return '☁️';
    }
    if (category === 'PTY') {
        // 강수형태: 0=없음, 1=비, 2=비/눈, 3=눈, 4=소나기
        if (value === '1') return '🌧️';
        if (value === '2') return '🌨️';
        if (value === '3') return '❄️';
        if (value === '4') return '🌦️';
    }
    return '☀️';
}

// 날씨 설명 텍스트
function getWeatherDescription(sky, pty) {
    if (pty === '1') return '비';
    if (pty === '2') return '비/눈';
    if (pty === '3') return '눈';
    if (pty === '4') return '소나기';
    if (sky === '1') return '맑음';
    if (sky === '3') return '구름많음';
    if (sky === '4') return '흐림';
    return '맑음';
}

// API 호출
async function fetchWeatherData() {
    // 로딩 상태 표시
    showLoadingState();
    
    if (!SERVICE_KEY || SERVICE_KEY === 'YOUR_SERVICE_KEY_HERE') {
        const errorMsg = '⚠️ API 키가 설정되지 않았습니다.\n\n' +
                        '1. 공공데이터포털(data.go.kr)에서 "기상청_단기예보" 서비스를 신청하세요\n' +
                        '2. 발급받은 인증키를 위의 입력 필드에 입력하고 저장하세요\n' +
                        '3. 또는 script.js 파일의 SERVICE_KEY에 직접 입력할 수 있습니다';
        showError(errorMsg);
        hideLoadingState();
        
        // API 키 입력 UI 표시
        const apiKeySection = document.getElementById('apiKeySection');
        if (apiKeySection) {
            apiKeySection.style.display = 'block';
        }
        return;
    }

    const { base_date, base_time } = getBaseDateTime();
    
    if (DEBUG_MODE) {
        console.log('API 호출 정보:', { base_date, base_time, nx: IKSAN_NX, ny: IKSAN_NY });
    }
    
    // 기상청 API 호출 URL 구성
    // serviceKey는 이미 URL 인코딩되어 있으므로 그대로 사용
    // 다른 파라미터는 URLSearchParams로 인코딩
    const params = new URLSearchParams({
        pageNo: '1',
        numOfRows: '1000',
        dataType: 'JSON',
        base_date: base_date,
        base_time: base_time,
        nx: String(IKSAN_NX),
        ny: String(IKSAN_NY)
    });
    
    // serviceKey는 이미 인코딩되어 있으므로 그대로 사용 (중복 인코딩 방지)
    const apiUrl = `${FORECAST_API_URL}?serviceKey=${SERVICE_KEY}&${params}`;
    
    if (DEBUG_MODE) {
        console.log('API URL:', apiUrl.replace(SERVICE_KEY, '***'));
        console.log('base_date:', base_date, 'base_time:', base_time);
        console.log('현재 날짜/시간:', new Date().toLocaleString('ko-KR'));
    }

    try {
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            // 응답 본문도 확인
            let errorDetail = '';
            try {
                const errorData = await response.text();
                errorDetail = errorData;
                if (DEBUG_MODE) {
                    console.error('에러 응답 본문:', errorDetail);
                }
            } catch (e) {
                // 응답 본문 읽기 실패 시 무시
            }
            
            throw new Error(`HTTP 오류: ${response.status} ${response.statusText}${errorDetail ? '\n응답: ' + errorDetail.substring(0, 200) : ''}`);
        }
        
        const data = await response.json();
        
        if (DEBUG_MODE) {
            console.log('API 응답:', data);
        }
        
        // 응답 구조 확인
        if (!data.response) {
            throw new Error('API 응답 형식이 올바르지 않습니다. 응답을 확인하세요.');
        }
        
        if (data.response.header.resultCode !== '00') {
            const errorMsg = data.response.header.resultMsg || '알 수 없는 오류';
            throw new Error(`API 오류 (코드: ${data.response.header.resultCode}): ${errorMsg}`);
        }

        if (!data.response.body || !data.response.body.items) {
            throw new Error('날씨 데이터가 없습니다. base_date와 base_time을 확인하세요.');
        }

        const items = data.response.body.items.item;
        
        if (!items || items.length === 0) {
            throw new Error('날씨 데이터 항목이 없습니다.');
        }
        
        if (DEBUG_MODE) {
            console.log('받은 데이터 항목 수:', items.length);
        }
        
        processWeatherData(items);
        updateLastUpdateTime();
        hideLoadingState();
    } catch (error) {
        console.error('날씨 데이터 가져오기 실패:', error);
        console.error('에러 상세:', error.stack);
        
        let errorMessage = `날씨 정보를 불러오는데 실패했습니다.\n\n`;
        errorMessage += `오류: ${error.message}\n\n`;
        errorMessage += `해결 방법:\n`;
        errorMessage += `1. API 키가 올바른지 확인하세요\n`;
        errorMessage += `2. 브라우저 콘솔(F12)에서 상세 오류를 확인하세요\n`;
        errorMessage += `3. 인터넷 연결을 확인하세요\n`;
        errorMessage += `4. CORS 오류인 경우 로컬 서버를 사용하세요 (python -m http.server 8000)`;
        
        showError(errorMessage);
        hideLoadingState();
    }
}

// 날씨 데이터 처리
function processWeatherData(items) {
    const now = new Date();
    const currentHour = String(now.getHours()).padStart(2, '0') + '00';
    const today = now.toISOString().split('T')[0].replace(/-/g, '');
    
    if (DEBUG_MODE) {
        console.log('처리 중인 날짜/시간:', { today, currentHour });
    }
    
    // 현재 날씨 정보 추출
    let currentTemp = null;
    let feelsLike = null;
    let humidity = null;
    let pop = null;
    let windSpeed = null;
    let sky = null;
    let pty = null;
    
    // 현재 시간에 가장 가까운 데이터 찾기 (정확히 일치하지 않을 수 있음)
    let closestTime = null;
    let minTimeDiff = Infinity;
    
    // 시간별 예보 데이터
    const hourlyData = [];
    const dailyData = {};
    
    // 먼저 현재 시간에 가장 가까운 시간 찾기
    items.forEach(item => {
        if (item.fcstDate === today) {
            const timeDiff = Math.abs(parseInt(item.fcstTime) - parseInt(currentHour));
            if (timeDiff < minTimeDiff) {
                minTimeDiff = timeDiff;
                closestTime = item.fcstTime;
            }
        }
    });
    
    if (DEBUG_MODE && closestTime) {
        console.log('가장 가까운 예보 시간:', closestTime, '(현재:', currentHour + ')');
    }
    
    // 현재 시간 또는 가장 가까운 시간의 데이터 사용
    const targetTime = closestTime || currentHour;
    
    items.forEach(item => {
        const fcstDate = item.fcstDate;
        const fcstTime = item.fcstTime;
        const category = item.category;
        const value = item.fcstValue;
        
        // 현재 날짜의 가장 가까운 시간 데이터 추출
        if (fcstDate === today && fcstTime === targetTime) {
            if (category === 'TMP') currentTemp = value;
            if (category === 'REH') humidity = value;
            if (category === 'POP') pop = value;
            if (category === 'WSD') windSpeed = value;
            if (category === 'SKY') sky = value;
            if (category === 'PTY') pty = value;
        }
        
        // 체감온도는 현재 시간 기준으로 찾기
        if (fcstDate === today && fcstTime === targetTime && category === 'TMP') {
            // TMP를 기반으로 대략적인 체감온도 계산 (간단한 공식)
            feelsLike = value; // 실제로는 WSD와 함께 계산해야 하지만, 여기서는 간단히 TMP 사용
        }
        
        // 시간별 예보 (오늘 및 내일 시간대)
        const targetHourInt = parseInt(targetTime);
        if (fcstDate === today && parseInt(fcstTime) >= targetHourInt) {
            const timeKey = `${fcstDate}_${fcstTime}`;
            if (!hourlyData.find(h => h.timeKey === timeKey)) {
                hourlyData.push({
                    timeKey: timeKey,
                    date: fcstDate,
                    time: fcstTime,
                    temp: null,
                    sky: null,
                    pty: null,
                    pop: null
                });
            }
            
            const hourItem = hourlyData.find(h => h.timeKey === timeKey);
            if (category === 'TMP') hourItem.temp = value;
            if (category === 'SKY') hourItem.sky = value;
            if (category === 'PTY') hourItem.pty = value;
            if (category === 'POP') hourItem.pop = value;
        }
        
        // 일별 예보 (최대 3일)
        if (fcstTime === '1200' || fcstTime === '1500') { // 낮 시간대 데이터 사용
            if (!dailyData[fcstDate]) {
                dailyData[fcstDate] = {
                    date: fcstDate,
                    tempMax: null,
                    tempMin: null,
                    sky: null,
                    pty: null,
                    pop: null
                };
            }
            
            const dayItem = dailyData[fcstDate];
            if (category === 'TMX') dayItem.tempMax = value;
            if (category === 'TMN') dayItem.tempMin = value;
            if (category === 'SKY' && !dayItem.sky) dayItem.sky = value;
            if (category === 'PTY' && !dayItem.pty) dayItem.pty = value;
            if (category === 'POP' && !dayItem.pop) dayItem.pop = value;
        }
    });
    
    // 현재 날씨 표시
    displayCurrentWeather(currentTemp, feelsLike, humidity, pop, windSpeed, sky, pty);
    
    // 시간별 예보 표시 (최대 12시간)
    displayHourlyForecast(hourlyData.slice(0, 12));
    
    // 일별 예보 표시
    displayDailyForecast(Object.values(dailyData).slice(0, 3));
}

// 현재 날씨 표시
function displayCurrentWeather(temp, feelsLike, humidity, pop, windSpeed, sky, pty) {
    const loadingEl = document.getElementById('currentLoading');
    const contentEl = document.getElementById('currentWeather');
    
    if (temp === null) {
        loadingEl.textContent = '현재 날씨 정보를 가져올 수 없습니다.';
        return;
    }
    
    loadingEl.style.display = 'none';
    contentEl.style.display = 'block';
    
    document.getElementById('currentTemp').textContent = temp;
    document.getElementById('feelsLike').textContent = feelsLike ? `${feelsLike}°C` : '--°C';
    document.getElementById('humidity').textContent = humidity ? `${humidity}%` : '--%';
    document.getElementById('pop').textContent = pop ? `${pop}%` : '--%';
    document.getElementById('windSpeed').textContent = windSpeed ? `${windSpeed}m/s` : '--m/s';
    
    const icon = getWeatherIcon(pty !== '0' ? 'PTY' : 'SKY', pty !== '0' ? pty : sky);
    document.getElementById('weatherIcon').textContent = icon;
    
    const description = getWeatherDescription(sky || '1', pty || '0');
    document.getElementById('weatherDesc').textContent = description;
}

// 시간별 예보 표시
function displayHourlyForecast(hourlyData) {
    const loadingEl = document.getElementById('hourlyLoading');
    const forecastEl = document.getElementById('hourlyForecast');
    
    if (hourlyData.length === 0) {
        loadingEl.textContent = '시간별 예보 정보를 가져올 수 없습니다.';
        return;
    }
    
    loadingEl.style.display = 'none';
    forecastEl.style.display = 'flex';
    forecastEl.innerHTML = '';
    
    hourlyData.forEach(item => {
        if (item.temp === null) return;
        
        const timeStr = `${item.time.substring(0, 2)}시`;
        const icon = getWeatherIcon(item.pty !== '0' ? 'PTY' : 'SKY', item.pty !== '0' ? item.pty : item.sky);
        
        const hourItem = document.createElement('div');
        hourItem.className = 'hourly-item';
        hourItem.innerHTML = `
            <div class="time">${timeStr}</div>
            <div class="icon">${icon}</div>
            <div class="temp">${item.temp}°C</div>
            ${item.pop ? `<div class="pop">강수 ${item.pop}%</div>` : ''}
        `;
        forecastEl.appendChild(hourItem);
    });
}

// 일별 예보 표시
function displayDailyForecast(dailyData) {
    const loadingEl = document.getElementById('dailyLoading');
    const forecastEl = document.getElementById('dailyForecast');
    
    if (dailyData.length === 0) {
        loadingEl.textContent = '일별 예보 정보를 가져올 수 없습니다.';
        return;
    }
    
    loadingEl.style.display = 'none';
    forecastEl.style.display = 'grid';
    forecastEl.innerHTML = '';
    
    dailyData.forEach(item => {
        const date = new Date(
            parseInt(item.date.substring(0, 4)),
            parseInt(item.date.substring(4, 6)) - 1,
            parseInt(item.date.substring(6, 8))
        );
        
        const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${getDayName(date.getDay())}`;
        const icon = getWeatherIcon(item.pty !== '0' ? 'PTY' : 'SKY', item.pty !== '0' ? item.pty : item.sky);
        const tempRange = item.tempMax && item.tempMin 
            ? `${item.tempMin}° / ${item.tempMax}°` 
            : '--';
        const description = getWeatherDescription(item.sky || '1', item.pty || '0');
        
        const dayItem = document.createElement('div');
        dayItem.className = 'daily-item';
        dayItem.innerHTML = `
            <div class="date">${dateStr}</div>
            <div class="icon">${icon}</div>
            <div class="temp-range">${tempRange}</div>
            <div class="description">${description}</div>
            ${item.pop ? `<div class="pop">강수확률 ${item.pop}%</div>` : ''}
        `;
        forecastEl.appendChild(dayItem);
    });
}

// 요일 이름 반환
function getDayName(dayIndex) {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return days[dayIndex];
}

// 마지막 업데이트 시간 표시
function updateLastUpdateTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('updateTime').textContent = `마지막 업데이트: ${timeStr}`;
}

// 로딩 상태 표시
function showLoadingState() {
    document.getElementById('currentLoading').style.display = 'block';
    document.getElementById('currentWeather').style.display = 'none';
    document.getElementById('hourlyLoading').style.display = 'block';
    document.getElementById('hourlyForecast').style.display = 'none';
    document.getElementById('dailyLoading').style.display = 'block';
    document.getElementById('dailyForecast').style.display = 'none';
}

// 로딩 상태 숨기기
function hideLoadingState() {
    // 각 섹션은 데이터 표시 시 자동으로 숨겨짐
}

// 에러 표시
function showError(message) {
    // 기존 에러 제거
    const existingError = document.querySelector('.error');
    if (existingError) {
        existingError.remove();
    }
    
    const container = document.querySelector('.container');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.style.whiteSpace = 'pre-line'; // 줄바꿈 허용
    errorDiv.textContent = message;
    container.insertBefore(errorDiv, container.querySelector('main'));
    
    // 10초 후 자동 제거 (선택사항)
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.style.opacity = '0';
            errorDiv.style.transition = 'opacity 0.5s';
            setTimeout(() => errorDiv.remove(), 500);
        }
    }, 10000);
}

// API 키 저장
function saveApiKey() {
    const apiKeyInput = document.getElementById('apiKeyInput');
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
        alert('API 키를 입력해주세요.');
        return;
    }
    
    SERVICE_KEY = apiKey;
    localStorage.setItem('weather_api_key', apiKey);
    
    const apiKeySection = document.getElementById('apiKeySection');
    apiKeySection.style.display = 'none';
    
    // 날씨 데이터 다시 가져오기
    fetchWeatherData();
}

// 페이지 로드 시 날씨 데이터 가져오기
document.addEventListener('DOMContentLoaded', () => {
    // API 키가 설정되지 않았으면 입력 UI 표시
    if (SERVICE_KEY === 'YOUR_SERVICE_KEY_HERE' || !SERVICE_KEY) {
        const apiKeySection = document.getElementById('apiKeySection');
        const apiKeyInput = document.getElementById('apiKeyInput');
        
        apiKeySection.style.display = 'block';
        apiKeyInput.value = '';
        
        // 저장된 키가 있으면 입력 필드에 표시
        if (localStorage.getItem('weather_api_key')) {
            apiKeyInput.value = localStorage.getItem('weather_api_key');
        }
        
        // 저장 버튼 이벤트
        document.getElementById('saveApiKey').addEventListener('click', saveApiKey);
        
        // Enter 키로도 저장 가능
        apiKeyInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveApiKey();
            }
        });
    } else {
        // API 키가 있으면 바로 데이터 가져오기
        fetchWeatherData();
    }
    
    // 10분마다 자동 업데이트
    setInterval(() => {
        if (SERVICE_KEY !== 'YOUR_SERVICE_KEY_HERE' && SERVICE_KEY) {
            fetchWeatherData();
        }
    }, 10 * 60 * 1000);
});
