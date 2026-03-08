  const API_KEY = 'e218bdc152f2a05e29b46c19ca2d04dd';
  const BASE_URL = 'https://api.themoviedb.org/3';

  const categoryMap = {
    //카테고리 코드
    popular: `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=ko`,
    korean: `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ko&with_original_language=ko&certification_country=KR&certification.lte=15`,
    foreign: `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ko&with_original_language=en`,
    action: `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ko&with_genres=28`,
    horror: `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ko&with_genres=27`
  };

  const resultList = document.getElementById('resultList');
  const recommendList = document.getElementById('recommendList');
  const recommendTitle = document.getElementById('recommendTitle');
  const searchInput = document.getElementById('searchInput');
  const trackTitle = document.querySelector('h1');
  const movieModal = document.getElementById('movieModal');


  let currentCategoryMovies = [];

  function loadRecommendedMovies() {
    //인기영화 3개 랜덤 추천
    fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=ko&include_adult=false`)
      .then(res => res.json())
      .then(data => {
        const shuffled = data.results.sort(() => 0.5 - Math.random());
        renderMovies(shuffled.slice(0, 3), recommendList, true);
        recommendTitle.style.display = 'block';
        resultList.innerHTML = '';
      });
  }

  window.addEventListener('DOMContentLoaded', loadRecommendedMovies);

  trackTitle.addEventListener('click', () => {
    searchInput.value = '';
    loadRecommendedMovies();
  });
  // 검색 버튼 클릭 시 이벤트 리스너: 검색어를 기반으로 영화를 검색합니다. 검색기능
  document.getElementById('searchBtn').addEventListener('click', () => {
    const query = searchInput.value.trim(); // 검색어 앞뒤 공백을 제거합니다.
    if (!query) return; // 검색어가 없으면 함수를 종료합니다.

    recommendList.innerHTML = ''; // 추천 목록을 비웁니다.
    recommendTitle.style.display = 'none'; // 추천 제목을 숨깁니다.

    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=ko&include_adult=false&query=${encodeURIComponent(query)}`;
    fetchMovies(url, resultList);
  });

  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      const baseUrl = categoryMap[type];

      recommendList.innerHTML = '';
      recommendTitle.style.display = 'none';
      fetchCategoryMovies(baseUrl, resultList);
    });
  });

  function fetchCategoryMovies(urlBase, targetList) {
    // 1에서 10 사이의 무작위 페이지 번호 두 개를 생성합니다.
    const randomPage1 = Math.floor(Math.random() * 10) + 1;
    const randomPage2 = Math.floor(Math.random() * 10) + 1;
    const url1 = `${urlBase}&page=${randomPage1}&include_adult=false`; // 첫 번째 페이지 URL
    const url2 = `${urlBase}&page=${randomPage2}&include_adult=false`; // 두 번째 페이지 URL

    // 두 개의 API 호출을 동시에 실행합니다.
    Promise.all([fetch(url1), fetch(url2)])
      .then(responses => Promise.all(responses.map(r => r.json()))) // 두 응답 모두 JSON으로 파싱합니다.
      .then(([data1, data2]) => {
        // 두 페이지의 결과를 합칩니다. (results가 없을 경우 빈 배열 사용)
        const combinedResults = [...(data1.results || []), ...(data2.results || [])];
        currentCategoryMovies = combinedResults; // 현재 카테고리 영화 목록을 업데이트합니다.
        renderMovies(combinedResults, targetList, false); // 합쳐진 영화를 렌더링합니다.
      });
  }

  function fetchMovies(url, targetList) {
    fetch(url)
      .then(res => res.json())
      .then(data => {
        currentCategoryMovies = data.results || [];
        renderMovies(currentCategoryMovies, targetList, false);
      });
  }

  function renderMovies(movies, targetList, isRecommendation = false) {
    targetList.innerHTML = ''; // 기존 목록 내용을 비웁니다.
    movies.forEach(movie => {
      const li = document.createElement('li'); // 새로운 <li> 요소를 생성합니다.
      if (movie.poster_path) { // 영화 포스터 이미지가 있는 경우에만 이미지를 추가합니다.
        const img = document.createElement('img'); // <img> 요소를 생성합니다.
        img.src = `https://image.tmdb.org/t/p/w200${movie.poster_path}`; // 포스터 이미지 URL 설정
        img.alt = movie.title; // 이미지 대체 텍스트 설정
        li.appendChild(img); // <li>에 이미지 추가
      }
      const title = document.createElement('span');
      title.textContent = movie.title;
      li.appendChild(title);

      li.addEventListener('click', () => {

        const selectedMovie = isRecommendation ? movie : randomMovieFromCurrent();
        showModal(selectedMovie);
      });

      targetList.appendChild(li);
    });
  }

  function randomMovieFromCurrent() {
    if (!currentCategoryMovies.length) return {};
    const randomIndex = Math.floor(Math.random() * currentCategoryMovies.length);
    return currentCategoryMovies[randomIndex];
  }
  function showModal(movie) {
    document.getElementById('modalTitle').textContent = movie.title || '제목 없음'; // 모달 제목 설정
    document.getElementById('modalDate').textContent = movie.release_date || '정보 없음'; // 개봉일 설정
    // 평점을 소수점 첫째 자리까지 표시하고, 없으면 '0 / 10'으로 설정
    document.getElementById('modalRating').textContent = (movie.vote_average ? movie.vote_average.toFixed(1) : '0') + ' / 10';
    document.getElementById('modalOverview').textContent = movie.overview || '설명이 없습니다.'; // 줄거리 설정
    movieModal.classList.add('show'); // 'show' 클래스를 추가하여 모달 애니메이션 시작
    movieModal.style.display = 'flex'; // 모달을 보이게 합니다.
  }

  function closeModal() {
    movieModal.classList.remove('show'); 
    movieModal.style.display = 'none'; 
  }

 
  // 문서 전체에 키보드 이벤트 리스너를 추가합니다.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { // 'Escape' 키를 누르면
      closeModal(); // 모달을 닫습니다.
    } else if (e.key === 'Enter') { // 'Enter' 키를 누르면
      const activeElement = document.activeElement; // 현재 활성화된 요소를 가져옵니다.
      if (activeElement === searchInput) { // 활성화된 요소가 검색 입력 필드인 경우
        document.getElementById('searchBtn').click(); // 검색 버튼을 클릭한 것과 동일한 효과를 냅니다.
      }
    }
  });
