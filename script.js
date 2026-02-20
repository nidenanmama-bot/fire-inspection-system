// 主脚本文件 - 实现表单处理、AI判断、结果展示等功能

// 保存当前表单数据和判定结果
let currentFormData = null;
let currentJudgmentResult = null;

// DOM元素引用
const elements = {
    // 表单元素
    form: {
        placeName: document.getElementById('placeName'),
        province: document.getElementById('province'),
        city: document.getElementById('city'),
        district: document.getElementById('district'),
        detailAddress: document.getElementById('detailAddress'),
        placeTypeMain: document.getElementById('placeTypeMain'),
        placeTypeSub: document.getElementById('placeTypeSub'),
        fireHazardSection: document.getElementById('fireHazardSection'),
        fireHazardClass: document.getElementById('fireHazardClass'),
        checkDate: document.getElementById('checkDate'),
        inspector: document.getElementById('inspector'),
        buildingArea: document.getElementById('buildingArea'),
        buildingHeight: document.getElementById('buildingHeight'),
        buildingYear: document.getElementById('buildingYear'),
        buildingFloors: document.getElementById('buildingFloors'),
        fireResistanceRating: document.getElementById('fireResistanceRating'),
        facility1: document.getElementById('facility1'),
        facility2: document.getElementById('facility2'),
        facility3: document.getElementById('facility3'),
        facility4: document.getElementById('facility4'),
        facility5: document.getElementById('facility5'),
        exit1: document.getElementById('exit1'),
        exit2: document.getElementById('exit2'),
        exit3: document.getElementById('exit3'),
        management1: document.getElementById('management1'),
        management2: document.getElementById('management2'),
        management3: document.getElementById('management3'),
        management4: document.getElementById('management4'),
        otherIssues: document.getElementById('otherIssues'),
        submitBtn: document.getElementById('submitBtn'),
        generateReportBtn: document.getElementById('generateReportBtn')
    },
    
    // 结果展示元素
    result: {
        resultSection: document.getElementById('resultSection'),
        initialState: document.getElementById('initialState'),
        judgmentResult: document.getElementById('judgmentResult'),
        legalBasis: document.getElementById('legalBasis'),
        standardsSection: document.getElementById('standardsSection'),
        standardsAndCodes: document.getElementById('standardsAndCodes'),
        handlingSuggestion: document.getElementById('handlingSuggestion'),
        penaltyBasisSection: document.getElementById('penaltyBasisSection'),
        penaltyAmountBasis: document.getElementById('penaltyAmountBasis'),
        detailedPenaltySection: document.getElementById('detailedPenaltySection'),
        detailedPenalty: document.getElementById('detailedPenalty')
    },
    
    // 弹窗元素
    modal: {
        modal: document.getElementById('lawModal'),
        title: document.getElementById('modalTitle'),
        content: document.getElementById('modalContent'),
        closeModal: document.getElementById('closeModal'),
        closeModalBtn: document.getElementById('closeModalBtn')
    }
};

// 地址数据从 addressData.js 文件中引入

// 初始化
function init() {
    // 设置默认日期为今天
    const today = new Date().toISOString().split('T')[0];
    elements.form.checkDate.value = today;
    
    // 绑定事件监听器
    bindEventListeners();
}

