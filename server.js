const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, ShadingType, Table, TableRow, TableCell, WidthType, Border, convertInchesToTwip } = require('docx');
const addressData = require('./addressData.js');

const app = express();
const PORT = process.env.PORT || 3000;
const ARK_API_KEY = process.env.ARK_API_KEY || '58747252-595c-4ae2-8d8f-0e1979373dfd';
const ARK_BASE_URL = 'https://ark.cn-beijing.volces.com/api/v3';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/ai-decision', async (req, res) => {
    try {
        const formData = req.body;
        
        console.log('收到AI判断请求');
        
        const requestData = {
            model: "doubao-seed-2-0-pro-260215",
            messages: [
                {
                    role: "system",
                    content: "你是一名专业的消防执法检查专家，负责根据检查发现的问题评估场所的消防安全状况，提供法律依据和处理建议。请严格按照以下格式输出结果：\n\n【判定结果】合格或不合格\n【法律依据】列出具体的法律条款、行政法规、地方性法规，每条单独列出，格式为：\n- 《法律/法规名称》 条款：条款具体内容，其中涉及到本次检查问题的部分要用[[[和]]]标记起来\n如：\n- 《中华人民共和国消防法》 第十六条第一款第二项：[[[按照国家标准、行业标准配置消防设施、器材，设置消防安全标志，并定期组织检验、维修，确保完好有效]]]\n【相关规范和国家标准】列出相关的建筑设计防火规范、消防安全标志设置规范、建筑灭火器配置设计规范等国家标准和行业规范，每条单独列出，格式为：\n- 《规范/标准名称》 编号 条款：条款具体内容，其中涉及到本次检查问题的部分要用[[[和]]]标记起来\n如：\n- 《建筑设计防火规范》 GB 50016-2014 第8.1.1条：[[[建筑高度大于100m的建筑，应设置自动喷水灭火系统]]]\n【处理意见】详细的处理建议\n【处罚金额依据】说明处罚金额的依据，包括：\n1. 必须根据场所所在省份，参照该省消防救援总队（或消防总队）官方网站最新公示的消防行政处罚裁量权基准文件\n2. 如广东省，必须参照2025年11月9日发布的《广东省消防行政处罚裁量权基准实施细则》，该文件可在https://gd.119.gov.cn/zwgk/tzgg/content/post_4795411.html查询\n3. 其他省份参照该省消防救援总队官网最新公示的标准\n4. 详细说明具体适用的条款和标准\n5. 明确指出该细则中对应的处罚区间\n【详细处罚金额】针对每一条检查发现的问题，单独列出处罚金额范围，格式为：\n- 问题描述：￥最低金额-￥最高金额\n如：\n- 灭火器过期或压力不足：￥5000-￥10000\n- 安全出口堵塞：￥10000-￥30000\n【处罚金额】建议的总处罚金额，格式为：￥金额，如：￥15000\n\n请确保输出格式严格按照上述要求，所有法律依据、规范和国家标准均由你根据检查发现的问题进行专业判断和输出，处罚金额要详细到每一条问题，并且要包含该条款的具体内容，涉及到本次检查问题的部分要用[[[和]]]标记起来。在判断处罚金额时，必须使用场所所在省份消防救援总队官网最新公示的消防行政处罚裁量权基准作为唯一依据。"
                },
                {
                    role: "user",
                    content: generateUserPrompt(formData)
                }
            ],
            temperature: 0.7,
            max_tokens: 3000,
            thinking: {
                type: "disabled"
            }
        };
        
        const response = await axios.post(
            `${ARK_BASE_URL}/chat/completions`,
            requestData,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${ARK_API_KEY}`
                }
            }
        );
        
        const aiResponse = response.data.choices[0].message.content;
        const result = parseAIResponse(aiResponse);
        const issueCount = countIssues(formData);
        const legalBasis = generateLegalBasisFromAIResult(result.legalBasis);
        const standardsAndCodes = generateStandardsFromAIResult(result.standardsAndCodes);
        
        res.json({
            isQualified: result.judgment === '合格',
            issueCount,
            legalBasis,
            standardsAndCodes,
            handlingSuggestion: result.handlingSuggestion,
            penaltyAmountBasis: result.penaltyAmountBasis,
            detailedPenalty: result.detailedPenalty,
            penaltyAmount: result.penaltyAmount,
            aiModelInfo: {
                name: "豆包AI大预言模型",
                version: "doubao-seed-1-6-251015",
                description: "基于最新的豆包AI大预言模型进行综合判断，结合消防法律法规、技术规范和国家标准，对场所消防安全状况进行全面评估"
            }
        });
        
    } catch (error) {
        console.error('AI判断错误:', error.response?.data || error.message);
        res.status(500).json({ 
            error: 'AI判断失败',
            details: error.response?.data || error.message 
        });
    }
});

function generateUserPrompt(formData) {
    let buildingInfoText = '';
    if (formData.buildingInfo) {
        if (formData.buildingInfo.buildingArea) {
            buildingInfoText += `\n- 建筑面积：${formData.buildingInfo.buildingArea} 平方米`;
        }
        if (formData.buildingInfo.buildingHeight) {
            buildingInfoText += `\n- 建筑高度：${formData.buildingInfo.buildingHeight} 米`;
        }
        if (formData.buildingInfo.buildingYear) {
            buildingInfoText += `\n- 建筑年份：${formData.buildingInfo.buildingYear} 年`;
        }
        if (formData.buildingInfo.buildingFloors) {
            buildingInfoText += `\n- 建筑层数：${formData.buildingInfo.buildingFloors} 层`;
        }
        if (formData.buildingInfo.fireResistanceRating) {
            buildingInfoText += `\n- 耐火等级：${formData.buildingInfo.fireResistanceRating}`;
        }
    }
    
    let placeTypeText = `${formData.placeType?.main || ''} ${formData.placeType?.sub || ''}`;
    if (formData.placeType?.fireHazardClass) {
        placeTypeText += `（火灾危险性：${formData.placeType.fireHazardClass}）`;
    }
    
    let specialNotice = '';
    if (formData.buildingInfo?.buildingYear) {
        specialNotice = `\n\n【重要提示】该建筑建于${formData.buildingInfo.buildingYear}年，评估时请充分考虑建筑年代因素。对于旧建筑，不应直接适用最新的法律法规或技术规范要求其整改，应根据建筑建造时的法律法规和技术规范进行评估。`;
    }
    
    let fireHazardNotice = '';
    if (formData.placeType?.fireHazardClass) {
        fireHazardNotice = `\n\n【火灾危险性提示】该场所为${formData.placeType.fireHazardClass}火灾危险性，请根据《建筑设计防火规范》GB 50016中关于${formData.placeType.fireHazardClass}厂房/仓库的相关要求进行评估。`;
    }
    
    return `请根据以下检查结果评估场所的消防安全状况：
场所基本信息：
- 场所名称：${formData.placeName}
- 场所地址：${formData.address?.province || ''} ${formData.address?.city || ''} ${formData.address?.district || ''} ${formData.address?.detail || ''}
- 场所类型：${placeTypeText}${buildingInfoText}

检查发现的问题：
- 消防设施设备问题：${getIssuesText(formData.issues?.facility)}
- 安全通道问题：${getIssuesText(formData.issues?.exit)}
- 消防管理问题：${getIssuesText(formData.issues?.management)}
- 其他问题：${formData.issues?.other || '无'}${specialNotice}${fireHazardNotice}

请按照指定格式输出评估结果。`;
}

function getIssuesText(issues) {
    if (!issues) return '无';
    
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

function parseAIResponse(response) {
    const judgmentMatch = response.match(/【判定结果】(合格|不合格)/);
    const judgment = judgmentMatch ? judgmentMatch[1] : '不合格';
    
    const legalBasisMatch = response.match(/【法律依据】([\s\S]*?)【相关规范和国家标准】/);
    const legalBasis = legalBasisMatch ? legalBasisMatch[1].trim() : '';
    
    const standardsAndCodesMatch = response.match(/【相关规范和国家标准】([\s\S]*?)【处理意见】/);
    const standardsAndCodes = standardsAndCodesMatch ? standardsAndCodesMatch[1].trim() : '';
    
    const handlingSuggestionMatch = response.match(/【处理意见】([\s\S]*?)【处罚金额依据】/);
    const handlingSuggestion = handlingSuggestionMatch ? handlingSuggestionMatch[1].trim() : '';
    
    const penaltyAmountBasisMatch = response.match(/【处罚金额依据】([\s\S]*?)【详细处罚金额】/);
    const penaltyAmountBasis = penaltyAmountBasisMatch ? penaltyAmountBasisMatch[1].trim() : '';
    
    const detailedPenaltyMatch = response.match(/【详细处罚金额】([\s\S]*?)【处罚金额】/);
    const detailedPenalty = detailedPenaltyMatch ? detailedPenaltyMatch[1].trim() : '';
    
    const penaltyAmountMatch = response.match(/【处罚金额】(.*)/);
    const penaltyAmount = penaltyAmountMatch ? penaltyAmountMatch[1].trim() : '无';
    
    return {
        judgment,
        legalBasis,
        standardsAndCodes,
        handlingSuggestion,
        penaltyAmountBasis,
        detailedPenalty,
        penaltyAmount
    };
}

function countIssues(formData) {
    let count = 0;
    const issues = formData.issues || {};
    
    for (const key in issues.facility) {
        if (issues.facility[key]) count++;
    }
    for (const key in issues.exit) {
        if (issues.exit[key]) count++;
    }
    for (const key in issues.management) {
        if (issues.management[key]) count++;
    }
    if (issues.other) count++;
    
    return count;
}

function generateLegalBasisFromAIResult(legalBasisText) {
    const basis = [];
    
    if (legalBasisText) {
        basis.push({
            id: 'legalBasis',
            name: '法律依据',
            content: legalBasisText
        });
    }
    
    if (basis.length === 0) {
        basis.push({
            id: 'fireLaw',
            name: '中华人民共和国消防法',
            relevantClauses: ['相关条款']
        });
    }
    
    return basis;
}

function generateStandardsFromAIResult(standardsText) {
    const standards = [];
    
    if (standardsText) {
        standards.push({
            id: 'standardsAndCodes',
            name: '相关规范和国家标准',
            content: standardsText
        });
    }
    
    return standards;
}

function extractClauses(text, lawName) {
    const regex = new RegExp(`${lawName}[^\\n]*?([\\d一二三四五六七八九十]+(?:\\.[\\d一二三四五六七八九十]+)*款?项?)`, 'g');
    const clauses = [];
    let match;
    
    while ((match = regex.exec(text)) !== null) {
        clauses.push(match[1]);
    }
    
    return clauses.length > 0 ? clauses : ['相关条款'];
}

function getAddressText(formData) {
    let provinceName = '';
    let cityName = '';
    let districtName = '';
    
    if (formData.address?.province && addressData[formData.address.province]) {
        provinceName = addressData[formData.address.province].name;
    }
    
    if (formData.address?.province && formData.address?.city && 
        addressData[formData.address.province]?.cities?.[formData.address.city]) {
        cityName = addressData[formData.address.province].cities[formData.address.city].name;
    }
    
    if (formData.address?.district) {
        districtName = formData.address.district;
    }
    
    return `${provinceName} ${cityName} ${districtName} ${formData.address?.detail || ''}`;
}

function getPlaceTypeText(formData) {
    const placeTypeMap = {
        public: '公众聚集场所',
        commercial: '商业场所',
        residential: '居住场所',
        industrial: '工业场所',
        institutional: '机关事业单位',
        transportation: '交通运输场所',
        other: '其他场所'
    };
    
    const subTypeMap = {
        hotel: '宾馆、饭店',
        cinema: '影剧院、录像厅',
        ktv: '歌舞厅、卡拉OK厅',
        bar: '酒吧、夜总会',
        game: '游艺厅、网吧',
        gym: '体育馆、游泳馆',
        market: '商场、集贸市场',
        hospital: '医院、疗养院',
        school: '学校、幼儿园',
        other_public: '其他公众聚集场所',
        mall: '商业综合体',
        supermarket: '超市、便利店',
        store: '专卖店、零售店',
        restaurant: '餐饮场所',
        bank: '银行、金融机构',
        other_commercial: '其他商业场所',
        community: '居民小区',
        apartment: '公寓楼',
        villa: '别墅',
        dormitory: '集体宿舍',
        other_residential: '其他居住场所',
        factory: '工厂',
        warehouse: '仓库',
        workshop: '生产车间',
        chemical: '化工场所',
        other_industrial: '其他工业场所',
        government: '政府机关',
        enterprise: '事业单位',
        office: '办公楼',
        museum: '博物馆、展览馆',
        library: '图书馆、档案馆',
        other_institutional: '其他机关事业单位',
        station: '车站、码头',
        airport: '机场',
        subway: '地铁、轨道交通',
        bus: '公交场站',
        other_transportation: '其他交通运输场所',
        other: '其他场所'
    };
    
    const mainType = placeTypeMap[formData.placeType?.main] || formData.placeType?.main || '';
    const subType = subTypeMap[formData.placeType?.sub] || formData.placeType?.sub || '';
    const fireHazardClass = formData.placeType?.fireHazardClass || '';
    
    let result = `${mainType} ${subType}`.trim();
    if (fireHazardClass) {
        result += `（${fireHazardClass}）`;
    }
    
    return result;
}

app.post('/api/generate-report', async (req, res) => {
    try {
        const { formData, judgmentResult } = req.body;
        
        console.log('收到生成报告请求');
        
        const borderStyle = {
            top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
            left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
            right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
            insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
            insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '000000' }
        };
        
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        text: '消防检查智能判定系统V1.0',
                        heading: HeadingLevel.TITLE,
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 200, after: 400 },
                        border: {
                            bottom: { style: BorderStyle.DOUBLE, size: 12, color: '000000', space: 1 }
                        }
                    }),
                    
                    new Paragraph({
                        text: '一、检查基本信息',
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    }),
                    
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: borderStyle,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({
                                        width: { size: 30, type: WidthType.PERCENTAGE },
                                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                        children: [new Paragraph({ children: [new TextRun({ text: '场所名称', bold: true, size: 22 })] })]
                                    }),
                                    new TableCell({
                                        width: { size: 70, type: WidthType.PERCENTAGE },
                                        children: [new Paragraph(formData.placeName || '')]
                                    })
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({
                                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                        children: [new Paragraph({ children: [new TextRun({ text: '场所地址', bold: true, size: 22 })] })]
                                    }),
                                    new TableCell({
                                        children: [new Paragraph(getAddressText(formData))]
                                    })
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({
                                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                        children: [new Paragraph({ children: [new TextRun({ text: '场所类型', bold: true, size: 22 })] })]
                                    }),
                                    new TableCell({
                                        children: [new Paragraph(getPlaceTypeText(formData))]
                                    })
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({
                                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                        children: [new Paragraph({ children: [new TextRun({ text: '检查日期', bold: true, size: 22 })] })]
                                    }),
                                    new TableCell({
                                        children: [new Paragraph(formData.checkDate || '')]
                                    })
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({
                                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                        children: [new Paragraph({ children: [new TextRun({ text: '检查人员', bold: true, size: 22 })] })]
                                    }),
                                    new TableCell({
                                        children: [new Paragraph(formData.inspector || '')]
                                    })
                                ]
                            }),
                            ...(formData.buildingInfo ? [
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                            children: [new Paragraph({ children: [new TextRun({ text: '建筑面积', bold: true, size: 22 })] })]
                                        }),
                                        new TableCell({
                                            children: [new Paragraph(formData.buildingInfo.buildingArea ? `${formData.buildingInfo.buildingArea} 平方米` : '')]
                                        })
                                    ]
                                }),
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                            children: [new Paragraph({ children: [new TextRun({ text: '建筑高度', bold: true, size: 22 })] })]
                                        }),
                                        new TableCell({
                                            children: [new Paragraph(formData.buildingInfo.buildingHeight ? `${formData.buildingInfo.buildingHeight} 米` : '')]
                                        })
                                    ]
                                }),
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                            children: [new Paragraph({ children: [new TextRun({ text: '建筑层数', bold: true, size: 22 })] })]
                                        }),
                                        new TableCell({
                                            children: [new Paragraph(formData.buildingInfo.buildingFloors ? `${formData.buildingInfo.buildingFloors} 层` : '')]
                                        })
                                    ]
                                }),
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                            children: [new Paragraph({ children: [new TextRun({ text: '建筑年份', bold: true, size: 22 })] })]
                                        }),
                                        new TableCell({
                                            children: [new Paragraph(formData.buildingInfo.buildingYear ? `${formData.buildingInfo.buildingYear} 年` : '')]
                                        })
                                    ]
                                }),
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                                            children: [new Paragraph({ children: [new TextRun({ text: '耐火等级', bold: true, size: 22 })] })]
                                        }),
                                        new TableCell({
                                            children: [new Paragraph(formData.buildingInfo.fireResistanceRating || '')]
                                        })
                                    ]
                                })
                            ] : [])
                        ]
                    }),
                    
                    new Paragraph({
                        text: '二、判定结果',
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    }),
                    
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: borderStyle,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({
                                        shading: { type: ShadingType.SOLID, color: judgmentResult.isQualified ? '90EE90' : 'FFB6C1' },
                                        children: [
                                            new Paragraph({
                                                alignment: AlignmentType.CENTER,
                                                children: [
                                                    new TextRun({
                                                        text: judgmentResult.isQualified ? '合格' : '不合格',
                                                        bold: true,
                                                        size: 36
                                                    })
                                                ]
                                            })
                                        ]
                                    })
                                ]
                            })
                        ]
                    }),
                    
                    new Paragraph({
                        text: '三、检查发现的问题',
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    }),
                    
                    ...getIssuesTable(formData.issues, borderStyle),
                    
                    new Paragraph({
                        text: '四、法律依据',
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    }),
                    
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: borderStyle,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({
                                        children: getTextParagraphs(judgmentResult.legalBasis?.[0]?.content || '')
                                    })
                                ]
                            })
                        ]
                    }),
                    
                    ...(judgmentResult.standardsAndCodes ? [
                        new Paragraph({
                            text: '五、相关规范和国家标准',
                            heading: HeadingLevel.HEADING_1,
                            spacing: { before: 400, after: 200 }
                        }),
                        new Table({
                            width: { size: 100, type: WidthType.PERCENTAGE },
                            borders: borderStyle,
                            rows: [
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            children: getTextParagraphs(judgmentResult.standardsAndCodes?.[0]?.content || '')
                                        })
                                    ]
                                })
                            ]
                        })
                    ] : []),
                    
                    new Paragraph({
                        text: judgmentResult.standardsAndCodes ? '六、处理意见' : '五、处理意见',
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    }),
                    
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: borderStyle,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({
                                        children: getTextParagraphs(judgmentResult.handlingSuggestion || '')
                                    })
                                ]
                            })
                        ]
                    }),
                    
                    ...(judgmentResult.penaltyAmountBasis ? [
                        new Paragraph({
                            text: judgmentResult.standardsAndCodes ? '七、处罚金额依据' : '六、处罚金额依据',
                            heading: HeadingLevel.HEADING_1,
                            spacing: { before: 400, after: 200 }
                        }),
                        new Table({
                            width: { size: 100, type: WidthType.PERCENTAGE },
                            borders: borderStyle,
                            rows: [
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            children: getTextParagraphs(judgmentResult.penaltyAmountBasis)
                                        })
                                    ]
                                })
                            ]
                        })
                    ] : []),
                    
                    ...(judgmentResult.detailedPenalty ? [
                        new Paragraph({
                            text: judgmentResult.standardsAndCodes ? (judgmentResult.penaltyAmountBasis ? '八、详细处罚金额' : '七、详细处罚金额') : (judgmentResult.penaltyAmountBasis ? '七、详细处罚金额' : '六、详细处罚金额'),
                            heading: HeadingLevel.HEADING_1,
                            spacing: { before: 400, after: 200 }
                        }),
                        new Table({
                            width: { size: 100, type: WidthType.PERCENTAGE },
                            borders: borderStyle,
                            rows: [
                                new TableRow({
                                    children: [
                                        new TableCell({
                                            children: getTextParagraphs(judgmentResult.detailedPenalty)
                                        })
                                    ]
                                })
                            ]
                        })
                    ] : []),
                    
                    new Paragraph({
                        text: '',
                        spacing: { before: 800 }
                    }),
                    
                    new Paragraph({
                        text: '报告生成日期：' + new Date().toLocaleDateString('zh-CN'),
                        alignment: AlignmentType.RIGHT,
                        spacing: { before: 200 }
                    })
                ]
            }]
        });

        const buffer = await Packer.toBuffer(doc);
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        const filename = `消防检查报告_${formData.placeName || 'unknown'}_${formData.checkDate || new Date().toISOString().split('T')[0]}.docx`;
        res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`);
        res.send(buffer);
        
    } catch (error) {
        console.error('生成报告错误:', error);
        res.status(500).json({ error: '生成报告失败', details: error.message });
    }
});

