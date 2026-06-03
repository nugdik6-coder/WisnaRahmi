document.addEventListener("DOMContentLoaded", () => {
    // --- 1. LOGIKA LOADING SCREEN ---
    const loadingScreen = document.getElementById('loading-screen');
    const loadingBar = document.getElementById('loading-bar');
    const heartFill = document.querySelector('.heart-fill-wrapper');
    const page1 = document.getElementById('page-1');
    
    let loadProgress = 0;
    const loadInterval = setInterval(() => {
        loadProgress += Math.floor(Math.random() * 15) + 5;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(loadInterval);
            
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    page1.classList.remove('hidden');
                }, 500); // Tunggu bentar sebelum munculin halaman utama
            }, 800); // Delay dikit pas loading mentok 100%
        }
        loadingBar.style.width = `${loadProgress}%`;
        heartFill.style.height = `${loadProgress}%`;
    }, 300);

    // --- 2. TRANSISI PAGE 1 KE PAGE 2 ---
    const btnNextPage1 = document.getElementById('btn-next-page1');
    const page2 = document.getElementById('page-2');
    const bgm = document.getElementById('bgm');

    btnNextPage1.addEventListener('click', () => {
        page1.classList.add('hidden');
        
        // Play lagu otomatis pas klik (kalo nggak di klik, browser nge-block autoplay)
        bgm.volume = 0.5; // Volume setengah biar enak
        bgm.play().catch(e => console.log("Audio autoplay diblokir browser, aman."));

        setTimeout(() => {
            page2.classList.remove('hidden');
            createParticles('particles-gallery');
        }, 1000);
    });

    // --- 3. LOGIKA GALLERY POLAROID ---
    const sliderContainer = document.getElementById('polaroid-slider');
    const btnPrev = document.getElementById('btn-prev-photo');
    const btnNext = document.getElementById('btn-next-photo');
    const btnToGame = document.getElementById('btn-to-game');
    
    // Setup 10 foto (pastiin lu taruh file foto1.png - foto10.png di folder assets)
    const totalPhotos = 10;
    let currentIndex = 0;
    let polaroids = [];

    // Generate HTML buat polaroidnya
    for (let i = 1; i <= totalPhotos; i++) {
        const div = document.createElement('div');
        div.className = 'polaroid';
        div.innerHTML = `<img src="foto${i}.png" alt="Kenangan ${i}">`;
        
        // Kalo lu mau polaroidnya pas di klik juga geser:
        div.addEventListener('click', () => {
            if(i - 1 > currentIndex) moveSlider('next');
            else if(i - 1 < currentIndex) moveSlider('prev');
        });

        sliderContainer.appendChild(div);
        polaroids.push(div);
    }

    function updateSlider() {
        polaroids.forEach((card, index) => {
            card.className = 'polaroid'; // reset class
            
            if (index === currentIndex) {
                card.classList.add('active');
            } else if (index === currentIndex + 1) {
                card.classList.add('next-1');
            } else if (index === currentIndex + 2) {
                card.classList.add('next-2');
            } else if (index === currentIndex - 1) {
                card.classList.add('prev-1');
            } else {
                card.classList.add('hidden-item');
            }
        });

        // Munculin tombol main game kalo udah di foto terakhir
        if (currentIndex === totalPhotos - 1) {
            btnToGame.classList.remove('hidden');
        }
    }

    function moveSlider(direction) {
        if (direction === 'next' && currentIndex < totalPhotos - 1) {
            currentIndex++;
        } else if (direction === 'prev' && currentIndex > 0) {
            currentIndex--;
        }
        updateSlider();
    }

    btnNext.addEventListener('click', () => moveSlider('next'));
    btnPrev.addEventListener('click', () => moveSlider('prev'));
    
    // Inisialisasi slider pertama kali
    updateSlider();

    // --- 4. TRANSISI KE GAME & LOGIKA GAME ---
    const page3 = document.getElementById('page-3');
    const gameArea = document.getElementById('game-area');
    const scoreDisplay = document.getElementById('score');
    const secretMessage = document.getElementById('secret-message');
    const btnRestart = document.getElementById('btn-restart');
    
    let score = 0;
    let targetScore = 20;
    let gameInterval;
    let isPlaying = false;

    btnToGame.addEventListener('click', () => {
        page2.classList.add('hidden');
        setTimeout(() => {
            page3.classList.remove('hidden');
            createParticles('particles-game');
            startGame();
        }, 1000);
    });

    const heartEmojis = ['💖', '🤍', '✨', '🎀', '💌'];

    function startGame() {
        score = 0;
        scoreDisplay.innerText = score;
        isPlaying = true;
        secretMessage.classList.add('hidden');
        gameArea.innerHTML = '';

        gameInterval = setInterval(createFallingHeart, 600); // Munculin hati tiap 0.6 detik
    }

    function createFallingHeart() {
        if (!isPlaying) return;

        const heart = document.createElement('div');
        heart.className = 'falling-heart';
        
        // Random emoji dari list
        heart.innerText = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
        
        // Posisi horizontal random (10% sampe 90% layar biar ga mentok pinggir)
        heart.style.left = Math.random() * 80 + 10 + 'vw';
        
        // Durasi jatuhnya random biar asik
        heart.style.animationDuration = Math.random() * 2 + 3 + 's';

        heart.addEventListener('mousedown', () => catchHeart(heart));
        heart.addEventListener('touchstart', (e) => {
            e.preventDefault(); // Biar ga scroll pas ngetap di HP
            catchHeart(heart);
        });

        gameArea.appendChild(heart);

        // Hapus hati dari DOM kalo udah selesai animasi jatuh (biar ga berat)
        setTimeout(() => {
            if (heart.parentElement) heart.remove();
        }, 5000);
    }

    function catchHeart(heartElement) {
        if (!isPlaying) return;
        
        score++;
        scoreDisplay.innerText = score;
        
        // Efek pop ringan
        heartElement.style.transform = 'scale(2)';
        heartElement.style.opacity = '0';
        
        setTimeout(() => {
            if(heartElement.parentElement) heartElement.remove();
        }, 200);

        if (score >= targetScore) {
            endGame();
        }
    }

    function endGame() {
        isPlaying = false;
        clearInterval(gameInterval);
        
        // Hapus sisa hati di layar
        const remainingHearts = document.querySelectorAll('.falling-heart');
        remainingHearts.forEach(h => h.remove());

        setTimeout(() => {
            secretMessage.classList.remove('hidden');
        }, 500);
    }

    btnRestart.addEventListener('click', () => {
        // Balik ke home (Page 1)
        secretMessage.classList.add('hidden');
        page3.classList.add('hidden');
        
        setTimeout(() => {
            page1.classList.remove('hidden');
            // Reset BGM & Slider
            bgm.currentTime = 0;
            currentIndex = 0;
            updateSlider();
            btnToGame.classList.add('hidden');
        }, 800);
    });

    // --- 5. EFEK PARTIKEL ROMANTIS ---
    function createParticles(containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = ''; // bersihin dulu sblm diisi
        
        for (let i = 0; i < 30; i++) {
            let particle = document.createElement('div');
            particle.className = 'particle';
            
            let size = Math.random() * 5 + 2;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            
            particle.style.animationDuration = `${Math.random() * 3 + 2}s`;
            particle.style.animationDelay = `${Math.random() * 2}s`;
            
            container.appendChild(particle);
        }
    }
});