// 场所类型小项数据
const placeTypeSubOptions = {
    public: [
        { value: 'hotel', label: '宾馆、饭店' },
        { value: 'cinema', label: '影剧院、录像厅' },
        { value: 'ktv', label: '歌舞厅、卡拉OK厅' },
        { value: 'bar', label: '酒吧、夜总会' },
        { value: 'game', label: '游艺厅、网吧' },
        { value: 'gym', label: '体育馆、游泳馆' },
        { value: 'market', label: '商场、集贸市场' },
        { value: 'hospital', label: '医院、疗养院' },
        { value: 'school', label: '学校、幼儿园' },
        { value: 'other_public', label: '其他公众聚集场所' }
    ],
    commercial: [
        { value: 'mall', label: '商业综合体' },
        { value: 'supermarket', label: '超市、便利店' },
        { value: 'store', label: '专卖店、零售店' },
        { value: 'restaurant', label: '餐饮场所' },
        { value: 'bank', label: '银行、金融机构' },
        { value: 'other_commercial', label: '其他商业场所' }
    ],
    residential: [
        { value: 'community', label: '居民小区' },
        { value: 'apartment', label: '公寓楼' },
        { value: 'villa', label: '别墅' },
        { value: 'dormitory', label: '集体宿舍' },
        { value: 'other_residential', label: '其他居住场所' }
    ],
    industrial: [
        { value: 'factory', label: '工厂' },
        { value: 'warehouse', label: '仓库' },
        { value: 'workshop', label: '生产车间' },
        { value: 'chemical', label: '化工场所' },
        { value: 'other_industrial', label: '其他工业场所' }
    ],
    institutional: [
        { value: 'government', label: '政府机关' },
        { value: 'enterprise', label: '事业单位' },
        { value: 'office', label: '办公楼' },
        { value: 'museum', label: '博物馆、展览馆' },
        { value: 'library', label: '图书馆、档案馆' },
        { value: 'other_institutional', label: '其他机关事业单位' }
    ],
    transportation: [
        { value: 'station', label: '车站、码头' },
        { value: 'airport', label: '机场' },
        { value: 'subway', label: '地铁、轨道交通' },
        { value: 'bus', label: '公交场站' },
        { value: 'other_transportation', label: '其他交通运输场所' }
    ],
    other: [
        { value: 'other', label: '其他场所' }
    ]
};

// 绑定事件监听器
function bindEventListeners() {
    // 提交按钮点击事件
    elements.form.submitBtn.addEventListener('click', handleSubmit);
    
    // 生成报告按钮点击事件
    elements.form.generateReportBtn.addEventListener('click', handleGenerateReport);
    
    // 场所类型大项选择事件
    elements.form.placeTypeMain.addEventListener('change', handlePlaceTypeMainChange);
    
    // 场所类型小项选择事件
    elements.form.placeTypeSub.addEventListener('change', handlePlaceTypeSubChange);
    
    // 地址选择事件
    elements.form.province.addEventListener('change', handleProvinceChange);
    elements.form.city.addEventListener('change', handleCityChange);
    
    // 弹窗关闭事件
    elements.modal.closeModal.addEventListener('click', closeModal);
    elements.modal.closeModalBtn.addEventListener('click', closeModal);
    
    // 点击弹窗外部关闭
    elements.modal.modal.addEventListener('click', (e) => {
        if (e.target === elements.modal.modal) {
            closeModal();
        }
    });
}

// 处理省份选择变化
function handleProvinceChange() {
    const province = elements.form.province.value;
    const citySelect = elements.form.city;
    const districtSelect = elements.form.district;
    
    // 清空城市和区县选项
    citySelect.innerHTML = '';
    districtSelect.innerHTML = '';
    
    if (!province) {
        // 未选择省份
        const cityOption = document.createElement('option');
        cityOption.value = '';
        cityOption.textContent = '请先选择省份';
        citySelect.appendChild(cityOption);
        
        const districtOption = document.createElement('option');
        districtOption.value = '';
        districtOption.textContent = '请先选择城市';
        districtSelect.appendChild(districtOption);
    } else {
        // 根据省份加载城市选项
        const provinceData = addressData[province];
        if (provinceData && provinceData.cities) {
            const defaultCityOption = document.createElement('option');
            defaultCityOption.value = '';
            defaultCityOption.textContent = '请选择城市';
            citySelect.appendChild(defaultCityOption);
            
            for (const [cityCode, cityInfo] of Object.entries(provinceData.cities)) {
                const cityOption = document.createElement('option');
                cityOption.value = cityCode;
                cityOption.textContent = cityInfo.name;
                citySelect.appendChild(cityOption);
            }
        } else {
            // 省份数据不存在
            const cityOption = document.createElement('option');
            cityOption.value = '';
            cityOption.textContent = '暂无城市数据';
            citySelect.appendChild(cityOption);
            
            const districtOption = document.createElement('option');
            districtOption.value = '';
            districtOption.textContent = '请先选择城市';
            districtSelect.appendChild(districtOption);
        }
    }
}

