// 数据结构定义
const STORAGE_KEYS = {
    SUBJECTS: 'study_checkin_subjects',
    CHECKINS: 'study_checkin_records',
    NICKNAME: 'study_checkin_nickname',
    MOTIVATION: 'study_checkin_motivation',
    AVATAR: 'study_checkin_avatar',
    SETUP_COMPLETED: 'study_checkin_setup_completed'
};

// 激励语列表
const MOTIVATION_QUOTES = [
    '学而不思则罔，思而不学则殆',
    '书山有路勤为径，学海无涯苦作舟',
    '黑发不知勤学早，白首方悔读书迟',
    '业精于勤，荒于嬉；行成于思，毁于随',
    '锲而舍之，朽木不折；锲而不舍，金石可镂',
    '不积跬步，无以至千里；不积小流，无以成江海',
    '学而时习之，不亦说乎',
    '温故而知新，可以为师矣',
    '知之者不如好之者，好之者不如乐之者',
    '三人行，必有我师焉'  
];

// 科目类型
class Subject {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }
}

// 打卡记录类型
class CheckinRecord {
    constructor(id, subjectId, subjectName, hours, notes, date) {
        this.id = id;
        this.subjectId = subjectId;
        this.subjectName = subjectName;
        this.hours = hours;
        this.notes = notes;
        this.date = date;
    }
}

// 工具函数
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getTodayString() {
    const today = new Date();
    const date = today.toISOString().split('T')[0];
    const time = today.toTimeString().split(' ')[0];
    return `${date} ${time}`;
}

// 本地存储操作
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key, defaultValue = null) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
}

// 获取当前月份的字符串表示 (YYYY-MM)
function getCurrentMonth() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}

// 初始化数据
function initData() {
    const subjects = getFromStorage(STORAGE_KEYS.SUBJECTS, []);
    const currentMonth = getCurrentMonth();
    const checkins = getFromStorage(`${STORAGE_KEYS.CHECKINS}_${currentMonth}`, []);
    const nickname = getFromStorage(STORAGE_KEYS.NICKNAME, '');
    const motivation = getFromStorage(STORAGE_KEYS.MOTIVATION, '');
    const avatar = getFromStorage(STORAGE_KEYS.AVATAR, '');
    const setupCompleted = getFromStorage(STORAGE_KEYS.SETUP_COMPLETED, false);
    return { subjects, checkins, nickname, motivation, avatar, setupCompleted, currentMonth };
}

// 页面元素
const elements = {
    // 页面元素
    welcomePage: document.getElementById('welcomePage'),
    setupPage: document.getElementById('setupPage'),
    mainPage: document.getElementById('mainPage'),
    celebrationPage: document.getElementById('celebrationPage'),
    
    // 欢迎页元素
    startButton: document.getElementById('startButton'),
    
    // 设置页元素
    nickname: document.getElementById('nickname'),
    motivation: document.getElementById('motivation'),
    setupAvatar: document.getElementById('setupAvatar'),
    changeSetupAvatar: document.getElementById('changeSetupAvatar'),
    setupAvatarInput: document.getElementById('setupAvatarInput'),
    saveSetup: document.getElementById('saveSetup'),
    
    // 主页元素
    userNickname: document.getElementById('userNickname'),
    motivationText: document.getElementById('motivationText'),
    userAvatar: document.getElementById('userAvatar'),
    gotoSubjectPage: document.getElementById('gotoSubjectPage'),
    gotoCheckinPage: document.getElementById('gotoCheckinPage'),
    gotoSettingsPage: document.getElementById('gotoSettingsPage'),
    statsContent: document.getElementById('statsContent'),
    historyList: document.getElementById('historyList'),
    
    // 科目页面元素
    subjectPage: document.getElementById('subjectPage'),
    backToMainFromSubject: document.getElementById('backToMainFromSubject'),
    subjectName: document.getElementById('subjectName'),
    addSubject: document.getElementById('addSubject'),
    subjectList: document.getElementById('subjectList'),
    
    // 打卡页面元素
    checkinPage: document.getElementById('checkinPage'),
    backToMainFromCheckin: document.getElementById('backToMainFromCheckin'),
    checkinSubject: document.getElementById('checkinSubject'),
    studyHours: document.getElementById('studyHours'),
    studyNotes: document.getElementById('studyNotes'),
    submitCheckin: document.getElementById('submitCheckin'),
    
    // 设置页面元素
    settingsPage: document.getElementById('settingsPage'),
    backToMainFromSettings: document.getElementById('backToMainFromSettings'),
    settingsAvatar: document.getElementById('settingsAvatar'),
    changeSettingsAvatar: document.getElementById('changeSettingsAvatar'),
    settingsAvatarInput: document.getElementById('settingsAvatarInput'),
    settingsNickname: document.getElementById('settingsNickname'),
    settingsMotivation: document.getElementById('settingsMotivation'),
    saveSettings: document.getElementById('saveSettings'),
    resetData: document.getElementById('resetData'),
    
    // 庆祝页元素
    backToMain: document.getElementById('backToMain')
};

