// مدیریت وضعیت برنامه
const AppState = {
    gmPoints: 0,
    currentGame: null,
    chests: {
        bronze: 0,
        silver: 0,
        gold: 0
    }
};

// بروزرسانی GM Points
function updateGMPoints(points) {
    AppState.gmPoints = points;
    document.getElementById('gmPoints').textContent = points;
    document.getElementById('currentGM').textContent = points;
    
    // بروزرسانی progress bar
    const progress = Math.min((points / 20) * 100, 100);
    document.getElementById('gmProgressBar').style.width = `${progress}%`;
    
    // فعال/غیرفعال کردن دکمه صندوقچه
    const openChestBtn = document.getElementById('openChestBtn');
    openChestBtn.disabled = points < 20;
    
    // تغییر رنگ progress bar بر اساس مقدار
    const progressBar = document.getElementById('gmProgressBar');
    if (points >= 20) {
        progressBar.style.background = 'linear-gradient(90deg, var(--gold), var(--dark-gold))';
    } else {
        progressBar.style.background = 'linear-gradient(90deg, var(--primary-green), var(--gold))';
    }
}

// افزودن GM
function addGMPoint() {
    const newPoints = AppState.gmPoints + 1;
    updateGMPoints(newPoints);
    
    // نمایش انیمیشن
    showGMAnimation();
    
    // نمایش اعلان در اولین امتیاز
    if (newPoints === 1) {
        showNotification('🎉 اولین امتیاز GM شما دریافت شد! ادامه دهید...');
    }
    
    // نمایش اعلان هنگام رسیدن به 20 امتیاز
    if (newPoints === 20) {
        showNotification('🎊 تبریک! شما می‌توانید صندوقچه را باز کنید!');
    }
}

// انیمیشن GM
function showGMAnimation() {
    const gmElement = document.getElementById('gmPoints');
    gmElement.style.transform = 'scale(1.5)';
    gmElement.style.color = 'var(--primary-green)';
    
    setTimeout(() => {
        gmElement.style.transform = 'scale(1)';
        gmElement.style.color = '';
    }, 500);
}

// شبیه‌سازی بازی برای تست
function simulateGameWin() {
    if (!userAddress) {
        showNotification('لطفاً اول به متامسک وصل شوید', true);
        return;
    }
    
    // افزودن امتیاز GM
    addGMPoint();
    
    // شبیه‌سازی بردن جایزه
    const smallWin = Math.random() < 0.7; // 70% شانس برد کوچک
    if (smallWin) {
        showNotification('🎯 بردی! 1 امتیاز GM دریافت کردی');
    }
}

// اضافه کردن دکمه تست برای توسعه (بعداً حذف می‌شود)
function addTestButton() {
    const testButton = document.createElement('button');
    testButton.textContent = 'تست برد بازی';
    testButton.style.position = 'fixed';
    testButton.style.bottom = '10px';
    testButton.style.left = '10px';
    testButton.style.zIndex = '1000';
    testButton.style.background = 'var(--gold)';
    testButton.style.color = 'black';
    testButton.style.padding = '10px';
    testButton.style.border = 'none';
    testButton.style.borderRadius = '5px';
    testButton.style.cursor = 'pointer';
    testButton.onclick = simulateGameWin;
    
    document.body.appendChild(testButton);
}

// مقداردهی اولیه
document.addEventListener('DOMContentLoaded', function() {
    console.log('برنامه راه‌اندازی شد');
    updateGMPoints(0);
    
    // اضافه کردن دکمه تست (فقط برای توسعه)
    addTestButton();
});