// 处理城市选择变化
function handleCityChange() {
    const province = elements.form.province.value;
    const city = elements.form.city.value;
    const districtSelect = elements.form.district;
    
    // 清空区县选项
    districtSelect.innerHTML = '';
    
    if (!province || !city) {
        // 未选择省份或城市
        const districtOption = document.createElement('option');
        districtOption.value = '';
        districtOption.textContent = '请先选择城市';
        districtSelect.appendChild(districtOption);
    } else {
        // 根据省份和城市加载区县选项
        const provinceData = addressData[province];
        if (provinceData && provinceData.cities && provinceData.cities[city]) {
            const cityData = provinceData.cities[city];
            if (cityData.districts && cityData.districts.length > 0) {
                const defaultDistrictOption = document.createElement('option');
                defaultDistrictOption.value = '';
                defaultDistrictOption.textContent = '请选择区县';
                districtSelect.appendChild(defaultDistrictOption);
                
                cityData.districts.forEach(district => {
                    const districtOption = document.createElement('option');
                    districtOption.value = district;
                    districtOption.textContent = district;
                    districtSelect.appendChild(districtOption);
                });
            } else {
                const districtOption = document.createElement('option');
                districtOption.value = '';
                districtOption.textContent = '暂无区县数据';
                districtSelect.appendChild(districtOption);
            }
        } else {
            // 城市数据不存在
            const districtOption = document.createElement('option');
            districtOption.value = '';
            districtOption.textContent = '暂无区县数据';
            districtSelect.appendChild(districtOption);
        }
    }
}

// 处理场所类型大项选择变化
function handlePlaceTypeMainChange() {
    const mainType = elements.form.placeTypeMain.value;
    const subTypeSelect = elements.form.placeTypeSub;
    
    // 清空小项选项
    subTypeSelect.innerHTML = '';
    
    // 隐藏火灾危险性分类
    elements.form.fireHazardSection.classList.add('hidden');
    
    if (!mainType) {
        // 未选择大项
        const option = document.createElement('option');
        option.value = '';
        option.textContent = '请先选择大项';
        subTypeSelect.appendChild(option);
    } else {
        // 根据大项加载小项选项
        const subOptions = placeTypeSubOptions[mainType] || placeTypeSubOptions.other;
        
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = '请选择小项';
        subTypeSelect.appendChild(defaultOption);
        
        subOptions.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.label;
            subTypeSelect.appendChild(optionElement);
        });
    }
}

// 处理场所类型小项选择变化
function handlePlaceTypeSubChange() {
    const subType = elements.form.placeTypeSub.value;
    
    // 判断是否是工厂或仓库
    if (subType === 'factory' || subType === 'warehouse') {
        elements.form.fireHazardSection.classList.remove('hidden');
    } else {
        elements.form.fireHazardSection.classList.add('hidden');
        elements.form.fireHazardClass.value = '';
    }
}

// 处理表单提交
async function handleSubmit() {
    // 收集表单数据
    const formData = collectFormData();
    
    // 保存表单数据
    currentFormData = formData;
    
    // 验证表单数据
    if (!validateFormData(formData)) {
        alert('请填写完整的检查信息');
        return;
    }
    
    // 显示加载状态
    showLoading();
    
    try {
        // 执行AI判断（调用真实的豆包AI API）
        const judgmentResult = await executeAIDecision(formData);
        
        // 展示结果
        displayResult(judgmentResult);
    } catch (error) {
        console.error('处理表单提交失败:', error);
        alert('处理失败，请稍后重试');
    } finally {
        // 隐藏加载状态
        hideLoading();
    }
}