function getIssuesTable(issues, borderStyle) {
    const rows = [];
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
    
    const allIssues = [];
    
    if (issues.facility) {
        const facilityIssues = Object.entries(issues.facility)
            .filter(([_, value]) => value)
            .map(([key, _]) => issueMap[key] || key);
        allIssues.push(...facilityIssues);
    }
    
    if (issues.exit) {
        const exitIssues = Object.entries(issues.exit)
            .filter(([_, value]) => value)
            .map(([key, _]) => issueMap[key] || key);
        allIssues.push(...exitIssues);
    }
    
    if (issues.management) {
        const managementIssues = Object.entries(issues.management)
            .filter(([_, value]) => value)
            .map(([key, _]) => issueMap[key] || key);
        allIssues.push(...managementIssues);
    }
    
    if (issues.other) {
        allIssues.push(issues.other);
    }
    
    if (allIssues.length === 0) {
        rows.push(
            new TableRow({
                children: [
                    new TableCell({
                        shading: { type: ShadingType.SOLID, color: '90EE90' },
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [new TextRun({ text: '无问题', bold: true, size: 28 })]
                            })
                        ]
                    })
                ]
            })
        );
    } else {
        rows.push(
            new TableRow({
                children: [
                    new TableCell({
                        width: { size: 15, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '序号', bold: true, size: 22 })] })]
                    }),
                    new TableCell({
                        width: { size: 85, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: 'E8E8E8' },
                        children: [new Paragraph({ children: [new TextRun({ text: '问题描述', bold: true, size: 22 })] })]
                    })
                ]
            })
        );
        
        allIssues.forEach((issue, index) => {
            rows.push(
                new TableRow({
                    children: [
                        new TableCell({
                            children: [new Paragraph({ alignment: AlignmentType.CENTER, text: String(index + 1) })]
                        }),
                        new TableCell({
                            children: [new Paragraph(issue)]
                        })
                    ]
                })
            );
        });
    }
    
    return [
        new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: borderStyle,
            rows
        })
    ];
}

