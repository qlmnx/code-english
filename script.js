// ===== XP СИСТЕМА С СОХРАНЕНИЕМ =====

const LEVELS = {
    1: { name: 'Trainee', minXP: 0, maxXP: 500 },
    2: { name: 'Junior Dev', minXP: 500, maxXP: 1500 },
    3: { name: 'Middle Dev', minXP: 1500, maxXP: 3000 },
    4: { name: 'Senior Dev', minXP: 3000, maxXP: 5000 },
    5: { name: 'Tech Lead', minXP: 5000, maxXP: 10000 }
};

// Загрузка данных из localStorage
function loadUserData() {
    const saved = localStorage.getItem('codeEnglish_userData');
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.log('Ошибка загрузки');
        }
    }
    return {
        xp: 0,
        completedLevels: [],
        fixedBugs: 0,
        activities: []
    };
}

// Сохранение данных в localStorage
function saveUserData(data) {
    localStorage.setItem('codeEnglish_userData', JSON.stringify(data));
    console.log('💾 Прогресс сохранен:', data);
}

let userData = loadUserData();

// Получение текущего уровня по XP
function getCurrentLevel() {
    const xp = userData.xp;
    if (xp < 500) return { level: 1, ...LEVELS[1] };
    if (xp < 1500) return { level: 2, ...LEVELS[2] };
    if (xp < 3000) return { level: 3, ...LEVELS[3] };
    if (xp < 5000) return { level: 4, ...LEVELS[4] };
    return { level: 5, ...LEVELS[5] };
}

// Получение прогресса до следующего уровня
function getLevelProgress() {
    const current = getCurrentLevel();
    const xpInLevel = userData.xp - current.minXP;
    const xpNeeded = current.maxXP - current.minXP;
    const progress = Math.min((xpInLevel / xpNeeded) * 100, 100);
    const xpToNext = Math.max(0, current.maxXP - userData.xp);
    return { progress, xpToNext, currentLevel: current.level, currentLevelName: current.name };
}

// Добавление XP
function addXP(amount, action) {
    const oldLevel = getCurrentLevel().level;
    userData.xp += amount;
    userData.fixedBugs += 1;
    
    userData.activities.unshift({
        time: new Date().toLocaleTimeString(),
        action: action,
        xp: amount
    });
    
    if (userData.activities.length > 10) {
        userData.activities = userData.activities.slice(0, 10);
    }
    
    const newLevel = getCurrentLevel().level;
    saveUserData(userData);
    updateXPDisplay();
    
    if (newLevel > oldLevel) {
        showNotification(`🎉 УРОВЕНЬ ПОВЫШЕН! Теперь ты ${getCurrentLevel().name}`, 'level-up');
    }
    console.log(`➕ Добавлено ${amount} XP. Всего: ${userData.xp} XP`);
}

// Отметка о прохождении уровня
function completeLevel(levelId, bugsFixed = 2) {
    if (!userData.completedLevels.includes(levelId)) {
        userData.completedLevels.push(levelId);
        userData.fixedBugs += bugsFixed;
        addXP(100, `Прохождение уровня ${levelId}`);
        updateLevelStatus(levelId, 'completed');
        updateXPDisplay();
        showNotification(`✅ Уровень ${levelId} пройден! +100 XP`, 'success');
    }
}

// Обновление отображения XP на главной странице
function updateXPDisplay() {
    const progress = getLevelProgress();
    const current = getCurrentLevel();
    
    const levelBadge = document.getElementById('current-level-badge');
    const xpPoints = document.getElementById('xp-points');
    const xpProgressBar = document.getElementById('xp-progress-bar');
    const xpToNext = document.getElementById('xp-to-next');
    
    if (levelBadge) levelBadge.innerHTML = `<i class="fas fa-bolt"></i> ${current.name}`;
    if (xpPoints) xpPoints.textContent = `${userData.xp} XP`;
    if (xpProgressBar) xpProgressBar.style.width = `${progress.progress}%`;
    if (xpToNext) xpToNext.textContent = progress.xpToNext;
    
    const totalXPElem = document.getElementById('total-xp');
    const completedLevelsElem = document.getElementById('completed-levels');
    const fixedBugsElem = document.getElementById('fixed-bugs');
    
    if (totalXPElem) totalXPElem.textContent = userData.xp;
    if (completedLevelsElem) completedLevelsElem.textContent = userData.completedLevels.length;
    if (fixedBugsElem) fixedBugsElem.textContent = userData.fixedBugs;
    
    updateActivityList();
    updateAllLevelsStatus();
}