// 收集表单数据
function collectFormData() {
    const fireResistanceRatingMap = {
        'one': '一级',
        'two': '二级',
        'three': '三级',
        'four': '四级'
    };
    
    const fireHazardClassMap = {
        'jia': '甲类',
        'yi': '乙类',
        'bing': '丙类',
        'ding': '丁类',
        'wu': '戊类'
    };
    
    return {
        // 基本信息
        placeName: elements.form.placeName.value.trim(),
        address: {
            province: elements.form.province.value,
            city: elements.form.city.value,
            district: elements.form.district.value,
            detail: elements.form.detailAddress.value.trim()
        },
        placeType: {
            main: elements.form.placeTypeMain.value,
            sub: elements.form.placeTypeSub.value,
            fireHazardClass: fireHazardClassMap[elements.form.fireHazardClass.value] || ''
        },
        checkDate: elements.form.checkDate.value,
        inspector: elements.form.inspector.value.trim(),
        buildingInfo: {
            buildingArea: elements.form.buildingArea.value,
            buildingHeight: elements.form.buildingHeight.value,
            buildingYear: elements.form.buildingYear.value,
            buildingFloors: elements.form.buildingFloors.value,
            fireResistanceRating: fireResistanceRatingMap[elements.form.fireResistanceRating.value] || ''
        },
        
        // 检查发现
        issues: {
            facility: {
                expiredExtinguisher: elements.form.facility1.checked,
                sprinklerFault: elements.form.facility2.checked,
                alarmFault: elements.form.facility3.checked,
                emergencyLightFault: elements.form.facility4.checked,
                smokeControlFault: elements.form.facility5.checked
            },
            exit: {
                blockedExit: elements.form.exit1.checked,
                blockedPassage: elements.form.exit2.checked,
                unclearSign: elements.form.exit3.checked
            },
            management: {
                noResponsibility: elements.form.management1.checked,
                noOperator: elements.form.management2.checked,
                noPlan: elements.form.management3.checked,
                noTraining: elements.form.management4.checked
            },
            other: elements.form.otherIssues.value.trim()
        }
    };
}

// 验证表单数据
function validateFormData(formData) {
    // 验证基本信息
    if (!formData.placeName || !formData.address.province || !formData.address.city || 
        !formData.address.district || !formData.address.detail || !formData.placeType.main || 
        !formData.placeType.sub || !formData.checkDate || !formData.inspector) {
        return false;
    }
    
    return true;
}

// 显示加载状态
function showLoading() {
    elements.form.submitBtn.disabled = true;
    elements.form.submitBtn.innerHTML = '<span class="loading mr-2"></span> 处理中...';
}

// 隐藏加载状态
function hideLoading() {
    elements.form.submitBtn.disabled = false;
    elements.form.submitBtn.innerHTML = '<i class="fa fa-check-circle"></i> 提交检查结果';
}

// 执行AI判断（通过本地后端代理调用豆包AI模型API）
async function executeAIDecision(formData) {
    // 调用本地后端API
    const response = await fetch('/api/ai-decision', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`调用AI失败，请稍等后重试。错误: ${errorData.error || response.status}`);
    }
    
    const result = await response.json();
    return result;
}

// 获取问题文本
function getIssuesText(issues) {
    const issueMap = {
        expiredExtinguisher: "灭火器过期或压力不足",
        sprinklerFault: "自动喷水灭火系统故障",
        alarmFault: "火灾自动报警系统故障",
        emergencyLightFault: "应急照明和疏散指示标志缺失或故障",
        smokeControlFault: "防烟排烟系统故障",
        blockedExit: "安全出口堵塞",
        blockedPassage: "疏散通道不畅",
        unclearSign: "安全出口标识不清晰",
        noResponsibility: "未落实消防安全主体责任",
        noOperator: "消防控制室无人值班或值班人员未持证上岗",
        noPlan: "未制定灭火和应急疏散预案",
        noTraining: "未定期组织消防安全培训和演练"
    };
    
    const issueTexts = Object.entries(issues)
        .filter(([_, value]) => value)
        .map(([key, _]) => issueMap[key] || key)
        .join('、');
    
    return issueTexts || '无';
}

// 解析AI响应
function parseAIResponse(response) {
    // 提取判定结果
    const judgmentMatch = response.match(/【判定结果】(合格|不合格)/);
    const judgment = judgmentMatch ? judgmentMatch[1] : '不合格';
    
    // 提取法律依据
    const legalBasisMatch = response.match(/【法律依据】([\s\S]*?)【处理意见】/);
    const legalBasis = legalBasisMatch ? legalBasisMatch[1].trim() : '';
    
    // 提取处理意见
    const handlingSuggestionMatch = response.match(/【处理意见】([\s\S]*?)【处罚金额】/);
    const handlingSuggestion = handlingSuggestionMatch ? handlingSuggestionMatch[1].trim() : '';
    
    // 提取处罚金额
    const penaltyAmountMatch = response.match(/【处罚金额】(.*)/);
    const penaltyAmount = penaltyAmountMatch ? penaltyAmountMatch[1].trim() : '无';
    
    return {
        judgment,
        legalBasis,
        handlingSuggestion,
        penaltyAmount
    };
}

