document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search-input");
  const movieGrid = document.getElementById("movie-grid");
  let debounceTimer;

  const initialCards = document.querySelectorAll(".movie-card");
  initialCards.forEach((card, index) => {
    // Kartlara başlangıç sınıfını veriyoruz
    card.classList.add("initial-state");

    // CSS'teki gecikmelerin çalışması için her birini ayrı setTimeout ile tetikliyoruz
    setTimeout(() => {
      card.classList.add("animate-in");
    }, 50 * index); // Her kart bir sonrakinden 50ms sonra başlar
  });

  // Arama input'una her harf girildiğinde bu fonksiyon çalışacak
  searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.trim();

    // Debouncing: Kullanıcının yazmayı bitirmesini beklemek için
    // her tuşa basıldığında önceki zamanlayıcıyı temizle
    clearTimeout(debounceTimer);

    // 300 milisaniye sonra arama isteğini gönder
    debounceTimer = setTimeout(() => {
      fetchMovies(searchTerm);
    }, 300);
  });

  // Sunucuya asenkron istek gönderen fonksiyon
  async function fetchMovies(query) {
    try {
      // Yeni API endpoint'imize istek atıyoruz
      const response = await fetch(`/api/search?q=${query}`);
      const movies = await response.json();
      renderMovies(movies);
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  }

  // Gelen film verileriyle HTML'i güncelleyen fonksiyon
  function renderMovies(movies) {
    // Önce mevcut film listesini temizle
    const movieGrid = document.getElementById("movie-grid");
    movieGrid.innerHTML = "";

    if (movies.length === 0) {
      movieGrid.innerHTML =
        '<p class="lead text-center col-12">No movies found matching your search.</p>';
      return;
    }

    movies.forEach((movie, index) => {
      const colDiv = document.createElement("div");
      colDiv.className = "col-12 col-sm-6 col-md-4 col-lg-3";

      // Kartın HTML'ini oluşturuyoruz
      const movieCardHTML = `
          <a href="/edit/${movie._id}" class="movie-card-link">
            <div class="movie-card initial-state">
              <img src="${movie.posterUrl}" alt="${movie.title}" class="movie-card-img" />
              <div class="movie-card-overlay">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-card-hover-content">
                  <div class="movie-card-actions">
                    <span class="btn btn-sm btn-light"><i class="bi bi-pencil-fill"></i></span>
                    <form action="/delete/${movie._id}" method="POST" class="d-inline" onclick="event.stopPropagation();">
                      <button type="submit" class="btn btn-sm btn-danger"><i class="bi bi-trash-fill"></i></button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </a>
        `;

      colDiv.innerHTML = movieCardHTML;
      movieGrid.appendChild(colDiv);

      // Elemanı DOM'a ekledikten ÇOK KISA BİR SÜRE SONRA animasyon sınıfını ekliyoruz
      // Bu, tarayıcının geçişi (transition) algılamasını sağlar.
      setTimeout(() => {
        const movieCardDiv = colDiv.querySelector(".movie-card");
        if (movieCardDiv) {
          movieCardDiv.classList.add("animate-in");
        }
      }, 10); // 10 milisaniye gibi küçük bir gecikme yeterlidir.
    });
  }
});