// 数据状态
let state = initData();

// 页面切换函数
function showPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 显示目标页面
    document.getElementById(pageId).classList.add('active');
}

// 获取随机激励语
function getRandomMotivation() {
    const randomIndex = Math.floor(Math.random() * MOTIVATION_QUOTES.length);
    return MOTIVATION_QUOTES[randomIndex];
}

// 设置网站标题、激励语和头像
function updateMainPageHeader() {
    const { nickname, motivation, avatar } = state;
    
    // 设置昵称
    if (nickname) {
        elements.userNickname.textContent = nickname;
    } else {
        elements.userNickname.textContent = '用户昵称';
    }
    
    // 设置激励语
    if (motivation) {
        elements.motivationText.textContent = motivation;
    } else {
        elements.motivationText.textContent = getRandomMotivation();
    }
    
    // 设置头像
    if (avatar) {
        elements.userAvatar.src = avatar;
    } else {
        elements.userAvatar.src = 'https://via.placeholder.com/60';
    }
}

// 处理头像上传
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarUrl = e.target.result;
        state.avatar = avatarUrl;
        saveToStorage(STORAGE_KEYS.AVATAR, avatarUrl);
        elements.userAvatar.src = avatarUrl;
        showToast('头像更新成功');
    };
    reader.readAsDataURL(file);
}

// 渲染科目列表
function renderSubjects() {
    const { subjects } = state;
    
    // 清空科目列表
    elements.subjectList.innerHTML = '';
    
    // 清空科目选择
    elements.checkinSubject.innerHTML = '<option value="">选择科目</option>';
    
    // 渲染科目列表
    subjects.forEach(subject => {
        // 添加到科目列表
        const subjectItem = document.createElement('div');
        subjectItem.className = 'subject-item';
        subjectItem.innerHTML = `
            <span>${subject.name}</span>
            <button onclick="deleteSubject('${subject.id}')">×</button>
        `;
        elements.subjectList.appendChild(subjectItem);
        
        // 添加到科目选择
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = subject.name;
        elements.checkinSubject.appendChild(option);
    });
}

// 渲染统计信息
function renderStats() {
    const { checkins } = state;
    const today = getTodayString().split(' ')[0];
    
    // 计算今日学习时长
    const todayCheckins = checkins.filter(record => record.date.split(' ')[0] === today);
    const todayHours = todayCheckins.reduce((total, record) => total + record.hours, 0);
    
    // 计算总学习时长
    const totalHours = checkins.reduce((total, record) => total + record.hours, 0);
    
    // 计算总打卡天数
    const uniqueDates = new Set(checkins.map(record => record.date.split(' ')[0]));
    const totalCheckinDays = uniqueDates.size;
    
    // 计算平均每日学习时长
    const avgHoursPerDay = totalCheckinDays > 0 ? (totalHours / totalCheckinDays).toFixed(1) : 0;
    
    // 渲染统计信息
    elements.statsContent.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">今日学习时长</span>
            <span class="stat-value">${todayHours.toFixed(1)} 小时</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">总学习时长</span>
            <span class="stat-value">${totalHours.toFixed(1)} 小时</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">总打卡天数</span>
            <span class="stat-value">${totalCheckinDays} 天</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">平均每日学习</span>
            <span class="stat-value">${avgHoursPerDay} 小时</span>
        </div>
    `;
}

// 渲染历史记录
function renderHistory() {
    const { checkins } = state;
    
    // 按日期降序排序
    const sortedCheckins = [...checkins].sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
    });
    
    // 渲染历史记录
    elements.historyList.innerHTML = '';
    
    sortedCheckins.forEach(record => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-header">
                <span class="history-subject">${record.subjectName}</span>
                <div class="history-header-right">
                    <span class="history-date">${record.date}</span>
                    <button onclick="deleteCheckin('${record.id}')" class="delete-checkin-button">删除</button>
                </div>
            </div>
            <div class="history-hours">学习时长: ${record.hours.toFixed(1)} 小时</div>
            <div class="history-notes">${record.notes || '无笔记'}</div>
        `;
        elements.historyList.appendChild(historyItem);
    });
}