// 从AI结果生成法律依据对象
function generateLegalBasisFromAIResult(legalBasisText) {
    const basis = [];
    
    if (legalBasisText.includes('消防法')) {
        basis.push({
            id: 'fireLaw',
            name: '中华人民共和国消防法',
            relevantClauses: extractClauses(legalBasisText, '消防法')
        });
    }
    
    if (legalBasisText.includes('建筑设计防火规范')) {
        basis.push({
            id: 'buildingCode',
            name: '建筑设计防火规范（GB 50016-2014）',
            relevantClauses: extractClauses(legalBasisText, '建筑设计防火规范')
        });
    }
    
    if (legalBasisText.includes('消防安全标志设置规范')) {
        basis.push({
            id: 'signCode',
            name: '消防安全标志设置规范（GB 15630-1995）',
            relevantClauses: extractClauses(legalBasisText, '消防安全标志设置规范')
        });
    }
    
    if (legalBasisText.includes('建筑灭火器配置设计规范')) {
        basis.push({
            id: 'extinguisherCode',
            name: '建筑灭火器配置设计规范（GB 50140-2005）',
            relevantClauses: extractClauses(legalBasisText, '建筑灭火器配置设计规范')
        });
    }
    
    return basis;
}

// 提取条款
function extractClauses(text, lawName) {
    const regex = new RegExp(`${lawName}[^\n]*?([\d一二三四五六七八九十]+(?:\.[\d一二三四五六七八九十]+)*款?项?)`, 'g');
    const clauses = [];
    let match;
    
    while ((match = regex.exec(text)) !== null) {
        clauses.push(match[1]);
    }
    
    return clauses.length > 0 ? clauses : ['相关条款'];
}

// 统计问题数量
function countIssues(formData) {
    let count = 0;
    
    // 检查消防设施设备问题
    for (const key in formData.issues.facility) {
        if (formData.issues.facility[key]) {
            count++;
        }
    }
    
    // 检查安全通道问题
    for (const key in formData.issues.exit) {
        if (formData.issues.exit[key]) {
            count++;
        }
    }
    
    // 检查消防管理问题
    for (const key in formData.issues.management) {
        if (formData.issues.management[key]) {
            count++;
        }
    }
    
    // 检查其他问题
    if (formData.issues.other) {
        count++;
    }
    
    return count;
}

// 模拟AI判断（作为回退方案）
function executeAIDecisionFallback(formData) {
    // 使用的AI模型信息
    const aiModelInfo = {
        name: "豆包AI大预言模型",
        version: "最新版本",
        description: "基于最新的豆包AI大预言模型进行综合判断，结合消防法律法规和技术规范，对场所消防安全状况进行全面评估（回退方案）"
    };
    
    // 统计问题数量
    let issueCount = 0;
    let seriousIssueCount = 0;
    
    // 检查消防设施设备问题
    for (const key in formData.issues.facility) {
        if (formData.issues.facility[key]) {
            issueCount++;
            // 自动喷水灭火系统和火灾自动报警系统故障属于严重问题
            if (key === 'sprinklerFault' || key === 'alarmFault') {
                seriousIssueCount++;
            }
        }
    }
    
    // 检查安全通道问题
    for (const key in formData.issues.exit) {
        if (formData.issues.exit[key]) {
            issueCount++;
            // 安全出口堵塞属于严重问题
            if (key === 'blockedExit') {
                seriousIssueCount++;
            }
        }
    }
    
    // 检查消防管理问题
    for (const key in formData.issues.management) {
        if (formData.issues.management[key]) {
            issueCount++;
            // 消防控制室无人值班属于严重问题
            if (key === 'noOperator') {
                seriousIssueCount++;
            }
        }
    }
    
    // 检查其他问题
    if (formData.issues.other) {
        issueCount++;
        // 其他问题默认为一般问题
    }
    
    // 判断是否合格
    const isQualified = issueCount === 0;
    
    // 生成法律依据
    const legalBasis = generateLegalBasis(formData);
    
    // 生成处理意见
    const handlingSuggestion = generateHandlingSuggestion(formData, isQualified);
    
    // 计算处罚金额
    const penaltyAmount = calculatePenaltyAmount(formData, isQualified);
    
    return {
        isQualified,
        issueCount,
        legalBasis,
        handlingSuggestion,
        penaltyAmount,
        aiModelInfo
    };
}

