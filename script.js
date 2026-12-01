const imageStrip = document.getElementById('imageStrip');
const scrollContainer = document.getElementById('scrollContainer');
const loadingScreen = document.getElementById('loadingScreen');
const loadingProgress = document.getElementById('loadingProgress');

let scrollY = 0;
let velocity = 0;
let sectionHeight = 0;
let imageContainers = [];
let imageTitleElements = [];
let imageHeights = [];
let isInitialized = false;
let cumulativeHeights = [];
let totalStripHeight = 0;
let isDragging = false;
let startY = 0;
let startScrollY = 0;
let lastMoveY = 0;
let wheelAccumulator = 0;
const WHEEL_THRESHOLD = 5;

const waveConfig = {
    amplitude: 40,
    frequency: 0.006,
    phase: 0
};

const imageUrls = [
    'images/00_Interstellar__film.jpg',
    'images/01_Inception.jpg',
    'images/02_The_Matrix.png',
    'images/03_Pulp_Fiction.jpg',
    'images/04_Forrest_Gump.jpg',
    'images/05_Gladiator__2000_film.png',
    'images/06_The_Dark_Knight.jpg',
    'images/07_Blade_Runner_2049.png',
    'images/08_Dune__2021_film.jpg',
    'images/09_Amelie.jpg',
    'images/10_Seven__1995_film.jpg',
    'images/11_The_Silence_of_the_Lambs__film.jpg',
    'images/12_Back_to_the_Future.jpg',
    'images/13_Jurassic_Park__film.jpg',
    'images/14_Terminator_2__Judgment_Day.png',
    'images/15_Alien__film.jpg',
    'images/16_Goodfellas.jpg',
    'images/17_Fight_Club.jpg',
    'images/18_The_Godfather.jpg',
    'images/19_The_Shawshank_Redemption.jpg',
    'images/20_Schindler_s_List.jpg',
    'images/21_Oppenheimer__film.jpg',
    'images/22_Whiplash__2014_film.jpg',
    'images/23_La_La_Land.png',
    'images/24_Joker__2019_film.jpg',
    'images/25_Mad_Max__Fury_Road.jpg',
    'images/26_The_Grand_Budapest_Hotel.png',
    'images/27_Parasite__2019_film.png',
    'images/28_Oldboy__2003_film.jpg',
    'images/29_City_of_God__2002_film.jpg',
    'images/30_Prisoners__2013_film.jpg',
    'images/31_The_Shining__film.jpg',
    'images/32_Taxi_Driver.jpg',
    'images/33_Scarface__1983_film.jpg',
    'images/34_Call_Me_by_Your_Name.jpg'
];

const movieTitles = [
    'Интерстеллар', 'Начало', 'Матрица', 'Криминальное чтиво', 'Форрест Гамп',
    'Гладиатор', 'Тёмный рыцарь', 'Бегущий по лезвию 2049', 'Дюна', 'Амели',
    'Семь', 'Молчание ягнят', 'Назад в будущее', 'Парк Юрского периода', 'Терминатор 2: Судный день',
    'Чужой', 'Славные парни', 'Бойцовский клуб', 'Крёстный отец', 'Побег из Шоушенка',
    'Список Шиндлера', 'Оппенгеймер', 'Одержимость', 'Ла-Ла Ленд', 'Джокер',
    'Безумный Макс: Дорога ярости', 'Отель «Гранд Будапешт»', 'Паразиты', 'Олдбой', 'Город бога',
    'Пленницы', 'Сияние', 'Таксист', 'Лицо со шрамом', 'Зови меня своим именем'
];

