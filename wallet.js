// تنظیمات ZenChain
const ZENCHAIN_CONFIG = {
    chainId: '0x20d8', // 8408 hexadecimal
    chainName: 'ZenChain Testnet',
    rpcUrls: ['https://zenchain-testnet.api.onfinality.io/public'],
    blockExplorerUrls: ['https://zentrace.io/'],
    nativeCurrency: {
        name: 'ZTC',
        symbol: 'ZTC',
        decimals: 18
    }
};

let provider;
let signer;
let userAddress;
let userBalance = '0';

// نمایش اعلان
function showNotification(message, isError = false) {
    const notification = document.getElementById('notification');
    const messageElement = document.getElementById('notificationMessage');
    
    messageElement.textContent = message;
    notification.style.display = 'block';
    notification.style.background = isError ? '#ff4444' : 'var(--primary-green)';
    
    setTimeout(() => {
        hideNotification();
    }, 5000);
}

function hideNotification() {
    document.getElementById('notification').style.display = 'none';
}

// اتصال به متامسک
async function connectWallet() {
    console.log('اتصال به متامسک در حال انجام...');
    
    if (typeof window.ethereum === 'undefined') {
        showNotification('لطفاً متامسک را نصب کنید!', true);
        return;
    }

    try {
        showNotification('در حال اتصال به متامسک...');
        
        // درخواست دسترسی به حساب‌ها
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts'
        });
        
        console.log('حساب‌های متصل:', accounts);
        
        // بررسی شبکه فعلی
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        console.log('Chain ID فعلی:', chainId);
        
        // اگر شبکه ZenChain نیست، تغییر شبکه
        if (chainId !== ZENCHAIN_CONFIG.chainId) {
            showNotification('در حال تغییر شبکه به ZenChain...');
            await switchToZenChain();
        }
        
        // ایجاد provider و signer
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        userAddress = await signer.getAddress();
        
        // گرفتن موجودی
        await updateBalance();
        
        // نمایش بخش‌های اصلی
        showMainSections();
        
        showNotification('اتصال موفقیت‌آمیز! خوش آمدید 🎉');
        console.log('اتصال موفقیت‌آمیز:', userAddress);
        
    } catch (error) {
        console.error('خطا در اتصال:', error);
        if (error.code === 4001) {
            showNotification('اتصال توسط کاربر لغو شد', true);
        } else {
            showNotification('اتصال ناموفق بود. لطفاً دوباره تلاش کنید.', true);
        }
    }
}

// تغییر به شبکه ZenChain
async function switchToZenChain() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: ZENCHAIN_CONFIG.chainId }]
        });
    } catch (switchError) {
        // اگر شبکه وجود ندارد، آن را اضافه کن
        if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [ZENCHAIN_CONFIG]
                });
            } catch (addError) {
                throw new Error('افزودن شبکه ZenChain ناموفق بود');
            }
        } else {
            throw switchError;
        }
    }
}

// بروزرسانی موجودی
async function updateBalance() {
    if (!signer) return;
    
    try {
        const balance = await signer.getBalance();
        userBalance = ethers.utils.formatEther(balance);
        
        document.getElementById('balanceAmount').textContent = 
            parseFloat(userBalance).toFixed(4);
            
        console.log('موجودی بروزرسانی شد:', userBalance);
            
    } catch (error) {
        console.error('خطا در دریافت موجودی:', error);
        showNotification('خطا در دریافت موجودی', true);
    }
}

// قطع اتصال
async function disconnectWallet() {
    provider = null;
    signer = null;
    userAddress = null;
    userBalance = '0';
    
    document.getElementById('connectSection').style.display = 'block';
    document.getElementById('gamesSection').style.display = 'none';
    document.getElementById('rewardsSection').style.display = 'none';
    document.getElementById('walletInfo').style.display = 'none';
    document.getElementById('connectButton').style.display = 'block';
    
    // ریست وضعیت GM
    updateGMPoints(0);
    
    showNotification('اتصال قطع شد');
    console.log('اتصال قطع شد');
}

// نمایش بخش‌های اصلی پس از اتصال
function showMainSections() {
    document.getElementById('connectSection').style.display = 'none';
    document.getElementById('gamesSection').style.display = 'block';
    document.getElementById('rewardsSection').style.display = 'block';
    document.getElementById('walletInfo').style.display = 'flex';
    document.getElementById('connectButton').style.display = 'none';
}

// بازکردن بازی
function openGame(gameType) {
    const gameNames = {
        'coinFlip': 'شیر یا خط',
        'rps': 'سنگ کاغذ قیچی',
        'wheel': 'گردونه شانس',
        'blackjack': 'بلک جک'
    };
    
    showNotification(`بازی ${gameNames[gameType]} به زودی اضافه خواهد شد! 🎮`);
}

// بازکردن صندوقچه
function openChest() {
    if (AppState.gmPoints < 20) {
        showNotification('برای بازکردن صندوقچه به 20 امتیاز GM نیاز دارید!', true);
        return;
    }
    
    // شبیه‌سازی بازکردن صندوقچه
    const rewards = [25, 35, 45, 55, 75];
    const randomReward = rewards[Math.floor(Math.random() * rewards.length)];
    
    updateGMPoints(AppState.gmPoints - 20);
    showNotification(`🎉 تبریک! شما ${randomReward} ZTC از صندوقچه برنزی دریافت کردید!`);
}

// گوش دادن به تغییرات حساب در متامسک
if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', (accounts) => {
        console.log('تغییر حساب:', accounts);
        if (accounts.length === 0) {
            // کاربر اتصال را قطع کرده
            disconnectWallet();
        } else {
            // کاربر حساب را تغییر داده
            window.location.reload();
        }
    });
    
    window.ethereum.on('chainChanged', (chainId) => {
        console.log('تغییر شبکه:', chainId);
        if (chainId !== ZENCHAIN_CONFIG.chainId) {
            showNotification('لطفاً شبکه را به ZenChain Testnet تغییر دهید!', true);
        } else {
            showNotification('شبکه به ZenChain تغییر کرد');
            window.location.reload();
        }
    });
}

// مقداردهی اولیه هنگام لود صفحه
window.addEventListener('load', function() {
    console.log('صفحه بارگذاری شد');
    
    // بررسی اینکه آیا کاربر از قبل متصل است
    if (typeof window.ethereum !== 'undefined') {
        window.ethereum.request({ method: 'eth_accounts' })
            .then(accounts => {
                if (accounts.length > 0) {
                    // کاربر از قبل متصل است
                    console.log('کاربر از قبل متصل است:', accounts[0]);
                    connectWallet();
                }
            })
            .catch(error => {
                console.error('خطا در بررسی اتصال موجود:', error);
            });
    }
});