// 生成法律依据
function generateLegalBasis(formData) {
    const basis = [];
    
    // 消防法
    const fireLawClauses = [];
    
    // 检查消防设施设备问题
    if (Object.values(formData.issues.facility).some(Boolean)) {
        fireLawClauses.push('第十六条第一款第二项', '第六十条第一款第一项');
        
        if (formData.issues.facility.expiredExtinguisher) {
            basis.push({
                id: 'extinguisherCode',
                name: legalData.extinguisherCode.name,
                relevantClauses: ['3.1.1', '4.1.2', '5.1.1', '6.1.1']
            });
        }
        
        if (formData.issues.facility.sprinklerFault || formData.issues.facility.alarmFault) {
            basis.push({
                id: 'buildingCode',
                name: legalData.buildingCode.name,
                relevantClauses: ['8.1.1', '8.4.1']
            });
        }
        
        if (formData.issues.facility.emergencyLightFault) {
            basis.push({
                id: 'signCode',
                name: legalData.signCode.name,
                relevantClauses: ['4.1.1', '4.1.2']
            });
        }
    }
    
    // 检查安全通道问题
    if (Object.values(formData.issues.exit).some(Boolean)) {
        fireLawClauses.push('第十六条第一款第四项', '第六十条第一款第三项');
        
        if (formData.issues.exit.blockedExit || formData.issues.exit.blockedPassage) {
            basis.push({
                id: 'buildingCode',
                name: legalData.buildingCode.name,
                relevantClauses: ['5.3.1', '5.3.2', '5.3.3']
            });
        }
        
        if (formData.issues.exit.unclearSign) {
            basis.push({
                id: 'signCode',
                name: legalData.signCode.name,
                relevantClauses: ['4.1.1', '4.1.3']
            });
        }
    }
    
    // 检查消防管理问题
    if (Object.values(formData.issues.management).some(Boolean)) {
        if (formData.issues.management.noResponsibility) {
            fireLawClauses.push('第十六条第一款第一项');
        }
        if (formData.issues.management.noPlan) {
            fireLawClauses.push('第十六条第一款第六项');
        }
        if (formData.issues.management.noTraining) {
            fireLawClauses.push('第十六条第一款第六项');
        }
        if (formData.issues.management.noOperator) {
            fireLawClauses.push('第六十条第一款第二项');
        }
    }
    
    // 检查其他问题
    if (formData.issues.other) {
        fireLawClauses.push('第十六条', '第六十条');
    }
    
    // 添加消防法依据
    if (fireLawClauses.length > 0) {
        // 去重
        const uniqueClauses = [...new Set(fireLawClauses)];
        basis.push({
            id: 'fireLaw',
            name: legalData.fireLaw.name,
            relevantClauses: uniqueClauses
        });
    }
    
    return basis;
}

// 生成处理意见
function generateHandlingSuggestion(formData, isQualified) {
    if (isQualified) {
        return handlingSuggestions.qualified;
    } else {
        // 基于问题数量生成处理意见
        const issueCount = Object.values(formData.issues).reduce((total, category) => {
            return total + Object.values(category).filter(Boolean).length;
        }, 0);
        
        if (issueCount >= 5) {
            return handlingSuggestions.unqualified.critical;
        } else if (issueCount >= 3) {
            return handlingSuggestions.unqualified.serious;
        } else if (issueCount >= 1) {
            return handlingSuggestions.unqualified.moderate;
        } else {
            return handlingSuggestions.unqualified.minor;
        }
    }
}

// 计算处罚金额
function calculatePenaltyAmount(formData, isQualified) {
    if (isQualified) {
        return '无';
    }
    
    const region = formData.address.province || 'other';
    
    // 基于问题数量确定处罚标准
    const issueCount = Object.values(formData.issues).reduce((total, category) => {
        return total + Object.values(category).filter(Boolean).length;
    }, 0);
    
    let severity;
    if (issueCount >= 5) {
        severity = 'critical';
    } else if (issueCount >= 3) {
        severity = 'serious';
    } else if (issueCount >= 1) {
        severity = 'moderate';
    } else {
        severity = 'minor';
    }
    
    const standard = penaltyStandards[region].standards[severity];
    if (!standard) {
        return '无法计算';
    }
    
    // 随机生成处罚金额（在区间内）
    const amount = Math.floor(Math.random() * (standard.max - standard.min + 1)) + standard.min;
    
    return `￥${amount.toLocaleString()}`;
}