// 删除打卡记录
function deleteCheckin(checkinId) {
    if (!confirm('确定要删除这条打卡记录吗？')) {
        return;
    }
    
    // 从记录中删除
    state.checkins = state.checkins.filter(record => record.id !== checkinId);
    
    // 保存到本地存储
    const storageKey = `${STORAGE_KEYS.CHECKINS}_${state.currentMonth}`;
    saveToStorage(storageKey, state.checkins);
    
    // 重新渲染
    renderStats();
    renderHistory();
    renderDailyStats();
    
    showToast('打卡记录已删除');
}

// 渲染每日学习时长柱状图
function renderDailyStats() {
    const { checkins } = state;
    
    // 计算过去7天的日期
    const past7Days = [];
    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        const dayName = dayNames[date.getDay()];
        past7Days.push({ date: dateString, dayName: i === 0 ? '今天' : dayName });
    }
    
    // 按日期分组打卡记录
    const dailyCheckins = {};
    past7Days.forEach(day => {
        dailyCheckins[day.date] = 0;
    });
    
    console.log('Past 7 days:', past7Days);
    console.log('All checkins:', checkins);
    
    checkins.forEach(record => {
        const date = record.date.split(' ')[0];
        console.log('Processing record:', record);
        console.log('Record date:', date);
        if (dailyCheckins.hasOwnProperty(date)) {
            dailyCheckins[date] += record.hours;
            console.log('Added hours:', record.hours, 'for date:', date, 'Total:', dailyCheckins[date]);
        }
    });
    
    console.log('Final daily checkins:', dailyCheckins);
    
    // 渲染每日统计
    const dailyStatsContent = document.getElementById('dailyStatsContent');
    if (!dailyStatsContent) return;
    
    dailyStatsContent.innerHTML = '';
    
    // 创建莫兰迪风格的图表卡片
    const chartCard = document.createElement('div');
    chartCard.className = 'morandi-chart-card';
    
    // 添加标题
    const chartTitle = document.createElement('h2');
    chartTitle.className = 'chart-title';
    chartTitle.textContent = '每日学习时长';
    chartCard.appendChild(chartTitle);
    
    // 添加选中日期的时长显示
    const selectedDayInfo = document.createElement('div');
    selectedDayInfo.className = 'selected-day-info';
    selectedDayInfo.textContent = '点击柱子查看当天时长';
    chartCard.appendChild(selectedDayInfo);
    
    // 创建图表容器
    const chartContainer = document.createElement('div');
    chartContainer.className = 'ios-style-chart';
    
    // 创建纵坐标轴
    const yAxis = document.createElement('div');
    yAxis.className = 'ios-y-axis';
    
    // 添加纵轴刻度
    const yTicks = [12, 6, 0];
    yTicks.forEach(hour => {
        const tick = document.createElement('div');
        tick.className = 'ios-y-tick';
        tick.textContent = `${hour}小时`;
        yAxis.appendChild(tick);
    });
    chartContainer.appendChild(yAxis);
    
    // 创建主图表区域
    const chartArea = document.createElement('div');
    chartArea.className = 'ios-chart-area';
    
    // 创建网格线
    const gridLines = document.createElement('div');
    gridLines.className = 'grid-lines';
    
    // 添加3条水平网格线
    for (let i = 0; i < 3; i++) {
        const gridLine = document.createElement('div');
        gridLine.className = 'grid-line';
        gridLines.appendChild(gridLine);
    }
    chartArea.appendChild(gridLines);
    
    // 创建柱子容器
    const barsContainer = document.createElement('div');
    barsContainer.className = 'bars-container';
    
    // 创建底部标签容器
    const labelsContainer = document.createElement('div');
    labelsContainer.className = 'labels-container';
    
    // 为过去7天创建柱状图
    past7Days.forEach((day, index) => {
        const totalHours = dailyCheckins[day.date];
        const barHeight = Math.min((totalHours / 12) * 100, 100); // 最大12小时
        
        // 创建柱子
        const barWrapper = document.createElement('div');
        barWrapper.className = 'bar-wrapper';
        
        const bar = document.createElement('div');
        bar.className = 'ios-bar';
        bar.style.height = `${barHeight}%`;
        bar.dataset.date = day.date;
        bar.dataset.hours = totalHours;
        
        // 添加点击事件
        bar.addEventListener('click', () => {
            // 移除其他柱子的选中状态
            document.querySelectorAll('.ios-bar').forEach(b => {
                b.classList.remove('selected');
            });
            // 添加当前柱子的选中状态
            bar.classList.add('selected');
            // 更新选中日期的时长显示
            selectedDayInfo.textContent = `${day.dayName}: ${formatMinutes(totalHours * 60)}`;
        });
        
        barWrapper.appendChild(bar);
        barsContainer.appendChild(barWrapper);
        
        // 创建日期标签
        const label = document.createElement('div');
        label.className = 'day-label';
        label.textContent = day.dayName;
        if (index === 6) label.classList.add('today'); // 标记今天
        labelsContainer.appendChild(label);
    });
    
    chartArea.appendChild(barsContainer);
    chartArea.appendChild(labelsContainer);
    chartContainer.appendChild(chartArea);
    chartCard.appendChild(chartContainer);
    
    dailyStatsContent.appendChild(chartCard);
}