function init() {
    createImageContainers();
    const images = Array.from(document.querySelectorAll('img'));
    let loadedCount = 0;
    const totalImages = images.length;

    function updateProgress() {
        const percent = Math.round((loadedCount / totalImages) * 100);
        loadingProgress.textContent = percent + '%';
    }

    images.forEach(img => {
        if (img.complete) {
            loadedCount++;
            updateProgress();
            if (loadedCount === totalImages) {
                onImagesLoaded();
            }
        } else {
            img.addEventListener('load', () => {
                loadedCount++;
                updateProgress();
                if (loadedCount === totalImages) {
                    onImagesLoaded();
                }
            });
            img.addEventListener('error', () => {
                loadedCount++;
                updateProgress();
                if (loadedCount === totalImages) {
                    onImagesLoaded();
                }
            });
        }
    });

    if (loadedCount === totalImages) {
        onImagesLoaded();
    }
}

function createImageContainers() {
    const numImages = imageUrls.length;
    for (let section = 0; section < 3; section++) {
        for (let i = 0; i < numImages; i++) {
            const container = document.createElement('div');
            container.className = 'image-container';
            const img = document.createElement('img');
            img.src = imageUrls[i];
            img.alt = movieTitles[i];
            img.loading = 'eager';
            container.appendChild(img);
            const title = document.createElement('div');
            title.className = 'image-title';
            title.textContent = movieTitles[i];
            container.appendChild(title);
            imageStrip.appendChild(container);
            imageContainers.push(container);
            imageTitleElements.push(title);
            imageHeights.push(310);
        }
    }
}

function onImagesLoaded() {
    const numImages = imageUrls.length;
    const totalImages = numImages * 3;
    for (let i = 0; i < totalImages; i++) {
        const img = imageContainers[i].querySelector('img');
        if (img && img.naturalWidth && img.naturalHeight) {
            const containerWidth = 300;
            const displayHeight = containerWidth * (img.naturalHeight / img.naturalWidth);
            imageHeights[i] = displayHeight + 10;
        }
    }
    cumulativeHeights = [];
    let cumul = 0;
    for (let i = 0; i < imageHeights.length; i++) {
        cumulativeHeights.push(cumul);
        cumul += imageHeights[i];
    }
    totalStripHeight = cumul;
    sectionHeight = imageHeights.slice(0, numImages).reduce((sum, h) => sum + h, 0);
    scrollY = -sectionHeight;
    isInitialized = true;
    updatePositions();
    loadingScreen.classList.add('hidden');
    setTimeout(() => {
        loadingScreen.style.display = 'none';
    }, 900);
}

function updatePositions() {
    if (!isInitialized) return;
    const numImages = imageUrls.length;
    if (scrollY < -sectionHeight * 2) {
        scrollY += sectionHeight;
    } else if (scrollY > -sectionHeight) {
        scrollY -= sectionHeight;
    }
    imageStrip.style.transform = `translateX(-50%) translateY(${scrollY}px)`;
    const len = imageContainers.length;
    const viewportCenter = window.innerHeight / 2;
    const titleFadeRange = window.innerHeight * 0.55;
    for (let i = 0; i < len; i++) {
        const container = imageContainers[i];
        const imageY = cumulativeHeights[i] + scrollY;
        const waveOffset = Math.sin(imageY * waveConfig.frequency + (i % numImages) * 0.1 + waveConfig.phase) * waveConfig.amplitude;
        container.style.transform = `translateX(${waveOffset}px)`;
        const title = imageTitleElements[i];
        const centerY = imageY + imageHeights[i] / 2;
        const distance = Math.abs(centerY - viewportCenter);
        const factor = Math.max(0, 1 - distance / titleFadeRange);
        const eased = factor * factor * (3 - 2 * factor);
        title.style.opacity = (0.12 + 0.88 * eased).toFixed(3);
        title.style.fontSize = (18 + 32 * eased).toFixed(1) + 'px';
    }
}

const AUTO_SCROLL_SPEED = 0.35;
const AUTO_SCROLL_IDLE_MS = 3000;
let lastInteractionTime = 0;