// Обновление списка последних действий
function updateActivityList() {
    const activityList = document.getElementById('activity-list');
    if (!activityList) return;
    
    if (userData.activities.length === 0) {
        activityList.innerHTML = `<div class="activity-item"><span class="activity-time">--:--:--</span><span class="activity-text">Начни первый урок!</span><span class="activity-xp"></span></div>`;
        return;
    }
    
    activityList.innerHTML = userData.activities.map(act => `
        <div class="activity-item">
            <span class="activity-time">${act.time}</span>
            <span class="activity-text">${act.action}</span>
            <span class="activity-xp">+${act.xp} XP</span>
        </div>
    `).join('');
}

// Обновление статуса конкретного уровня
function updateLevelStatus(levelId, status) {
    const levelElement = document.querySelector(`.level-progress-item[data-level="${levelId}"]`);
    const statusElement = document.getElementById(`level-${levelId}-status`);
    
    if (!levelElement || !statusElement) return;
    
    levelElement.classList.remove('locked', 'active', 'completed');
    
    if (status === 'completed') {
        levelElement.classList.add('completed');
        statusElement.innerHTML = '<i class="fas fa-check"></i> Пройдено';
    } else if (status === 'active') {
        levelElement.classList.add('active');
        statusElement.innerHTML = '<i class="fas fa-play"></i> Доступно';
    } else {
        levelElement.classList.add('locked');
        statusElement.innerHTML = '<i class="fas fa-lock"></i> Заблокировано';
    }
}

// Обновление статусов всех уровней (с возможностью перехода)
function updateAllLevelsStatus() {
    const level1Wrapper = document.querySelector('.level-progress-item-link');
    const level2Wrapper = document.querySelector('.level-progress-item-wrapper[data-level="2"]');
    const level3Wrapper = document.querySelector('.level-progress-item-wrapper[data-level="3"]');
    
    const level1Item = document.querySelector('.level-progress-item[data-level="1"]');
    const level2Item = document.querySelector('.level-progress-item[data-level="2"]');
    const level3Item = document.querySelector('.level-progress-item[data-level="3"]');
    
    // Уровень 1
    if (userData.completedLevels.includes(1)) {
        if (level1Item) {
            level1Item.classList.remove('active');
            level1Item.classList.add('completed');
        }
        if (level1Wrapper) {
            level1Wrapper.href = 'level1.html';
        }
        updateLevelStatus(1, 'completed');
    } else {
        if (level1Item) {
            level1Item.classList.remove('completed');
            level1Item.classList.add('active');
        }
        if (level1Wrapper) {
            level1Wrapper.href = 'level1.html';
        }
        updateLevelStatus(1, 'active');
    }
    
    // Уровень 2
    if (userData.completedLevels.includes(2)) {
        if (level2Item) {
            level2Item.classList.remove('active', 'locked');
            level2Item.classList.add('completed');
        }
        if (level2Wrapper) {
            const newLink = document.createElement('a');
            newLink.href = 'level2.html';
            newLink.className = 'level-progress-item-link';
            newLink.setAttribute('data-level', '2');
            newLink.style.textDecoration = 'none';
            newLink.innerHTML = level2Wrapper.innerHTML;
            level2Wrapper.parentNode.replaceChild(newLink, level2Wrapper);
        }
        updateLevelStatus(2, 'completed');
    } 
    else if (userData.completedLevels.includes(1)) {
        if (level2Item) {
            level2Item.classList.remove('locked', 'completed');
            level2Item.classList.add('active');
        }
        if (level2Wrapper) {
            const newLink = document.createElement('a');
            newLink.href = 'level2.html';
            newLink.className = 'level-progress-item-link';
            newLink.setAttribute('data-level', '2');
            newLink.style.textDecoration = 'none';
            newLink.innerHTML = level2Wrapper.innerHTML;
            level2Wrapper.parentNode.replaceChild(newLink, level2Wrapper);
        }
        updateLevelStatus(2, 'active');
    } 
    else {
        if (level2Item) {
            level2Item.classList.remove('active', 'completed');
            level2Item.classList.add('locked');
        }
        updateLevelStatus(2, 'locked');
    }
    
    // Уровень 3
    if (userData.completedLevels.includes(3)) {
        if (level3Item) {
            level3Item.classList.remove('active', 'locked');
            level3Item.classList.add('completed');
        }
        if (level3Wrapper) {
            const newLink = document.createElement('a');
            newLink.href = 'level3.html';
            newLink.className = 'level-progress-item-link';
            newLink.setAttribute('data-level', '3');
            newLink.style.textDecoration = 'none';
            newLink.innerHTML = level3Wrapper.innerHTML;
            level3Wrapper.parentNode.replaceChild(newLink, level3Wrapper);
        }
        updateLevelStatus(3, 'completed');
    } 
    else if (userData.completedLevels.includes(2)) {
        if (level3Item) {
            level3Item.classList.remove('locked', 'completed');
            level3Item.classList.add('active');
        }
        if (level3Wrapper) {
            const newLink = document.createElement('a');
            newLink.href = 'level3.html';
            newLink.className = 'level-progress-item-link';
            newLink.setAttribute('data-level', '3');
            newLink.style.textDecoration = 'none';
            newLink.innerHTML = level3Wrapper.innerHTML;
            level3Wrapper.parentNode.replaceChild(newLink, level3Wrapper);
        }
        updateLevelStatus(3, 'active');
    } 
    else {
        if (level3Item) {
            level3Item.classList.remove('active', 'completed');
            level3Item.classList.add('locked');
        }
        updateLevelStatus(3, 'locked');
    }
}