// 格式化分钟为时分格式
function formatMinutes(minutes) {
    if (minutes === 0) return '0分钟';
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h === 0) return `${m}分钟`;
    return `${h}小时${m > 0 ? ' ' + m + '分钟' : ''}`;
}

// 显示提示信息
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// 添加科目
function addSubject() {
    const name = elements.subjectName.value.trim();
    
    if (!name) {
        showToast('请输入科目名称', 'error');
        return;
    }
    
    // 检查科目是否已存在
    const existingSubject = state.subjects.find(subject => subject.name === name);
    if (existingSubject) {
        showToast('科目已存在', 'error');
        return;
    }
    
    // 创建新科目
    const newSubject = new Subject(generateId(), name);
    state.subjects.push(newSubject);
    
    // 保存到本地存储
    saveToStorage(STORAGE_KEYS.SUBJECTS, state.subjects);
    
    // 重新渲染
    renderSubjects();
    
    // 清空输入
    elements.subjectName.value = '';
    
    showToast('科目添加成功');
}

// 删除科目
function deleteSubject(subjectId) {
    // 确认删除
    if (!confirm('确定要删除这个科目吗？相关的打卡记录也会被删除。')) {
        return;
    }
    
    // 删除科目
    state.subjects = state.subjects.filter(subject => subject.id !== subjectId);
    
    // 删除相关的打卡记录
    state.checkins = state.checkins.filter(record => record.subjectId !== subjectId);
    
    // 保存到本地存储
    saveToStorage(STORAGE_KEYS.SUBJECTS, state.subjects);
    saveToStorage(STORAGE_KEYS.CHECKINS, state.checkins);
    
    // 重新渲染
    renderSubjects();
    renderStats();
    renderHistory();
    
    showToast('科目删除成功');
}