function getIssuesParagraphs(issues) {
    const paragraphs = [];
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

    if (issues.facility) {
        const facilityIssues = Object.entries(issues.facility)
            .filter(([_, value]) => value)
            .map(([key, _]) => issueMap[key] || key);
        if (facilityIssues.length > 0) {
            paragraphs.push(new Paragraph({ children: [new TextRun({ text: '消防设施设备：', bold: true })] }));
            facilityIssues.forEach(issue => {
                paragraphs.push(new Paragraph(`  • ${issue}`));
            });
        }
    }

    if (issues.exit) {
        const exitIssues = Object.entries(issues.exit)
            .filter(([_, value]) => value)
            .map(([key, _]) => issueMap[key] || key);
        if (exitIssues.length > 0) {
            paragraphs.push(new Paragraph({ children: [new TextRun({ text: '安全通道：', bold: true })] }));
            exitIssues.forEach(issue => {
                paragraphs.push(new Paragraph(`  • ${issue}`));
            });
        }
    }

    if (issues.management) {
        const managementIssues = Object.entries(issues.management)
            .filter(([_, value]) => value)
            .map(([key, _]) => issueMap[key] || key);
        if (managementIssues.length > 0) {
            paragraphs.push(new Paragraph({ children: [new TextRun({ text: '消防管理：', bold: true })] }));
            managementIssues.forEach(issue => {
                paragraphs.push(new Paragraph(`  • ${issue}`));
            });
        }
    }

    if (issues.other) {
        paragraphs.push(new Paragraph({ children: [new TextRun({ text: '其他问题：', bold: true })] }));
        paragraphs.push(new Paragraph(`  • ${issues.other}`));
    }

    if (paragraphs.length === 0) {
        paragraphs.push(new Paragraph('无问题'));
    }

    return paragraphs;
}

function getTextParagraphs(text) {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim()).map(line => new Paragraph(line));
}

app.listen(PORT, () => {
    console.log('========================================');
    console.log('消防检查智能判定系统V1.0');
    console.log('作者：邱善飞');
    console.log('========================================');
    console.log(`服务器运行在: http://localhost:${PORT}`);
    console.log('API端点: http://localhost:3000/api/ai-decision');
    console.log('报告生成: http://localhost:3000/api/generate-report');
    console.log('API密钥已安全地存储在后端');
    console.log('========================================');
});