// 处理生成报告
async function handleGenerateReport() {
    if (!currentFormData || !currentJudgmentResult) {
        alert('请先进行AI判定后再生成报告');
        return;
    }

    try {
        elements.form.generateReportBtn.disabled = true;
        elements.form.generateReportBtn.innerHTML = '<span class="loading mr-2"></span> 生成中...';

        const response = await fetch('/api/generate-report', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                formData: currentFormData,
                judgmentResult: currentJudgmentResult
            })
        });

        if (!response.ok) {
            throw new Error('生成报告失败');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        // 尝试从响应头获取文件名，支持UTF-8编码
        let filename = '消防检查报告.docx';
        const contentDisposition = response.headers.get('Content-Disposition');
        if (contentDisposition) {
            const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/);
            if (utf8Match) {
                filename = decodeURIComponent(utf8Match[1]);
            } else {
                const simpleMatch = contentDisposition.match(/filename="?([^"]+)"?/);
                if (simpleMatch) {
                    filename = simpleMatch[1];
                }
            }
        }
        a.download = filename;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error('生成报告错误:', error);
        alert('生成报告失败，请重试');
    } finally {
        elements.form.generateReportBtn.disabled = false;
        elements.form.generateReportBtn.innerHTML = '<i class="fa fa-file-word-o"></i> 生成检查报告（Word）';
    }
}