// 提交打卡
function submitCheckin() {
    const subjectId = elements.checkinSubject.value;
    const hours = parseFloat(elements.studyHours.value);
    const notes = elements.studyNotes.value.trim();
    
    if (!subjectId) {
        showToast('请选择科目', 'error');
        return;
    }
    
    if (!hours || hours <= 0) {
        showToast('请输入有效的学习时长', 'error');
        return;
    }
    
    // 获取科目名称
    const subject = state.subjects.find(s => s.id === subjectId);
    if (!subject) {
        showToast('科目不存在', 'error');
        return;
    }
    
    // 创建打卡记录
    const newRecord = new CheckinRecord(
        generateId(),
        subjectId,
        subject.name,
        hours,
        notes,
        getTodayString()
    );
    
    // 添加到记录
    state.checkins.push(newRecord);
    
    // 保存到本地存储（按月存储）
    const storageKey = `${STORAGE_KEYS.CHECKINS}_${state.currentMonth}`;
    saveToStorage(storageKey, state.checkins);
    
    // 重新渲染
    renderStats();
    renderHistory();
    renderDailyStats();
    
    // 清空表单
    elements.studyHours.value = '';
    elements.studyNotes.value = '';
    
    showToast('打卡成功');
    
    // 显示庆祝页面
    setTimeout(() => {
        showPage('celebrationPage');
        createConfetti();
    }, 1000);
}

// 创建纸屑效果
function createConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = '';
    
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4ecdc4', '#45b7d1'];
    const confettiCount = 200;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = `${Math.random() * 10 + 5}px`;
        confetti.style.height = `${Math.random() * 10 + 5}px`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = `${Math.random() * 100}vw`;
        confetti.style.top = `-20px`;
        confetti.style.borderRadius = '50%';
        confetti.style.opacity = Math.random() * 0.8 + 0.2;
        confetti.style.transform = 'rotate(0deg)';
        confetti.style.zIndex = 1;
        
        // 动画
        const duration = Math.random() * 5 + 3;
        const delay = Math.random() * 2;
        const leftOffset = Math.random() * 100 - 50;
        
        confetti.style.animation = `fall ${duration}s ease-in ${delay}s forwards`;
        
        container.appendChild(confetti);
    }
}

// 处理设置页面头像上传
function handleSetupAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarUrl = e.target.result;
        elements.setupAvatar.src = avatarUrl;
        // 暂存头像，在保存设置时一起保存
        state.tempAvatar = avatarUrl;
        showToast('头像更新成功');
    };
    reader.readAsDataURL(file);
}

// 保存设置
function saveSetup() {
    const nickname = elements.nickname.value.trim();
    const motivation = elements.motivation.value.trim();
    
    if (!nickname) {
        showToast('请输入昵称', 'error');
        return;
    }
    
    // 保存设置
    state.nickname = nickname;
    state.motivation = motivation;
    if (state.tempAvatar) {
        state.avatar = state.tempAvatar;
    }
    state.setupCompleted = true;
    
    saveToStorage(STORAGE_KEYS.NICKNAME, nickname);
    saveToStorage(STORAGE_KEYS.MOTIVATION, motivation);
    if (state.avatar) {
        saveToStorage(STORAGE_KEYS.AVATAR, state.avatar);
    }
    saveToStorage(STORAGE_KEYS.SETUP_COMPLETED, true);
    
    // 更新主页头部
    updateMainPageHeader();
    
    // 跳转到主页
    showPage('mainPage');
    
    showToast('设置保存成功');
}

// 保存设置页面的设置
function saveSettings() {
    const nickname = elements.settingsNickname.value.trim();
    const motivation = elements.settingsMotivation.value.trim();
    
    if (!nickname) {
        showToast('请输入昵称', 'error');
        return;
    }
    
    // 保存设置
    state.nickname = nickname;
    state.motivation = motivation;
    if (state.tempAvatar) {
        state.avatar = state.tempAvatar;
        saveToStorage(STORAGE_KEYS.AVATAR, state.avatar);
    }
    
    saveToStorage(STORAGE_KEYS.NICKNAME, nickname);
    saveToStorage(STORAGE_KEYS.MOTIVATION, motivation);
    
    // 更新主页头部
    updateMainPageHeader();
    
    showToast('设置保存成功');
}

// 重置所有数据
function resetData() {
    if (!confirm('确定要重置所有数据吗？这将清除所有科目、打卡记录和个人设置。')) {
        return;
    }
    
    // 清除所有本地存储数据
    Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
    });
    
    // 重新初始化状态
    state = initData();
    
    // 重置页面
    updateMainPageHeader();
    renderSubjects();
    renderStats();
    renderHistory();
    
    // 跳转到欢迎页
    showPage('welcomePage');
    
    showToast('数据已重置');
}