function loop() {
    if (isInitialized && !isDragging) {
        if (Math.abs(velocity) >= 0.1) {
            velocity *= 0.96;
            scrollY += velocity;
        } else {
            velocity = 0;
            if (Date.now() - lastInteractionTime > AUTO_SCROLL_IDLE_MS) {
                scrollY += AUTO_SCROLL_SPEED;
            }
        }
        updatePositions();
    }
    requestAnimationFrame(loop);
}

function handleWheel(e) {
    e.preventDefault();
    lastInteractionTime = Date.now();
    const delta = e.deltaY;
    wheelAccumulator += delta;
    if (Math.sign(wheelAccumulator) !== Math.sign(delta)) {
        wheelAccumulator = delta;
        return;
    }
    if (Math.abs(wheelAccumulator) < WHEEL_THRESHOLD) {
        return;
    }
    const sensitivity = 1.2;
    const finalDelta = wheelAccumulator * sensitivity;
    velocity -= finalDelta;
    velocity = Math.max(-25, Math.min(25, velocity));
    wheelAccumulator = 0;
}

function handleMouseDown(e) {
    isDragging = true;
    lastInteractionTime = Date.now();
    startY = e.clientY || e.touches[0].clientY;
    startScrollY = scrollY;
    lastMoveY = startY;
    scrollContainer.classList.add('dragging');
    velocity = 0;
    wheelAccumulator = 0;
    e.preventDefault();
}

function handleMouseMove(e) {
    if (!isDragging) return;
    const currentY = e.clientY || e.touches[0].clientY;
    const deltaY = currentY - startY;
    scrollY = startScrollY + deltaY;
    updatePositions();
    velocity = (currentY - lastMoveY) * 0.6;
    lastMoveY = currentY;
}

function handleMouseUp() {
    if (!isDragging) return;
    isDragging = false;
    lastInteractionTime = Date.now();
    scrollContainer.classList.remove('dragging');
    if (Math.abs(velocity) <= 0.3) {
        velocity = 0;
    }
}

function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        lastInteractionTime = Date.now();
        velocity += 8;
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        lastInteractionTime = Date.now();
        velocity -= 8;
    }
}

window.addEventListener('load', init);
requestAnimationFrame(loop);

const categoryMenu = document.getElementById('categoryMenu');
const categoryItems = Array.from(categoryMenu.querySelectorAll('.category-item'));

categoryMenu.addEventListener('mouseover', (e) => {
    const item = e.target.closest('.category-item');
    if (!item) return;
    const hoverIdx = categoryItems.indexOf(item);
    categoryItems.forEach((el, idx) => {
        const d = Math.abs(idx - hoverIdx);
        const falloff = d === 0 ? 1 : Math.pow(0.45, d);
        el.style.opacity = d === 0 ? '1' : (0.32 * Math.pow(0.45, d - 1)).toFixed(3);
        el.style.marginTop = d <= 1 ? '12px' : Math.max(0, 12 - 5 * (d - 2)) + 'px';
        el.style.transform = `scale(${(1 + 0.18 * falloff).toFixed(3)}) translateX(${(6 * falloff).toFixed(1)}px)`;
    });
});

categoryMenu.addEventListener('mouseleave', () => {
    categoryItems.forEach(el => {
        el.style.opacity = '';
        el.style.marginTop = '';
        el.style.transform = '';
    });
});

categoryMenu.addEventListener('click', (e) => {
    const item = e.target.closest('.category-item');
    if (!item) return;
    e.preventDefault();
    categoryItems.forEach(el => el.classList.remove('active'));
    item.classList.add('active');
});
window.addEventListener('wheel', handleWheel, { passive: false });
scrollContainer.addEventListener('mousedown', handleMouseDown);
scrollContainer.addEventListener('touchstart', handleMouseDown, { passive: false });
document.addEventListener('mousemove', handleMouseMove);
document.addEventListener('touchmove', handleMouseMove, { passive: false });
document.addEventListener('mouseup', handleMouseUp);
document.addEventListener('touchend', handleMouseUp);
document.addEventListener('keydown', handleKeyDown);
window.addEventListener('resize', updatePositions);
scrollContainer.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});