// 展示结果
function displayResult(result) {
    // 保存当前数据
    currentJudgmentResult = result;
    
    // 显示结果区域，隐藏初始状态
    elements.result.resultSection.classList.remove('hidden');
    elements.result.initialState.classList.add('hidden');
    
    // 显示判定结果
    const resultText = result.isQualified ? '合格' : '不合格';
    const resultClass = result.isQualified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    elements.result.judgmentResult.className = `p-4 rounded-lg text-center text-xl font-bold ${resultClass}`;
    elements.result.judgmentResult.textContent = resultText;
    
    // 显示AI评估结果
    const aiAssessmentElement = document.createElement('div');
    aiAssessmentElement.className = 'mb-4 space-y-2';
    
    // 显示使用的AI模型版本
    if (result.aiModelInfo) {
        const modelInfoElement = document.createElement('div');
        modelInfoElement.className = 'p-3 bg-blue-50 rounded-lg';
        modelInfoElement.innerHTML = `
            <div class="flex items-center gap-2 mb-1">
                <i class="fa fa-robot text-blue-500"></i>
                <span class="font-medium">AI模型信息</span>
            </div>
            <p class="text-sm text-gray-600">${result.aiModelInfo.name} ${result.aiModelInfo.version}</p>
            <p class="text-xs text-gray-500 mt-1">${result.aiModelInfo.description}</p>
        `;
        aiAssessmentElement.appendChild(modelInfoElement);
    }
    
    // 移除严重程度评估和重大火灾隐患判断的显示
    
    // 显示法律依据
    elements.result.legalBasis.innerHTML = '';
    result.legalBasis.forEach(item => {
        const basisElement = document.createElement('div');
        basisElement.className = 'p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors';
        
        if (item.content) {
            const lines = item.content.split('\n').filter(line => line.trim());
            lines.forEach(line => {
                if (line.trim().startsWith('-')) {
                    const lineElement = document.createElement('div');
                    lineElement.className = 'mb-1 last:mb-0';
                    lineElement.innerHTML = highlightText(line);
                    lineElement.addEventListener('click', () => {
                        openDetailModal('法律依据详情', line);
                    });
                    basisElement.appendChild(lineElement);
                }
            });
        } else {
            const link = document.createElement('a');
            link.href = '#';
            link.className = 'legal-link font-medium';
            link.textContent = item.name;
            link.addEventListener('click', (e) => {
                e.preventDefault();
                openLawDetail(item.id);
            });
            
            const clauses = document.createElement('p');
            clauses.className = 'text-sm text-gray-600 mt-1';
            clauses.textContent = `相关条款：${item.relevantClauses.join('、')}`;
            
            basisElement.appendChild(link);
            basisElement.appendChild(clauses);
        }
        
        elements.result.legalBasis.appendChild(basisElement);
    });
    
    // 显示相关规范和国家标准
    elements.result.standardsSection.classList.add('hidden');
    elements.result.standardsAndCodes.innerHTML = '';
    if (result.standardsAndCodes && result.standardsAndCodes.length > 0) {
        elements.result.standardsSection.classList.remove('hidden');
        result.standardsAndCodes.forEach(item => {
            const standardsElement = document.createElement('div');
            standardsElement.className = 'p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors';
            
            if (item.content) {
                const lines = item.content.split('\n').filter(line => line.trim());
                lines.forEach(line => {
                    if (line.trim().startsWith('-')) {
                        const lineElement = document.createElement('div');
                        lineElement.className = 'mb-1 last:mb-0';
                        lineElement.innerHTML = highlightText(line);
                        lineElement.addEventListener('click', () => {
                            openDetailModal('规范和国家标准详情', line);
                        });
                        standardsElement.appendChild(lineElement);
                    }
                });
            }
            
            elements.result.standardsAndCodes.appendChild(standardsElement);
        });
    }
    
    // 显示处理意见
    const handlingLines = result.handlingSuggestion.split('\n').filter(line => line.trim());
    elements.result.handlingSuggestion.innerHTML = '';
    handlingLines.forEach(line => {
        const p = document.createElement('p');
        p.className = 'mb-2 last:mb-0';
        p.textContent = line.trim();
        elements.result.handlingSuggestion.appendChild(p);
    });
    
    // 显示处罚金额依据
    elements.result.penaltyBasisSection.classList.add('hidden');
    if (result.penaltyAmountBasis) {
        elements.result.penaltyBasisSection.classList.remove('hidden');
        const lines = result.penaltyAmountBasis.split('\n').filter(line => line.trim());
        elements.result.penaltyAmountBasis.innerHTML = '';
        lines.forEach(line => {
            const p = document.createElement('p');
            p.className = 'mb-2 last:mb-0 break-all';
            p.textContent = line.trim();
            elements.result.penaltyAmountBasis.appendChild(p);
        });
    }
    
    // 显示详细处罚金额
    elements.result.detailedPenaltySection.classList.add('hidden');
    elements.result.detailedPenalty.innerHTML = '';
    if (result.detailedPenalty) {
        elements.result.detailedPenaltySection.classList.remove('hidden');
        const lines = result.detailedPenalty.split('\n').filter(line => line.trim());
        lines.forEach(line => {
            if (line.trim().startsWith('-')) {
                const penaltyElement = document.createElement('div');
                penaltyElement.className = 'p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400';
                penaltyElement.textContent = line;
                elements.result.detailedPenalty.appendChild(penaltyElement);
            }
        });
    }
    
    // 添加动画效果
    elements.result.resultSection.classList.add('fade-in');
}

// 打开法律详情弹窗
function openLawDetail(lawId) {
    const law = legalData[lawId];
    if (!law) return;
    
    elements.modal.title.textContent = law.name;
    
    // 格式化内容
    const formattedContent = law.content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    elements.modal.content.innerHTML = formattedContent;
    
    // 显示弹窗
    elements.modal.modal.classList.remove('hidden');
}

// 高亮显示文本函数
function highlightText(text) {
    return text
        .replace(/\[\[\[(.*?)\]\]\]/g, '<span style="background-color: #fef08a; padding: 2px 4px; border-radius: 3px;">$1</span>')
        .replace(/\n/g, '<br>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

// 打开详情弹窗
function openDetailModal(title, content) {
    elements.modal.title.textContent = title;
    
    // 直接显示AI输出的内容，不调用本地文件
    const displayContent = content;
    
    // 格式化内容显示，包含高亮
    const formattedContent = highlightText(displayContent);
    
    elements.modal.content.innerHTML = `<div class="whitespace-pre-line">${formattedContent}</div>`;
    elements.modal.modal.classList.remove('hidden');
}

// 关闭弹窗
function closeModal() {
    elements.modal.modal.classList.add('hidden');
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);

// 导出函数（用于测试）
try {
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            init,
            collectFormData,
            validateFormData,
            executeAIDecision,
            generateLegalBasis,
            generateHandlingSuggestion,
            calculatePenaltyAmount
        };
    }
} catch (e) {
    // 浏览器环境下不导出
}