// Показ уведомления
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'level-up' ? 'linear-gradient(135deg, #9b59b6, #8e44ad)' : type === 'success' ? 'linear-gradient(135deg, #73c991, #2ecc71)' : '#569cd6'};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 10000;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 10px;
        transform: translateX(100%);
        opacity: 0;
        transition: all 0.3s ease;
    `;
    notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'level-up' ? 'trophy' : 'info-circle'}"></i><span>${message}</span>`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
    }, 10);
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Сброс прогресса
function resetProgress() {
    if (confirm('Сбросить весь прогресс? Это удалит все пройденные уровни и XP.')) {
        userData = { xp: 0, completedLevels: [], fixedBugs: 0, activities: [] };
        saveUserData(userData);
        updateXPDisplay();
        showNotification('🔄 Прогресс сброшен к нулю', 'info');
    }
}

// ===== ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Code English загружен!');
    updateXPDisplay();
    
    // Экспорт функций для консоли
    window.codeEnglish = {
        addXP: (amount, action) => addXP(amount, action || 'Действие'),
        completeLevel: (level) => completeLevel(level),
        getStats: () => ({ 
            xp: userData.xp, 
            level: getCurrentLevel().name, 
            completedLevels: userData.completedLevels, 
            fixedBugs: userData.fixedBugs 
        }),
        reset: resetProgress
    };
    
    console.log('💡 Команды:');
    console.log('   codeEnglish.addXP(50, "действие") - добавить XP');
    console.log('   codeEnglish.completeLevel(1) - пройти уровень 1');
    console.log('   codeEnglish.getStats() - статистика');
    console.log('   codeEnglish.reset() - сбросить прогресс');
    
    // Функция для раскрывающихся блоков методик
    window.toggleMethod = function(methodId) {
        const details = document.getElementById(`method-details-${methodId}`);
        if (!details) return;
        
        const card = details.closest('.method-card');
        if (details.style.display === 'none' || details.style.display === '') {
            document.querySelectorAll('.method-details').forEach(detail => {
                detail.style.display = 'none';
                if (detail.closest('.method-card')) {
                    detail.closest('.method-card').classList.remove('expanded');
                }
            });
            details.style.display = 'block';
            if (card) card.classList.add('expanded');
            setTimeout(() => details.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
        } else {
            details.style.display = 'none';
            if (card) card.classList.remove('expanded');
        }
    };
    
    // Обновление прогресса в методиках
    function updateMethodProgress() {
        const userData = JSON.parse(localStorage.getItem('codeEnglish_userData') || '{"completedLevels":[]}');
        const method1Progress = document.querySelector('#method-details-1 .mini-progress-bar');
        if (method1Progress) {
            method1Progress.style.width = userData.completedLevels.includes(1) ? '100%' : '0%';
            const progressText = document.querySelector('#method-details-1 .progress-text');
            if (progressText) {
                progressText.textContent = userData.completedLevels.includes(1) ? '✅ Уровень пройден!' : 'Пройдите уровень 1, чтобы начать';
            }
        }
    }
    updateMethodProgress();
    
    // Кнопка "Наверх"
    const scrollTopBtn = document.getElementById('scrollTop');
    if (scrollTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });
        
        scrollTopBtn.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    // Плавная прокрутка к якорям
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
});