// 处理设置页面头像上传
function handleSettingsAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarUrl = e.target.result;
        elements.settingsAvatar.src = avatarUrl;
        // 暂存头像，在保存设置时一起保存
        state.tempAvatar = avatarUrl;
        showToast('头像更新成功');
    };
    reader.readAsDataURL(file);
}

// 加载设置到设置页面
function loadSettingsToForm() {
    elements.settingsNickname.value = state.nickname || '';
    elements.settingsMotivation.value = state.motivation || '';
    if (state.avatar) {
        elements.settingsAvatar.src = state.avatar;
    } else {
        elements.settingsAvatar.src = 'https://via.placeholder.com/80';
    }
}

// 更新当前时间
function updateCurrentTime() {
    const now = new Date();
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    const timeString = now.toLocaleDateString('zh-CN', options);
    const currentTimeElement = document.getElementById('currentTime');
    if (currentTimeElement) {
        currentTimeElement.textContent = timeString;
    }
}

// 初始化页面
function init() {
    // 检查是否需要切换月份
    const currentMonth = getCurrentMonth();
    if (currentMonth !== state.currentMonth) {
        // 月份变化，更新当前月份并初始化新月份的打卡记录
        state.currentMonth = currentMonth;
        state.checkins = [];
        const storageKey = `${STORAGE_KEYS.CHECKINS}_${state.currentMonth}`;
        saveToStorage(storageKey, state.checkins);
    }
    
    // 检查是否已完成设置
    if (state.setupCompleted) {
        // 直接跳转到主页
        updateMainPageHeader();
        renderSubjects();
        renderStats();
        renderHistory();
        renderDailyStats();
        showPage('mainPage');
    } else {
        // 显示欢迎页
        showPage('welcomePage');
    }
    
    // 更新时间并设置定时器
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    
    // 添加事件监听器
    
    // 欢迎页
    elements.startButton.addEventListener('click', () => {
        showPage('setupPage');
    });
    
    // 设置页
    elements.saveSetup.addEventListener('click', saveSetup);
    elements.changeSetupAvatar.addEventListener('click', () => {
        elements.setupAvatarInput.click();
    });
    elements.setupAvatarInput.addEventListener('change', handleSetupAvatarUpload);
    
    // 主页
    elements.gotoSubjectPage.addEventListener('click', () => {
        renderSubjects();
        showPage('subjectPage');
    });
    elements.gotoCheckinPage.addEventListener('click', () => {
        renderSubjects(); // 确保科目选项已更新
        showPage('checkinPage');
    });
    elements.gotoSettingsPage.addEventListener('click', () => {
        loadSettingsToForm();
        showPage('settingsPage');
    });
    
    // 科目页面
    elements.backToMainFromSubject.addEventListener('click', () => {
        showPage('mainPage');
    });
    elements.addSubject.addEventListener('click', addSubject);
    
    // 打卡页面
    elements.backToMainFromCheckin.addEventListener('click', () => {
        showPage('mainPage');
    });
    elements.submitCheckin.addEventListener('click', submitCheckin);
    
    // 设置页面
    elements.backToMainFromSettings.addEventListener('click', () => {
        showPage('mainPage');
    });
    elements.saveSettings.addEventListener('click', saveSettings);
    elements.resetData.addEventListener('click', resetData);
    elements.changeSettingsAvatar.addEventListener('click', () => {
        elements.settingsAvatarInput.click();
    });
    elements.settingsAvatarInput.addEventListener('change', handleSettingsAvatarUpload);
    

    
    // 按Enter键添加科目
    elements.subjectName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addSubject();
        }
    });
    
    // 按Enter键提交打卡
    elements.studyNotes.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            submitCheckin();
        }
    });
    
    // 庆祝页
    elements.backToMain.addEventListener('click', () => {
        showPage('mainPage');
    });
}

// 添加纸屑动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 全局函数（供HTML调用）
window.deleteSubject = deleteSubject;

// 初始化
init();